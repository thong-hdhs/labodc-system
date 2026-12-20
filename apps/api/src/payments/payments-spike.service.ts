import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  Optional,
  forwardRef,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'crypto';
import { Repository } from 'typeorm';
import { JwtPayload, ProjectStatus, UserRole } from '@labodc/shared-types';
import {
  PayosPaymentOrderOrmEntity,
  PayosWebhookEventOrmEntity,
  ProjectMilestoneOrmEntity,
} from '../database/entities/payments.entities';
import { ProjectProposalRepository } from '../projects/project-proposal.repository';
import { FinanceEscrowService } from './finance-escrow.service';
import {
  createPayosOrderSignature,
  createPayosWebhookSignature,
  verifyPayosWebhookSignature,
} from './payos-signature.util';
import {
  CreatePayosOrderDto,
  PaymentOrderStatus,
  PayosPaymentOrderEntity,
  PayosWebhookBodyDto,
  PayosWebhookEventEntity,
} from './payos-spike.types';

@Injectable()
export class PaymentsSpikeService {
  private readonly ordersByCode = new Map<number, PayosPaymentOrderEntity>();
  private readonly webhookEventsByKey = new Map<
    string,
    PayosWebhookEventEntity
  >();
  private orderSequence = 260001;
  private webhookSequence = 1;

  constructor(
    private readonly projectRepository: ProjectProposalRepository,
    @Optional()
    @InjectRepository(PayosPaymentOrderOrmEntity)
    private readonly orderRepo?: Repository<PayosPaymentOrderOrmEntity>,
    @Optional()
    @InjectRepository(PayosWebhookEventOrmEntity)
    private readonly webhookRepo?: Repository<PayosWebhookEventOrmEntity>,
    @Optional()
    @InjectRepository(ProjectMilestoneOrmEntity)
    private readonly milestoneRepo?: Repository<ProjectMilestoneOrmEntity>,
    @Optional()
    @Inject(forwardRef(() => FinanceEscrowService))
    private readonly financeEscrowService?: FinanceEscrowService,
  ) {}

  getPaymentMode(): 'SANDBOX' | 'PRODUCTION' {
    return process.env.PAYMENT_MODE === 'PRODUCTION' ? 'PRODUCTION' : 'SANDBOX';
  }

