import { BadRequestException } from '@nestjs/common';
import { JwtPayload, UserRole, UserStatus } from '@labodc/shared-types';
import { ProjectProposalRepository } from '../projects/project-proposal.repository';
import { PaymentsSpikeService } from './payments-spike.service';
import { PaymentOrderStatus } from './payos-spike.types';

describe('PaymentsSpikeService Unit Tests (D9 - PayOS Sandbox & Webhook HMAC Spike)', () => {
  let service: PaymentsSpikeService;
  let projectRepository: ProjectProposalRepository;
  let projectId: string;

  const enterpriseA: JwtPayload = {
    sub: '00000000-0000-4000-8000-000000000003',
    email: 'enterprise@company.vn',
    role: UserRole.ENTERPRISE,
    status: UserStatus.ACTIVE,
  };

  beforeEach(async () => {
    projectRepository = new ProjectProposalRepository();
    service = new PaymentsSpikeService(projectRepository);

    const draft = await projectRepository.createDraft({
      ownerUserId: enterpriseA.sub,
      enterpriseId: 'ent-profile-1',
      companyName: 'Công ty Cổ phần Phần mềm UTH',
      dto: {
        title: 'Dự án Spike Tích hợp Thanh toán PayOS Sandbox',
        budgetAmount: 30000000,
      },
    });
    projectId = draft.id;
  });

  it('Tạo lệnh thanh toán PayOS Sandbox ở trạng thái PENDING_PAYMENT và không cho phép Client Redirect tự chuyển sang PAID', async () => {
    const order = await service.createSandboxPaymentOrder(enterpriseA, {
      projectId,
      milestoneName: 'Đợt 1 - Khởi động dự án',
      amount: 15000000,
    });

    expect(order.paymentMode).toBe('SANDBOX');
    expect(order.status).toBe(PaymentOrderStatus.PENDING_PAYMENT);
    expect(order.signature).toHaveLength(64);

    const redirectCheck = await service.checkClientRedirectReturn(
      order.orderCode,
    );
    expect(redirectCheck.status).toBe(PaymentOrderStatus.PENDING_PAYMENT);
    expect(redirectCheck.trustedSource).toBe('WEBHOOK_ONLY');
  });

  it('Chặn Webhook có chữ ký HMAC-SHA256 giả mạo (400 Bad Request)', async () => {
    const order = await service.createSandboxPaymentOrder(enterpriseA, {
      projectId,
      milestoneName: 'Đợt 1',
      amount: 15000000,
    });

    const validPayload = await service.buildSignedSandboxWebhookPayload(
      order.orderCode,
    );

    await expect(
      service.handlePayosWebhook({
        ...validPayload,
        signature:
          '0000000000000000000000000000000000000000000000000000000000000000',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('Xử lý Webhook hợp lệ chuyển đơn sang PAID và đảm bảo tính Idempotent khi nhận trùng Webhook lần 2', async () => {
    const order = await service.createSandboxPaymentOrder(enterpriseA, {
      projectId,
      milestoneName: 'Đợt 1',
      amount: 15000000,
    });

    const signedWebhook = await service.buildSignedSandboxWebhookPayload(
      order.orderCode,
      'FT26306888888',
    );

    const firstCall = await service.handlePayosWebhook(signedWebhook);
    expect(firstCall.idempotentReplay).toBe(false);
    expect(firstCall.orderStatus).toBe(PaymentOrderStatus.PAID);

    const secondCall = await service.handlePayosWebhook(signedWebhook);
    expect(secondCall.idempotentReplay).toBe(true);
    expect(secondCall.webhookEventId).toBe(firstCall.webhookEventId);
    expect(secondCall.orderStatus).toBe(PaymentOrderStatus.PAID);
  });
});