  async createSandboxPaymentOrder(
    user: JwtPayload,
    dto: CreatePayosOrderDto,
  ): Promise<PayosPaymentOrderEntity> {
    if (
      user.role !== UserRole.ENTERPRISE &&
      user.role !== UserRole.LAB_ADMIN &&
      user.role !== UserRole.SYSTEM_ADMIN
    ) {
      throw new ForbiddenException(
        'Chỉ Doanh nghiệp tài trợ hoặc Quản trị viên mới được phép khởi tạo lệnh thanh toán PayOS.',
      );
    }

    if (!dto || typeof dto !== 'object' || !dto.projectId) {
      throw new BadRequestException('projectId là bắt buộc.');
    }

    const project = await this.projectRepository.findById(dto.projectId);
    if (!project) {
      throw new NotFoundException(`Không tìm thấy dự án ${dto.projectId}.`);
    }

    if (
      user.role === UserRole.ENTERPRISE &&
      project.ownerUserId !== user.sub
    ) {
      throw new ForbiddenException(
        'Vi phạm quyền sở hữu: Bạn không thể tạo lệnh thanh toán cho dự án của doanh nghiệp khác.',
      );
    }

    if (
      project.status === ProjectStatus.CANCELLED ||
      project.status === ProjectStatus.COMPLETED
    ) {
      throw new BadRequestException(
        `Không thể khởi tạo đơn thanh toán cho dự án đang ở trạng thái ${project.status}.`,
      );
    }

    if (
      !dto.amount ||
      !Number.isInteger(dto.amount) ||
      dto.amount <= 0 ||
      dto.amount > 1_000_000_000_000
    ) {
      throw new BadRequestException(
        'Số tiền thanh toán (amount) phải là số nguyên dương hợp lệ (VNĐ).',
      );
    }

    if (
      typeof dto.milestoneName !== 'string' ||
      dto.milestoneName.trim().length < 3
    ) {
      throw new BadRequestException(
        'Tên đợt thanh toán (milestoneName) bắt buộc tối thiểu 3 ký tự.',
      );
    }

    if (dto.milestoneId && this.milestoneRepo) {
      const milestone = await this.milestoneRepo.findOne({
        where: { id: dto.milestoneId },
      });
      if (!milestone) {
        throw new NotFoundException(
          `Không tìm thấy cột mốc ký quỹ ${dto.milestoneId}.`,
        );
      }
      if (milestone.projectId !== dto.projectId) {
        throw new BadRequestException(
          'Cột mốc ký quỹ không thuộc dự án đang khởi tạo thanh toán.',
        );
      }
      if (milestone.status !== 'PLANNED') {
        throw new BadRequestException(
          `Cột mốc "${milestone.title}" đang ở trạng thái ${milestone.status} nên không thể tạo thêm lệnh nạp PayOS (chống nạp trùng).`,
        );
      }
      if (Number(milestone.amount) !== dto.amount) {
        throw new BadRequestException(
          `Số tiền thanh toán (${dto.amount.toLocaleString('vi-VN')} VNĐ) phải khớp chính xác số tiền của cột mốc (${Number(milestone.amount).toLocaleString('vi-VN')} VNĐ).`,
        );
      }
    }

    const orderCode = await this.nextOrderCode();
    const returnUrl =
      dto.returnUrl?.trim() ||
      process.env.PAYOS_RETURN_URL?.trim() ||
      'http://localhost:5173/finance/payos-spike?status=return';
    const cancelUrl =
      dto.cancelUrl?.trim() ||
      process.env.PAYOS_CANCEL_URL?.trim() ||
      'http://localhost:5173/finance/payos-spike?status=cancel';
    const description = (
      dto.description?.trim() || `LABODC ${project.code} ${dto.milestoneName}`
    ).slice(0, 25);

    const signature = createPayosOrderSignature({
      amount: dto.amount,
      cancelUrl,
      description,
      orderCode,
      returnUrl,
    });

    let checkoutUrl = `https://sandbox.payos.vn/web/checkout/${orderCode}`;
    let qrCode = `00020101021238570010A000000727012700069704220113LABODC${orderCode}0208QRIBFTTA5303704540${dto.amount}5802VN6304`;

    const mode = this.getPaymentMode();
    const clientId = process.env.PAYOS_CLIENT_ID?.trim();
    const apiKey = process.env.PAYOS_API_KEY?.trim();
    if (mode === 'PRODUCTION') {
      if (
        !clientId ||
        !apiKey ||
        clientId.startsWith('CHANGE_ME_') ||
        apiKey.startsWith('CHANGE_ME_')
      ) {
        throw new BadRequestException(
          'Chưa cấu hình PAYOS_CLIENT_ID / PAYOS_API_KEY thật trong môi trường PRODUCTION. Không thể tạo link thanh toán giả lập.',
        );
      }
      const baseUrl = (
        process.env.PAYOS_BASE_URL?.trim() || 'https://api-merchant.payos.vn'
      ).replace(/\/$/, '');
      const payosResponse = await fetch(`${baseUrl}/v2/payment-requests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-client-id': clientId,
          'x-api-key': apiKey,
        },
        body: JSON.stringify({
          orderCode,
          amount: dto.amount,
          description,
          returnUrl,
          cancelUrl,
          signature,
        }),
      });
      const payosJson = (await payosResponse.json().catch(() => null)) as {
        code?: string;
        desc?: string;
        data?: { checkoutUrl?: string; qrCode?: string };
      } | null;
      if (!payosResponse.ok || payosJson?.code !== '00' || !payosJson?.data?.checkoutUrl) {
        throw new BadRequestException(
          `PayOS API từ chối khởi tạo giao dịch: ${payosJson?.desc || payosResponse.statusText}`,
        );
      }
      checkoutUrl = payosJson.data.checkoutUrl;
      qrCode = payosJson.data.qrCode || qrCode;
    }

    if (!this.orderRepo) {
      const now = new Date().toISOString();
      const order: PayosPaymentOrderEntity = {
        id: `pay-order-${orderCode}`,
        orderCode,
        projectId: project.id,
        milestoneId: dto.milestoneId?.trim() || null,
        enterpriseUserId: project.ownerUserId,
        milestoneName: dto.milestoneName.trim(),
        amount: dto.amount,
        currency: 'VND',
        paymentMode: this.getPaymentMode(),
        status: PaymentOrderStatus.PENDING_PAYMENT,
        description,
        returnUrl,
        cancelUrl,
        checkoutUrl,
        qrCode,
        signature,
        paidAt: null,
        createdAt: now,
        updatedAt: now,
      };
      this.ordersByCode.set(orderCode, order);
      return order;
    }

    const saved = await this.orderRepo.save(
      this.orderRepo.create({
        id: randomUUID(),
        orderCode,
        projectId: project.id,
        milestoneId: dto.milestoneId?.trim() || null,
        enterpriseUserId: project.ownerUserId,
        milestoneName: dto.milestoneName.trim(),
        amount: dto.amount,
        currency: 'VND',
        paymentMode: this.getPaymentMode(),
        status: PaymentOrderStatus.PENDING_PAYMENT,
        description,
        returnUrl,
        cancelUrl,
        checkoutUrl,
        qrCode,
        signature,
        paidAt: null,
      }),
    );
    return this.toOrderEntity(saved);
  }

  async checkClientRedirectReturn(orderCode: number): Promise<{
    orderCode: number;
    status: PaymentOrderStatus;
    trustedSource: 'WEBHOOK_ONLY';
    message: string;
  }> {
    const order = await this.findOrderByCode(Number(orderCode));
    if (!order) {
      throw new NotFoundException(`Không tìm thấy đơn thanh toán ${orderCode}.`);
    }

    return {
      orderCode: order.orderCode,
      status: order.status,
      trustedSource: 'WEBHOOK_ONLY',
      message:
        order.status === PaymentOrderStatus.PAID
          ? 'Đơn hàng đã được xác nhận PAID thông qua Webhook PayOS hợp lệ.'
          : 'Đang chờ xác nhận từ PayOS Webhook. Client redirect không có quyền chuyển trạng thái sang PAID.',
    };
  }

  async handlePayosWebhook(payload: PayosWebhookBodyDto): Promise<{
    acknowledged: boolean;
    idempotentReplay: boolean;
    orderCode: number;
    orderStatus: PaymentOrderStatus;
    webhookEventId: string;
  }> {
    if (!payload || !payload.data || !payload.data.orderCode) {
      throw new BadRequestException(
        'Payload Webhook PayOS thiếu dữ liệu data.orderCode.',
      );
    }

    const isValidSig = verifyPayosWebhookSignature(
      payload.data,
      payload.signature,
    );
    if (!isValidSig) {
      throw new BadRequestException({
        code: 'INVALID_PAYOS_SIGNATURE',
        message: 'Chữ ký HMAC-SHA256 của Webhook PayOS không hợp lệ.',
      });
    }

    const orderCode = Number(payload.data.orderCode);
    // Hỗ trợ ping kiểm tra kết nối webhook từ PayOS Dashboard (orderCode = 123)
    if (orderCode === 123 && payload.data.description === 'VQRIO123') {
      return {
        acknowledged: true,
        idempotentReplay: false,
        orderCode,
        orderStatus: PaymentOrderStatus.PENDING_PAYMENT,
        webhookEventId: 'payos-webhook-ping',
      };
    }

    const order = await this.findOrderByCode(orderCode);
    if (!order) {
      throw new NotFoundException(`Không tìm thấy đơn thanh toán ${orderCode}.`);
    }

    if (Number(payload.data.amount) !== order.amount) {
      throw new BadRequestException(
        `Số tiền trong Webhook (${payload.data.amount}) không khớp với số tiền của đơn hàng (${order.amount}).`,
      );
    }

    const idempotencyKey =
      payload.idempotencyKey?.trim() ||
      `PAYOS-${orderCode}-${payload.data.reference}`;

    const incomingIsPaid =
      payload.success && payload.code === '00' && payload.data.code === '00';

    if (!this.orderRepo || !this.webhookRepo) {
      const existingEvent = this.webhookEventsByKey.get(idempotencyKey);
      if (existingEvent) {
        return {
          acknowledged: true,
          idempotentReplay: true,
          orderCode: order.orderCode,
          orderStatus: order.status,
          webhookEventId: existingEvent.id,
        };
      }

      const now = new Date().toISOString();
      const webhookEvent: PayosWebhookEventEntity = {
        id: `webhook-evt-${this.webhookSequence++}`,
        provider: 'PAYOS',
        idempotencyKey,
        orderCode,
        rawPayload: payload,
        signature: payload.signature,
        processedAt: now,
      };

      this.webhookEventsByKey.set(idempotencyKey, webhookEvent);

      // Không cho phép ghi đè trạng thái PAID xuống FAILED
      if (order.status !== PaymentOrderStatus.PAID) {
        if (incomingIsPaid) {
          order.status = PaymentOrderStatus.PAID;
          order.paidAt = now;
        } else {
          order.status = PaymentOrderStatus.FAILED;
        }
        order.updatedAt = now;
        this.ordersByCode.set(orderCode, order);
      }

      if (
        order.status === PaymentOrderStatus.PAID &&
        order.milestoneId &&
        this.financeEscrowService
      ) {
        await this.financeEscrowService.creditEscrowFromVerifiedWebhook(
          order.milestoneId,
          order.orderCode,
          payload.data.reference || idempotencyKey,
        );
      }

      return {
        acknowledged: true,
        idempotentReplay: false,
        orderCode: order.orderCode,
        orderStatus: order.status,
        webhookEventId: webhookEvent.id,
      };
    }

    const existingEvent = await this.webhookRepo.findOne({
      where: { idempotencyKey },
    });
    if (existingEvent) {
      return {
        acknowledged: true,
        idempotentReplay: true,
        orderCode: order.orderCode,
        orderStatus: order.status,
        webhookEventId: existingEvent.id,
      };
    }

    const nextStatus =
      order.status === PaymentOrderStatus.PAID
        ? PaymentOrderStatus.PAID
        : incomingIsPaid
          ? PaymentOrderStatus.PAID
          : PaymentOrderStatus.FAILED;

    const savedEvent = await this.orderRepo.manager.transaction(async (mgr) => {
      const evt = await mgr.save(
        PayosWebhookEventOrmEntity,
        mgr.create(PayosWebhookEventOrmEntity, {
          id: randomUUID(),
          provider: 'PAYOS',
          idempotencyKey,
          orderCode,
          rawPayload: payload,
          signature: payload.signature,
        }),
      );
      if (order.status !== PaymentOrderStatus.PAID) {
        await mgr.update(
          PayosPaymentOrderOrmEntity,
          { orderCode },
          {
            status: nextStatus,
            paidAt: nextStatus === PaymentOrderStatus.PAID ? new Date() : null,
          },
        );
      }
      return evt;
    });

    // Tự động nạp ký quỹ Escrow khi Webhook PayOS xác nhận PAID cho đơn gắn cột mốc
    if (
      nextStatus === PaymentOrderStatus.PAID &&
      order.milestoneId &&
      this.financeEscrowService
    ) {
      await this.financeEscrowService.creditEscrowFromVerifiedWebhook(
        order.milestoneId,
        order.orderCode,
        payload.data.reference || idempotencyKey,
      );
    }

    return {
      acknowledged: true,
      idempotentReplay: false,
      orderCode: order.orderCode,
      orderStatus: nextStatus,
      webhookEventId: savedEvent.id,
    };
  }

  async buildSignedSandboxWebhookPayload(
    orderCode: number,
    reference = 'FT26306999999',
    actor?: JwtPayload,
  ): Promise<PayosWebhookBodyDto> {
    if (this.getPaymentMode() === 'PRODUCTION') {
      throw new ForbiddenException(
        'Endpoint giả lập Webhook PayOS bị khóa hoàn toàn trong môi trường PRODUCTION.',
      );
    }

    const order = await this.findOrderByCode(Number(orderCode));
    if (!order) {
      throw new NotFoundException(`Không tìm thấy đơn thanh toán ${orderCode}.`);
    }

    if (
      actor &&
      actor.role === UserRole.ENTERPRISE &&
      order.enterpriseUserId !== actor.sub
    ) {
      throw new ForbiddenException(
        'Doanh nghiệp không được phép thao tác đơn thanh toán của doanh nghiệp khác.',
      );
    }

    const data = {
      orderCode: order.orderCode,
      amount: order.amount,
      description: order.description,
      reference,
      transactionDateTime: new Date().toISOString(),
      code: '00',
      desc: 'Thành công',
    };

    const signature = createPayosWebhookSignature(data);
    return {
      code: '00',
      desc: 'success',
      success: true,
      data,
      signature,
      idempotencyKey: `PAYOS-${order.orderCode}-${reference}`,
    };
  }

  async listOrdersForProject(
    user: JwtPayload,
    projectId?: string,
  ): Promise<PayosPaymentOrderEntity[]> {
    let list: PayosPaymentOrderEntity[];
    if (!this.orderRepo) {
      list = Array.from(this.ordersByCode.values());
      if (projectId) {
        list = list.filter((o) => o.projectId === projectId);
      }
    } else {
      const rows = await this.orderRepo.find({
        where: projectId ? { projectId } : undefined,
        order: { createdAt: 'DESC' },
      });
      list = rows.map((row) => this.toOrderEntity(row));
    }

    if (
      user.role === UserRole.LAB_ADMIN ||
      user.role === UserRole.SYSTEM_ADMIN
    ) {
      return list;
    }

    return list.filter((o) => o.enterpriseUserId === user.sub);
  }

  private async findOrderByCode(
    orderCode: number,
  ): Promise<PayosPaymentOrderEntity | null> {
    if (!this.orderRepo) {
      return this.ordersByCode.get(orderCode) ?? null;
    }
    const row = await this.orderRepo.findOne({ where: { orderCode } });
    return row ? this.toOrderEntity(row) : null;
  }

  private async nextOrderCode(): Promise<number> {
    if (!this.orderRepo) {
      return this.orderSequence++;
    }
    const raw = await this.orderRepo
      .createQueryBuilder('o')
      .select('MAX(o.orderCode)', 'max')
      .getRawOne<{ max: string | number | null }>();
    const currentMax = raw?.max ? Number(raw.max) : 0;
    return Math.max(260001, currentMax + 1);
  }

  private toOrderEntity(
    row: PayosPaymentOrderOrmEntity,
  ): PayosPaymentOrderEntity {
    return {
      id: row.id,
      orderCode: Number(row.orderCode),
      projectId: row.projectId,
      milestoneId: row.milestoneId ?? null,
      enterpriseUserId: row.enterpriseUserId,
      milestoneName: row.milestoneName,
      amount: Number(row.amount),
      currency: row.currency,
      paymentMode: row.paymentMode,
      status: row.status,
      description: row.description,
      returnUrl: row.returnUrl,
      cancelUrl: row.cancelUrl,
      checkoutUrl: row.checkoutUrl,
      qrCode: row.qrCode,
      signature: row.signature,
      paidAt: row.paidAt?.toISOString() ?? null,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }
}
