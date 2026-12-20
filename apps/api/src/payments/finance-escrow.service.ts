import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'crypto';
import { Repository } from 'typeorm';
import { JwtPayload, ProjectStatus, UserRole } from '@labodc/shared-types';
import {
  DisbursementAllocationOrmEntity,
  LedgerEntryOrmEntity,
  PayosWebhookEventOrmEntity,
  ProjectMilestoneOrmEntity,
} from '../database/entities/payments.entities';
import { MentorAssignmentRepository } from '../applications/mentor-assignment.repository';
import { ProjectProposalRepository } from '../projects/project-proposal.repository';
import { TeamRepository } from '../teams/team.repository';
import {
  AcceptMilestoneDto,
  ConfirmMilestoneEscrowDto,
  CreateProjectMilestoneDto,
  DisbursementAllocationEntity,
  GlobalReconciliationSummaryDto,
  LabAdvanceMilestoneDto,
  LedgerEntryEntity,
  LedgerEntryType,
  MilestoneEscrowStatus,
  ProjectMilestoneEntity,
  RecoverLabAdvanceDto,
  RefundMilestoneEscrowDto,
  RequestMilestoneRevisionDto,
  RevenueSplitBreakdown,
  SubmitMilestoneDeliverableDto,
  SyncPayosWebhookToMilestoneDto,
} from './finance-escrow.types';
import {
  createPayosWebhookSignature,
  verifyPayosWebhookSignature,
} from './payos-signature.util';

@Injectable()
export class FinanceEscrowService {
  private readonly milestones = new Map<string, ProjectMilestoneEntity>();
  private readonly ledgerEntries: LedgerEntryEntity[] = [];
  private readonly disbursements: DisbursementAllocationEntity[] = [];
  private readonly processedMilestoneWebhookKeys = new Set<string>();
  private milestoneSequence = 1;
  private orderSequence = 900001;

  constructor(
    private readonly proposalRepository: ProjectProposalRepository,
    @Optional()
    @InjectRepository(ProjectMilestoneOrmEntity)
    private readonly milestoneRepo?: Repository<ProjectMilestoneOrmEntity>,
    @Optional()
    @InjectRepository(LedgerEntryOrmEntity)
    private readonly ledgerRepo?: Repository<LedgerEntryOrmEntity>,
    @Optional()
    @InjectRepository(DisbursementAllocationOrmEntity)
    private readonly disbursementRepo?: Repository<DisbursementAllocationOrmEntity>,
    @Optional()
    @InjectRepository(PayosWebhookEventOrmEntity)
    private readonly webhookRepo?: Repository<PayosWebhookEventOrmEntity>,
    @Optional()
    private readonly teamRepository?: TeamRepository,
    @Optional()
    private readonly mentorAssignmentRepository?: MentorAssignmentRepository,
  ) {}

  calculateRevenueSplit(totalAmount: number): RevenueSplitBreakdown {
    if (
      !Number.isInteger(totalAmount) ||
      totalAmount <= 0 ||
      totalAmount > 1_000_000_000_000
    ) {
      throw new BadRequestException(
        'Số tiền phân bổ doanh thu (totalAmount) phải là số nguyên dương hợp lệ (VND).',
      );
    }

    const teamAmount70 = Math.floor((totalAmount * 70) / 100);
    const mentorAmount20 = Math.floor((totalAmount * 20) / 100);
    const baseLab10 = Math.floor((totalAmount * 10) / 100);
    const remainderAbsorbedByLab =
      totalAmount - (teamAmount70 + mentorAmount20 + baseLab10);
    const labAmount10 = baseLab10 + remainderAbsorbedByLab;

    return {
      totalAmount,
      teamAmount70,
      mentorAmount20,
      labAmount10,
      remainderAbsorbedByLab,
      invariantHold:
        teamAmount70 + mentorAmount20 + labAmount10 === totalAmount,
    };
  }

  async createMilestone(
    user: JwtPayload,
    dto: CreateProjectMilestoneDto,
  ): Promise<ProjectMilestoneEntity> {
    if (
      user.role !== UserRole.ENTERPRISE &&
      user.role !== UserRole.LAB_ADMIN &&
      user.role !== UserRole.SYSTEM_ADMIN
    ) {
      throw new ForbiddenException(
        'Chỉ Doanh nghiệp sở hữu dự án hoặc Lab Admin mới được tạo cột mốc ký quỹ.',
      );
    }

    if (!dto || typeof dto !== 'object' || !dto.projectId || !dto.title || dto.title.trim().length < 5) {
      throw new BadRequestException(
        'Tiêu đề cột mốc (title) phải có tối thiểu 5 ký tự.',
      );
    }

    if (!dto.description || dto.description.trim().length < 10) {
      throw new BadRequestException(
        'Mô tả tiêu chí nghiệm thu cột mốc (description) phải có tối thiểu 10 ký tự.',
      );
    }

    if (
      !Number.isInteger(dto.amount) ||
      dto.amount <= 0 ||
      dto.amount > 1_000_000_000_000
    ) {
      throw new BadRequestException(
        'Số tiền ký quỹ cột mốc (amount) phải là số nguyên dương hợp lệ (VND).',
      );
    }

    const project = await this.proposalRepository.findById(dto.projectId);
    if (!project) {
      throw new NotFoundException(`Không tìm thấy dự án ${dto.projectId}.`);
    }
    if (project.status === ProjectStatus.CANCELLED) {
      throw new ConflictException(
        'Không thể tạo cột mốc ký quỹ cho dự án đã bị hủy.',
      );
    }

    if (
      user.role === UserRole.ENTERPRISE &&
      project.ownerUserId !== user.sub
    ) {
      throw new ForbiddenException(
        'Doanh nghiệp không được phép tạo cột mốc cho dự án của doanh nghiệp khác.',
      );
    }

    const allowedProjectStatuses = new Set<ProjectStatus>([
      ProjectStatus.APPROVED,
      ProjectStatus.PUBLISHED,
      ProjectStatus.RECRUITMENT_CLOSED,
      ProjectStatus.IN_PROGRESS,
    ]);

    if (!allowedProjectStatuses.has(project.status)) {
      throw new ConflictException({
        code: 'INVALID_PROJECT_STATUS_FOR_MILESTONE',
        message: `Không thể tạo cột mốc ký quỹ khi dự án đang ở trạng thái ${project.status}.`,
      });
    }

    const orderCode = await this.nextMilestoneOrderCode();

    if (!this.milestoneRepo) {
      const now = new Date().toISOString();
      const id = `ms-${String(this.milestoneSequence++).padStart(4, '0')}`;
      const milestone: ProjectMilestoneEntity = {
        id,
        projectId: project.id,
        enterpriseUserId: project.ownerUserId,
        title: dto.title.trim(),
        description: dto.description.trim(),
        amount: dto.amount,
        currency: 'VND',
        orderCode,
        status: MilestoneEscrowStatus.PLANNED,
        deliverableUrl: null,
        deliverableNote: null,
        submittedBy: null,
        submittedAt: null,
        acceptedBy: null,
        acceptedAt: null,
        revisionCount: 0,
        lastRevisionNote: null,
        refundedAt: null,
        refundReason: null,
        createdAt: now,
        updatedAt: now,
      };
      this.milestones.set(id, milestone);
      return milestone;
    }

    const saved = await this.milestoneRepo.save(
      this.milestoneRepo.create({
        id: randomUUID(),
        projectId: project.id,
        enterpriseUserId: project.ownerUserId,
        title: dto.title.trim(),
        description: dto.description.trim(),
        amount: dto.amount,
        currency: 'VND',
        orderCode,
        status: MilestoneEscrowStatus.PLANNED,
        deliverableUrl: null,
        deliverableNote: null,
        submittedBy: null,
        submittedAt: null,
        acceptedBy: null,
        acceptedAt: null,
        revisionCount: 0,
        lastRevisionNote: null,
        refundedAt: null,
        refundReason: null,
        isLatePayment: false,
        labAdvanceStatus: 'NONE',
        labAdvanceAmount: 0,
        labAdvanceNote: null,
      }),
    );
    return this.toMilestoneEntity(saved);
  }

  async creditEscrowFromVerifiedWebhook(
    milestoneId: string,
    orderCode: number,
    reference: string,
  ): Promise<void> {
    const milestone = await this.findMilestoneById(milestoneId);
    if (!milestone || milestone.status !== MilestoneEscrowStatus.PLANNED) {
      return;
    }

    const project = await this.proposalRepository.findById(milestone.projectId);
    if (!project || project.status === ProjectStatus.CANCELLED) {
      return;
    }

    await this.saveMilestone({
      ...milestone,
      status: MilestoneEscrowStatus.ESCROW_PAID,
    });

    await this.createLedgerEntry({
      projectId: milestone.projectId,
      milestoneId: milestone.id,
      orderCode,
      entryType: LedgerEntryType.ESCROW_DEPOSIT,
      direction: 'CREDIT',
      amount: milestone.amount,
      beneficiaryRole: 'ESCROW_VAULT',
      description: `Tự động nạp ký quỹ từ Webhook PayOS đã xác thực HMAC (Order #${orderCode}, Ref: ${reference}).`,
      createdBy: milestone.enterpriseUserId,
    });

    if (
      project.status === ProjectStatus.APPROVED ||
      project.status === ProjectStatus.PUBLISHED ||
      project.status === ProjectStatus.RECRUITMENT_CLOSED
    ) {
      const prevStatus = project.status;
      await this.proposalRepository.saveEntity({
        ...project,
        status: ProjectStatus.IN_PROGRESS,
      });
      await this.proposalRepository.appendAuditLog({
        projectId: project.id,
        actorUserId: milestone.enterpriseUserId,
        actorRole: UserRole.ENTERPRISE,
        action: 'START_PROJECT_IN_PROGRESS',
        fromStatus: prevStatus,
        toStatus: ProjectStatus.IN_PROGRESS,
        reasonNote: `Tự động kích hoạt dự án sang IN_PROGRESS sau khi Webhook PayOS xác nhận thanh toán cột mốc "${milestone.title}".`,
      });
    }
  }

  async confirmMilestoneEscrow(
    user: JwtPayload,
    milestoneId: string,
    dto?: ConfirmMilestoneEscrowDto,
  ): Promise<{
    milestone: ProjectMilestoneEntity;
    projectStatus: ProjectStatus;
    ledgerEntry: LedgerEntryEntity;
  }> {
    if (
      user.role !== UserRole.ENTERPRISE &&
      user.role !== UserRole.LAB_ADMIN &&
      user.role !== UserRole.SYSTEM_ADMIN
    ) {
      throw new ForbiddenException(
        'Chỉ Doanh nghiệp sở hữu dự án hoặc Lab Admin mới được xác nhận nạp tiền ký quỹ.',
      );
    }

    if (
      process.env.PAYMENT_MODE === 'PRODUCTION' &&
      user.role === UserRole.ENTERPRISE
    ) {
      throw new ForbiddenException(
        'Trên môi trường PRODUCTION, Doanh nghiệp không thể tự xác nhận ký quỹ thủ công. Vui lòng thanh toán qua cổng PayOS để hệ thống tự động đối soát Webhook.',
      );
    }

    const milestone = await this.findMilestoneById(milestoneId);
    if (!milestone) {
      throw new NotFoundException(`Không tìm thấy cột mốc ${milestoneId}.`);
    }

    if (
      user.role === UserRole.ENTERPRISE &&
      milestone.enterpriseUserId !== user.sub
    ) {
      throw new ForbiddenException(
        'Bạn không có quyền xác nhận ký quỹ cho cột mốc của doanh nghiệp khác.',
      );
    }

    if (milestone.status !== MilestoneEscrowStatus.PLANNED) {
      throw new ConflictException({
        code: 'INVALID_MILESTONE_STATE',
        message: `Cột mốc ${milestoneId} đã được ký quỹ hoặc xử lý trước đó (trạng thái hiện tại: ${milestone.status}).`,
      });
    }

    const project = await this.proposalRepository.findById(milestone.projectId);
    if (!project) {
      throw new NotFoundException(
        `Không tìm thấy dự án ${milestone.projectId}.`,
      );
    }
    if (project.status === ProjectStatus.CANCELLED) {
      throw new ConflictException(
        'Không thể xác nhận ký quỹ cho dự án đã bị hủy.',
      );
    }

    const updatedMilestone = await this.saveMilestone({
      ...milestone,
      status: MilestoneEscrowStatus.ESCROW_PAID,
    });

    const ledgerEntry = await this.createLedgerEntry({
      projectId: milestone.projectId,
      milestoneId: milestone.id,
      orderCode: milestone.orderCode,
      entryType: LedgerEntryType.ESCROW_DEPOSIT,
      direction: 'CREDIT',
      amount: milestone.amount,
      beneficiaryRole: 'ESCROW_VAULT',
      description:
        dto?.note?.trim() ||
        `Nạp tiền ký quỹ cột mốc "${milestone.title}" (Order #${milestone.orderCode}).`,
      createdBy: user.sub,
    });

    let currentProjectStatus: ProjectStatus = project.status;
    if (
      project.status === ProjectStatus.APPROVED ||
      project.status === ProjectStatus.PUBLISHED ||
      project.status === ProjectStatus.RECRUITMENT_CLOSED
    ) {
      const prevStatus = project.status;
      const updatedProject = await this.proposalRepository.saveEntity({
        ...project,
        status: ProjectStatus.IN_PROGRESS,
      });
      currentProjectStatus = updatedProject.status;

      await this.proposalRepository.appendAuditLog({
        projectId: project.id,
        actorUserId: user.sub,
        actorRole: user.role,
        action: 'START_PROJECT_IN_PROGRESS',
        fromStatus: prevStatus,
        toStatus: ProjectStatus.IN_PROGRESS,
        reasonNote: `Kích hoạt dự án sang IN_PROGRESS sau khi xác nhận ký quỹ cột mốc "${milestone.title}".`,
      });
    }

    return {
      milestone: updatedMilestone,
      projectStatus: currentProjectStatus,
      ledgerEntry,
    };
  }

  async submitDeliverable(
    user: JwtPayload,
    milestoneId: string,
    dto: SubmitMilestoneDeliverableDto,
  ): Promise<ProjectMilestoneEntity> {
    if (
      user.role !== UserRole.TALENT &&
      user.role !== UserRole.TALENT_LEADER &&
      user.role !== UserRole.MENTOR &&
      user.role !== UserRole.LAB_ADMIN
    ) {
      throw new ForbiddenException(
        'Chỉ Nhóm sinh viên (TALENT / TALENT_LEADER), MENTOR hoặc LAB_ADMIN mới được nộp sản phẩm bàn giao cột mốc.',
      );
    }

    const milestone = await this.findMilestoneById(milestoneId);
    if (!milestone) {
      throw new NotFoundException(`Không tìm thấy cột mốc ${milestoneId}.`);
    }

    const milestoneProject = await this.proposalRepository.findById(
      milestone.projectId,
    );
    if (milestoneProject?.status === ProjectStatus.CANCELLED) {
      throw new ConflictException(
        'Không thể nộp sản phẩm bàn giao cho dự án đã bị hủy.',
      );
    }

    if (
      (user.role === UserRole.TALENT || user.role === UserRole.TALENT_LEADER) &&
      this.teamRepository
    ) {
      const team = await this.teamRepository.findByProject(milestone.projectId);
      if (
        (this.milestoneRepo && !team) ||
        (team && !team.members.some((m) => m.userId === user.sub))
      ) {
        throw new ForbiddenException(
          'Bạn không thuộc nhóm thực hiện dự án của cột mốc này.',
        );
      }
    }

    if (user.role === UserRole.MENTOR && this.mentorAssignmentRepository) {
      const assignment = await this.mentorAssignmentRepository.findByProject(
        milestone.projectId,
      );
      if (
        (this.milestoneRepo && !assignment) ||
        (assignment && assignment.mentorUserId !== user.sub)
      ) {
        throw new ForbiddenException(
          'Mentor không được phân công hướng dẫn dự án của cột mốc này.',
        );
      }
    }

    if (milestone.status !== MilestoneEscrowStatus.ESCROW_PAID) {
      throw new ConflictException({
        code: 'ESCROW_REQUIRED_BEFORE_SUBMISSION',
        message: `Chỉ được nộp bàn giao khi cột mốc đã ở trạng thái ESCROW_PAID (hiện tại: ${milestone.status}).`,
      });
    }

    if (!dto || typeof dto !== 'object' || !dto.deliverableUrl || !dto.deliverableUrl.trim().startsWith('http')) {
      throw new BadRequestException(
        'Đường dẫn gói bàn giao (deliverableUrl) phải là URL hợp lệ.',
      );
    }

    if (!dto.deliverableNote || dto.deliverableNote.trim().length < 10) {
      throw new BadRequestException(
        'Ghi chú kết quả bàn giao (deliverableNote) phải có tối thiểu 10 ký tự.',
      );
    }

    const now = new Date().toISOString();
    return this.saveMilestone({
      ...milestone,
      status: MilestoneEscrowStatus.SUBMITTED,
      deliverableUrl: dto.deliverableUrl.trim(),
      deliverableNote: dto.deliverableNote.trim(),
      submittedBy: user.sub,
      submittedAt: now,
    });
  }

  async acceptAndDisburseMilestone(
    user: JwtPayload,
    milestoneId: string,
    dto?: AcceptMilestoneDto,
  ): Promise<{
    milestone: ProjectMilestoneEntity;
    projectStatus: ProjectStatus;
    splitBreakdown: RevenueSplitBreakdown;
    disbursements: DisbursementAllocationEntity[];
    ledgerEntries: LedgerEntryEntity[];
  }> {
    if (
      user.role !== UserRole.ENTERPRISE &&
      user.role !== UserRole.LAB_ADMIN &&
      user.role !== UserRole.SYSTEM_ADMIN
    ) {
      throw new ForbiddenException(
        'Chỉ Doanh nghiệp sở hữu dự án hoặc Lab Admin mới có quyền nghiệm thu và giải ngân cột mốc.',
      );
    }

    const milestone = await this.findMilestoneById(milestoneId);
    if (!milestone) {
      throw new NotFoundException(`Không tìm thấy cột mốc ${milestoneId}.`);
    }

    if (
      user.role === UserRole.ENTERPRISE &&
      milestone.enterpriseUserId !== user.sub
    ) {
      throw new ForbiddenException(
        'Doanh nghiệp không được nghiệm thu cột mốc của doanh nghiệp khác.',
      );
    }

    const canAcceptFromEscrowPaid =
      (user.role === UserRole.LAB_ADMIN || user.role === UserRole.SYSTEM_ADMIN) &&
      Boolean(dto?.reviewNote?.startsWith('[Phân xử ')) &&
      milestone.status === MilestoneEscrowStatus.ESCROW_PAID;

    if (
      milestone.status !== MilestoneEscrowStatus.SUBMITTED &&
      !canAcceptFromEscrowPaid
    ) {
      throw new ConflictException({
        code: 'MILESTONE_NOT_SUBMITTED',
        message: `Chỉ có thể nghiệm thu và chia doanh thu khi cột mốc đang ở trạng thái SUBMITTED (hiện tại: ${milestone.status}).`,
      });
    }

    const project = await this.proposalRepository.findById(milestone.projectId);
    if (!project) {
      throw new NotFoundException(
        `Không tìm thấy dự án ${milestone.projectId}.`,
      );
    }
    if (project.status === ProjectStatus.CANCELLED) {
      throw new ConflictException(
        'Không thể nghiệm thu và giải ngân cho dự án đã bị hủy.',
      );
    }

    const splitBreakdown = this.calculateRevenueSplit(milestone.amount);
    const now = new Date().toISOString();

    const updatedMilestone = await this.saveMilestone({
      ...milestone,
      status: MilestoneEscrowStatus.DISBURSED,
      acceptedBy: user.sub,
      acceptedAt: now,
    });

    const createdLedgerEntries = await Promise.all([
      this.createLedgerEntry({
        projectId: milestone.projectId,
        milestoneId: milestone.id,
        orderCode: milestone.orderCode,
        entryType: LedgerEntryType.SPLIT_TEAM_70,
        direction: 'DEBIT',
        amount: splitBreakdown.teamAmount70,
        beneficiaryRole: 'TEAM_LEADER',
        description: `Phân bổ 70% thù lao Nhóm sinh viên cho cột mốc "${milestone.title}".`,
        createdBy: user.sub,
      }),
      this.createLedgerEntry({
        projectId: milestone.projectId,
        milestoneId: milestone.id,
        orderCode: milestone.orderCode,
        entryType: LedgerEntryType.SPLIT_MENTOR_20,
        direction: 'DEBIT',
        amount: splitBreakdown.mentorAmount20,
        beneficiaryRole: 'MENTOR',
        description: `Phân bổ 20% thù lao Mentor hướng dẫn cho cột mốc "${milestone.title}".`,
        createdBy: user.sub,
      }),
      this.createLedgerEntry({
        projectId: milestone.projectId,
        milestoneId: milestone.id,
        orderCode: milestone.orderCode,
        entryType: LedgerEntryType.SPLIT_LAB_10,
        direction: 'DEBIT',
        amount: splitBreakdown.labAmount10,
        beneficiaryRole: 'LAB_FUND',
        description: `Phân bổ 10% Quỹ vận hành LabOdc (kèm phần dư ${splitBreakdown.remainderAbsorbedByLab} VND) cho cột mốc "${milestone.title}".`,
        createdBy: user.sub,
      }),
    ]);

    const createdDisbursements = await Promise.all([
      this.createDisbursement({
        projectId: milestone.projectId,
        milestoneId: milestone.id,
        recipientRole: 'TEAM_LEADER',
        percentage: 70,
        amount: splitBreakdown.teamAmount70,
        remainderAbsorbed: 0,
      }),
      this.createDisbursement({
        projectId: milestone.projectId,
        milestoneId: milestone.id,
        recipientRole: 'MENTOR',
        percentage: 20,
        amount: splitBreakdown.mentorAmount20,
        remainderAbsorbed: 0,
      }),
      this.createDisbursement({
        projectId: milestone.projectId,
        milestoneId: milestone.id,
        recipientRole: 'LAB_FUND',
        percentage: 10,
        amount: splitBreakdown.labAmount10,
        remainderAbsorbed: splitBreakdown.remainderAbsorbedByLab,
      }),
    ]);

    let currentProjectStatus: ProjectStatus = project.status;
    if (dto?.markProjectCompleted && project.status !== ProjectStatus.COMPLETED) {
      const prevStatus = project.status;
      const updatedProject = await this.proposalRepository.saveEntity({
        ...project,
        status: ProjectStatus.COMPLETED,
      });
      currentProjectStatus = updatedProject.status;

      await this.proposalRepository.appendAuditLog({
        projectId: project.id,
        actorUserId: user.sub,
        actorRole: user.role,
        action: 'COMPLETE_PROJECT',
        fromStatus: prevStatus,
        toStatus: ProjectStatus.COMPLETED,
        reasonNote:
          dto.reviewNote?.trim() ||
          `Hoàn tất toàn bộ dự án và giải ngân 70/20/10 cho cột mốc "${milestone.title}".`,
      });
    }

    return {
      milestone: updatedMilestone,
      projectStatus: currentProjectStatus,
      splitBreakdown,
      disbursements: createdDisbursements,
      ledgerEntries: createdLedgerEntries,
    };
  }

  async getProjectFinanceLedger(user: JwtPayload, projectId: string) {
    const project = await this.proposalRepository.findById(projectId);
    if (!project) {
      throw new NotFoundException(`Không tìm thấy dự án ${projectId}.`);
    }

    if (
      user.role === UserRole.ENTERPRISE &&
      project.ownerUserId !== user.sub
    ) {
      throw new ForbiddenException(
        'Doanh nghiệp không được xem sổ cái tài chính của doanh nghiệp khác.',
      );
    }

    if (
      (user.role === UserRole.TALENT || user.role === UserRole.TALENT_LEADER) &&
      this.teamRepository
    ) {
      const team = await this.teamRepository.findByProject(projectId);
      if (
        (this.milestoneRepo && !team) ||
        (team && !team.members.some((m) => m.userId === user.sub))
      ) {
        throw new ForbiddenException(
          'Bạn không thuộc nhóm thực hiện dự án này.',
        );
      }
    }

    if (user.role === UserRole.MENTOR && this.mentorAssignmentRepository) {
      const assignment =
        await this.mentorAssignmentRepository.findByProject(projectId);
      if (
        (this.milestoneRepo && !assignment) ||
        (assignment && assignment.mentorUserId !== user.sub)
      ) {
        throw new ForbiddenException(
          'Mentor không được phân công hướng dẫn dự án này.',
        );
      }
    }

    const projectMilestones = await this.findMilestonesByProject(projectId);
    const projectLedger = await this.findLedgerByProject(projectId);
    const projectDisbursements = await this.findDisbursementsByProject(projectId);

    const totalEscrowDeposited = projectLedger
      .filter(
        (e) =>
          e.entryType === LedgerEntryType.ESCROW_DEPOSIT ||
          e.entryType === LedgerEntryType.LAB_ADVANCE,
      )
      .reduce((sum, e) => sum + e.amount, 0);

    const totalLabAdvanced = projectLedger
      .filter((e) => e.entryType === LedgerEntryType.LAB_ADVANCE)
      .reduce((sum, e) => sum + e.amount, 0);

    const totalLabAdvanceRecovered = projectLedger
      .filter((e) => e.entryType === LedgerEntryType.LAB_ADVANCE_RECOVERY)
      .reduce((sum, e) => sum + e.amount, 0);

    const totalDisbursed = projectLedger
      .filter((e) => e.direction === 'DEBIT')
      .reduce((sum, e) => sum + e.amount, 0);

    return {
      projectId,
      projectCode: project.code,
      projectStatus: project.status,
      escrowSummary: {
        totalEscrowDeposited,
        totalDisbursed,
        escrowBalance: totalEscrowDeposited - totalDisbursed,
        currency: 'VND',
      },
      hybridFundSummary: {
        totalLabAdvanced,
        totalLabAdvanceRecovered,
        outstandingLabAdvance: Math.max(
          0,
          totalLabAdvanced - totalLabAdvanceRecovered,
        ),
        currency: 'VND',
      },
      milestones: projectMilestones,
      ledgerEntries: projectLedger,
      disbursements: projectDisbursements,
    };
  }

  async syncEscrowFromPayosWebhook(
    user: JwtPayload,
    milestoneId: string,
    dto?: SyncPayosWebhookToMilestoneDto,
  ): Promise<{
    idempotentReplay: boolean;
    signatureVerified: boolean;
    milestone: ProjectMilestoneEntity;
    projectStatus: ProjectStatus;
    ledgerEntry: LedgerEntryEntity;
  }> {
    if (
      user.role !== UserRole.ENTERPRISE &&
      user.role !== UserRole.LAB_ADMIN &&
      user.role !== UserRole.SYSTEM_ADMIN
    ) {
      throw new ForbiddenException(
        'Chỉ Doanh nghiệp sở hữu dự án hoặc Lab Admin mới được phép đồng bộ đối soát Webhook PayOS cho cột mốc.',
      );
    }

    if (
      process.env.PAYMENT_MODE === 'PRODUCTION' &&
      user.role === UserRole.ENTERPRISE
    ) {
      throw new ForbiddenException(
        'Trên môi trường PRODUCTION, không được phép tự đồng bộ giả lập Webhook PayOS. Hệ thống chỉ ghi nhận tự động từ Webhook chính thức của PayOS.',
      );
    }

    const milestone = await this.findMilestoneById(milestoneId);
    if (!milestone) {
      throw new NotFoundException(`Không tìm thấy cột mốc ${milestoneId}.`);
    }

    if (
      user.role === UserRole.ENTERPRISE &&
      milestone.enterpriseUserId !== user.sub
    ) {
      throw new ForbiddenException(
        'Bạn không được phép đồng bộ Webhook PayOS cho cột mốc của doanh nghiệp khác.',
      );
    }

    const reference = dto?.reference?.trim() || `FT-D13-${milestone.orderCode}`;
    const webhookData = {
      orderCode: milestone.orderCode,
      amount: milestone.amount,
      description: `ESCROW ${milestone.id}`.slice(0, 25),
      reference,
      transactionDateTime: new Date().toISOString(),
      code: '00',
      desc: 'Thành công',
    };
    const signature = createPayosWebhookSignature(webhookData);
    const signatureVerified = verifyPayosWebhookSignature(
      webhookData,
      signature,
    );

    const idempotencyKey = `MILESTONE-PAYOS-${milestone.orderCode}-${reference}`;
    const alreadyProcessed = this.webhookRepo
      ? Boolean(
          await this.webhookRepo.findOne({ where: { idempotencyKey } }),
        )
      : this.processedMilestoneWebhookKeys.has(idempotencyKey);

    if (
      alreadyProcessed ||
      milestone.status !== MilestoneEscrowStatus.PLANNED
    ) {
      const ledgerForProject = await this.findLedgerByProject(
        milestone.projectId,
      );
      const existingDepositEntry = ledgerForProject.find(
        (e) =>
          e.milestoneId === milestone.id &&
          e.entryType === LedgerEntryType.ESCROW_DEPOSIT,
      );
      const project = await this.proposalRepository.findById(milestone.projectId);
      if (existingDepositEntry && project) {
        return {
          idempotentReplay: true,
          signatureVerified,
          milestone,
          projectStatus: project.status,
          ledgerEntry: existingDepositEntry,
        };
      }
    }

    const confirmed = await this.confirmMilestoneEscrow(user, milestoneId, {
      transactionReference: reference,
      note: `Đối soát tự động qua PayOS Webhook HMAC (Ref: ${reference}, Order #${milestone.orderCode}).`,
    });

    if (this.webhookRepo) {
      await this.webhookRepo.save(
        this.webhookRepo.create({
          id: randomUUID(),
          provider: 'PAYOS',
          idempotencyKey,
          orderCode: milestone.orderCode,
          rawPayload: {
            code: '00',
            desc: 'success',
            success: true,
            data: webhookData,
            signature,
            idempotencyKey,
          },
          signature,
        }),
      );
    } else {
      this.processedMilestoneWebhookKeys.add(idempotencyKey);
    }

    return {
      idempotentReplay: false,
      signatureVerified,
      milestone: confirmed.milestone,
      projectStatus: confirmed.projectStatus,
      ledgerEntry: confirmed.ledgerEntry,
    };
  }

  async requestMilestoneRevision(
    user: JwtPayload,
    milestoneId: string,
    dto: RequestMilestoneRevisionDto,
  ): Promise<ProjectMilestoneEntity> {
    if (
      user.role !== UserRole.ENTERPRISE &&
      user.role !== UserRole.LAB_ADMIN &&
      user.role !== UserRole.SYSTEM_ADMIN
    ) {
      throw new ForbiddenException(
        'Chỉ Doanh nghiệp sở hữu dự án hoặc Lab Admin mới có quyền yêu cầu chỉnh sửa lại bàn giao cột mốc.',
      );
    }

    const milestone = await this.findMilestoneById(milestoneId);
    if (!milestone) {
      throw new NotFoundException(`Không tìm thấy cột mốc ${milestoneId}.`);
    }

    if (
      user.role === UserRole.ENTERPRISE &&
      milestone.enterpriseUserId !== user.sub
    ) {
      throw new ForbiddenException(
        'Doanh nghiệp không được phép đánh giá cột mốc của doanh nghiệp khác.',
      );
    }

    if (milestone.status !== MilestoneEscrowStatus.SUBMITTED) {
      throw new ConflictException({
        code: 'INVALID_MILESTONE_STATE_FOR_REVISION',
        message: `Chỉ có thể yêu cầu sửa lại bàn giao khi cột mốc đang ở trạng thái SUBMITTED (hiện tại: ${milestone.status}).`,
      });
    }

    if (!dto?.revisionNote || dto.revisionNote.trim().length < 10) {
      throw new BadRequestException(
        'Ghi chú yêu cầu chỉnh sửa bàn giao (revisionNote) bắt buộc tối thiểu 10 ký tự.',
      );
    }

    const updated = await this.saveMilestone({
      ...milestone,
      status: MilestoneEscrowStatus.ESCROW_PAID,
      revisionCount: (milestone.revisionCount ?? 0) + 1,
      lastRevisionNote: dto.revisionNote.trim(),
    });

    const project = await this.proposalRepository.findById(milestone.projectId);
    if (project) {
      await this.proposalRepository.appendAuditLog({
        projectId: project.id,
        actorUserId: user.sub,
        actorRole: user.role,
        action: 'REQUEST_MILESTONE_REVISION',
        fromStatus: project.status,
        toStatus: project.status,
        reasonNote: `[${milestone.id}] Yêu cầu chỉnh sửa bàn giao lần ${updated.revisionCount}: ${dto.revisionNote.trim()}`,
      });
    }

    return updated;
  }

  async issueHybridLabAdvance(
    user: JwtPayload,
    milestoneId: string,
    dto: LabAdvanceMilestoneDto,
  ): Promise<{
    milestone: ProjectMilestoneEntity;
    ledgerEntry: LedgerEntryEntity;
  }> {
    if (
      user.role !== UserRole.LAB_ADMIN &&
      user.role !== UserRole.SYSTEM_ADMIN
    ) {
      throw new ForbiddenException(
        'Chỉ LAB_ADMIN hoặc SYSTEM_ADMIN mới có quyền cấp tạm ứng Quỹ Lab (Hybrid Fund Support).',
      );
    }

    const milestone = await this.findMilestoneById(milestoneId);
    if (!milestone) {
      throw new NotFoundException(`Không tìm thấy cột mốc ${milestoneId}.`);
    }

    if (milestone.status !== MilestoneEscrowStatus.PLANNED) {
      throw new ConflictException({
        code: 'INVALID_STATE_FOR_LAB_ADVANCE',
        message: `Chỉ cấp tạm ứng Quỹ Lab cho cột mốc đang chờ thanh toán PLANNED (hiện tại: ${milestone.status}).`,
      });
    }

    const targetProject = await this.proposalRepository.findById(
      milestone.projectId,
    );
    if (targetProject?.status === ProjectStatus.CANCELLED) {
      throw new ConflictException(
        'Không thể cấp tạm ứng Quỹ Lab cho dự án đã bị hủy.',
      );
    }

    if (!dto?.reasonNote || dto.reasonNote.trim().length < 10) {
      throw new BadRequestException(
        'Ghi chú lý do tạm ứng (reasonNote) bắt buộc tối thiểu 10 ký tự.',
      );
    }

    const updatedMilestone = await this.saveMilestone({
      ...milestone,
      status: MilestoneEscrowStatus.ESCROW_PAID,
      isLatePayment: true,
      labAdvanceStatus: 'ADVANCED',
      labAdvanceAmount: milestone.amount,
      labAdvanceNote: dto.reasonNote.trim(),
    });

    const ledgerEntry = await this.createLedgerEntry({
      projectId: milestone.projectId,
      milestoneId: milestone.id,
      orderCode: milestone.orderCode,
      entryType: LedgerEntryType.LAB_ADVANCE,
      direction: 'CREDIT',
      amount: milestone.amount,
      beneficiaryRole: 'ESCROW_VAULT',
      description: `Tạm ứng Quỹ Lab (Hybrid Fund) do DN chậm thanh toán cột mốc "${milestone.title}": ${dto.reasonNote.trim()}`,
      createdBy: user.sub,
    });

    const project = await this.proposalRepository.findById(milestone.projectId);
    if (project) {
      const prevStatus = project.status;
      if (
        project.status === ProjectStatus.APPROVED ||
        project.status === ProjectStatus.PUBLISHED ||
        project.status === ProjectStatus.RECRUITMENT_CLOSED
      ) {
        await this.proposalRepository.saveEntity({
          ...project,
          status: ProjectStatus.IN_PROGRESS,
        });
      }
      await this.proposalRepository.appendAuditLog({
        projectId: project.id,
        actorUserId: user.sub,
        actorRole: user.role,
        action: 'HYBRID_LAB_ADVANCE_ISSUED',
        fromStatus: prevStatus,
        toStatus:
          prevStatus === ProjectStatus.APPROVED ||
          prevStatus === ProjectStatus.PUBLISHED ||
          prevStatus === ProjectStatus.RECRUITMENT_CLOSED
            ? ProjectStatus.IN_PROGRESS
            : prevStatus,
        reasonNote: `[${milestone.id}] Ghi nhận DN chậm thanh toán & Lab tạm ứng ${milestone.amount.toLocaleString('vi-VN')} VNĐ: ${dto.reasonNote.trim()}`,
      });
    }

    return { milestone: updatedMilestone, ledgerEntry };
  }

  async recoverHybridLabAdvance(
    user: JwtPayload,
    milestoneId: string,
    dto?: RecoverLabAdvanceDto,
  ): Promise<{
    milestone: ProjectMilestoneEntity;
    ledgerEntry: LedgerEntryEntity;
  }> {
    if (
      user.role !== UserRole.LAB_ADMIN &&
      user.role !== UserRole.SYSTEM_ADMIN
    ) {
      throw new ForbiddenException(
        'Chỉ LAB_ADMIN hoặc SYSTEM_ADMIN mới có thẩm quyền xác nhận thu hồi tạm ứng Quỹ Lab sau khi đối soát tiền về từ Doanh nghiệp.',
      );
    }

    const milestone = await this.findMilestoneById(milestoneId);
    if (!milestone) {
      throw new NotFoundException(`Không tìm thấy cột mốc ${milestoneId}.`);
    }

    if (milestone.status === MilestoneEscrowStatus.REFUNDED) {
      throw new ConflictException(
        'Không thể thu hồi tạm ứng trên cột mốc đã bị hoàn trả.',
      );
    }

    if (milestone.labAdvanceStatus !== 'ADVANCED') {
      throw new ConflictException({
        code: 'NO_ACTIVE_LAB_ADVANCE',
        message: 'Cột mốc này không có khoản tạm ứng Quỹ Lab đang chờ thu hồi.',
      });
    }

    const ref = dto?.transactionReference?.trim() || `RECOVER-${milestone.orderCode}`;
    const updatedMilestone = await this.saveMilestone({
      ...milestone,
      labAdvanceStatus: 'RECOVERED',
    });

    const ledgerEntry = await this.createLedgerEntry({
      projectId: milestone.projectId,
      milestoneId: milestone.id,
      orderCode: milestone.orderCode,
      entryType: LedgerEntryType.LAB_ADVANCE_RECOVERY,
      direction: 'CREDIT',
      amount: milestone.labAdvanceAmount ?? milestone.amount,
      beneficiaryRole: 'LAB_FUND',
      description:
        dto?.note?.trim() ||
        `Thu hồi tạm ứng Quỹ Lab sau khi Doanh nghiệp thanh toán bù (Ref: ${ref}).`,
      createdBy: user.sub,
    });

    const project = await this.proposalRepository.findById(milestone.projectId);
    if (project) {
      await this.proposalRepository.appendAuditLog({
        projectId: project.id,
        actorUserId: user.sub,
        actorRole: user.role,
        action: 'HYBRID_LAB_ADVANCE_RECOVERED',
        fromStatus: project.status,
        toStatus: project.status,
        reasonNote: `[${milestone.id}] Doanh nghiệp đã thanh toán bù & hoàn trả tạm ứng Quỹ Lab (Ref: ${ref}).`,
      });
    }

    return { milestone: updatedMilestone, ledgerEntry };
  }

  async refundMilestoneEscrow(
    user: JwtPayload,
    milestoneId: string,
    dto: RefundMilestoneEscrowDto,
  ): Promise<{
    milestone: ProjectMilestoneEntity;
    refundLedgerEntry: LedgerEntryEntity;
    escrowBalanceAfterRefund: number;
  }> {
    if (
      user.role !== UserRole.ENTERPRISE &&
      user.role !== UserRole.LAB_ADMIN &&
      user.role !== UserRole.SYSTEM_ADMIN
    ) {
      throw new ForbiddenException(
        'Chỉ Doanh nghiệp sở hữu dự án hoặc Lab Admin mới được thực hiện hoàn trả ký quỹ cột mốc.',
      );
    }

    const milestone = await this.findMilestoneById(milestoneId);
    if (!milestone) {
      throw new NotFoundException(`Không tìm thấy cột mốc ${milestoneId}.`);
    }

    if (
      user.role === UserRole.ENTERPRISE &&
      milestone.enterpriseUserId !== user.sub
    ) {
      throw new ForbiddenException(
        'Bạn không có quyền yêu cầu hoàn trả ký quỹ cho cột mốc của doanh nghiệp khác.',
      );
    }

    if (milestone.labAdvanceStatus === 'ADVANCED') {
      throw new ConflictException({
        code: 'LAB_ADVANCE_CANNOT_BE_REFUNDED_TO_ENTERPRISE',
        message:
          'Cột mốc này đang sử dụng nguồn tiền Tạm ứng Quỹ Lab (Hybrid Fund), không phải tiền Doanh nghiệp nạp, nên không thể hoàn trả về Doanh nghiệp.',
      });
    }

    if (
      user.role === UserRole.ENTERPRISE &&
      milestone.status === MilestoneEscrowStatus.SUBMITTED
    ) {
      throw new ForbiddenException(
        'Nhóm sinh viên đã bàn giao sản phẩm cho cột mốc này. Doanh nghiệp vui lòng mở phiếu khiếu nại hoặc yêu cầu chỉnh sửa để Lab Admin phân xử thay vì tự hoàn tiền.',
      );
    }

    if (
      milestone.status !== MilestoneEscrowStatus.ESCROW_PAID &&
      milestone.status !== MilestoneEscrowStatus.SUBMITTED
    ) {
      throw new ConflictException({
        code: 'INVALID_MILESTONE_STATE_FOR_REFUND',
        message: `Chỉ có thể hoàn trả tiền ký quỹ khi cột mốc đang ở trạng thái ESCROW_PAID hoặc SUBMITTED chưa giải ngân (hiện tại: ${milestone.status}).`,
      });
    }

    if (!dto?.refundReason || dto.refundReason.trim().length < 10) {
      throw new BadRequestException(
        'Lý do hoàn trả ký quỹ (refundReason) bắt buộc tối thiểu 10 ký tự.',
      );
    }

    const now = new Date().toISOString();
    const updatedMilestone = await this.saveMilestone({
      ...milestone,
      status: MilestoneEscrowStatus.REFUNDED,
      refundedAt: now,
      refundReason: dto.refundReason.trim(),
    });

    const refundLedgerEntry = await this.createLedgerEntry({
      projectId: milestone.projectId,
      milestoneId: milestone.id,
      orderCode: milestone.orderCode,
      entryType: LedgerEntryType.ESCROW_REFUND,
      direction: 'DEBIT',
      amount: milestone.amount,
      beneficiaryRole: 'ENTERPRISE_REFUND',
      description: `Hoàn trả 100% tiền ký quỹ cột mốc "${milestone.title}" cho Doanh nghiệp: ${dto.refundReason.trim()}`,
      createdBy: user.sub,
    });

    const project = await this.proposalRepository.findById(milestone.projectId);
    if (project) {
      await this.proposalRepository.appendAuditLog({
        projectId: project.id,
        actorUserId: user.sub,
        actorRole: user.role,
        action: 'REFUND_MILESTONE_ESCROW',
        fromStatus: project.status,
        toStatus: project.status,
        reasonNote: `[${milestone.id}] Hoàn trả ký quỹ ${milestone.amount} VND: ${dto.refundReason.trim()}`,
      });
    }

    const ledgerView = await this.getProjectFinanceLedger(
      user,
      milestone.projectId,
    );

    return {
      milestone: updatedMilestone,
      refundLedgerEntry,
      escrowBalanceAfterRefund: ledgerView.escrowSummary.escrowBalance,
    };
  }

  async getGlobalReconciliationSummary(
    user: JwtPayload,
  ): Promise<GlobalReconciliationSummaryDto> {
    if (
      user.role !== UserRole.LAB_ADMIN &&
      user.role !== UserRole.SYSTEM_ADMIN
    ) {
      throw new ForbiddenException(
        'Chỉ LAB_ADMIN hoặc SYSTEM_ADMIN mới có quyền truy cập Báo cáo Đối soát Sổ cái Toàn hệ thống.',
      );
    }

    const allMilestones = this.milestoneRepo
      ? (await this.milestoneRepo.find()).map((r) => this.toMilestoneEntity(r))
      : Array.from(this.milestones.values());
    const allLedger = this.ledgerRepo
      ? (await this.ledgerRepo.find()).map((r) => this.toLedgerEntity(r))
      : this.ledgerEntries;
    const allDisbursements = this.disbursementRepo
      ? (await this.disbursementRepo.find()).map((r) =>
          this.toDisbursementEntity(r),
        )
      : this.disbursements;

    const totalEscrowDeposited = allLedger
      .filter(
        (e) =>
          e.entryType === LedgerEntryType.ESCROW_DEPOSIT ||
          e.entryType === LedgerEntryType.LAB_ADVANCE,
      )
      .reduce((sum, e) => sum + e.amount, 0);

    const totalLabAdvanced = allLedger
      .filter((e) => e.entryType === LedgerEntryType.LAB_ADVANCE)
      .reduce((sum, e) => sum + e.amount, 0);

    const totalLabAdvanceRecovered = allLedger
      .filter((e) => e.entryType === LedgerEntryType.LAB_ADVANCE_RECOVERY)
      .reduce((sum, e) => sum + e.amount, 0);

    const totalTeam70 = allLedger
      .filter((e) => e.entryType === LedgerEntryType.SPLIT_TEAM_70)
      .reduce((sum, e) => sum + e.amount, 0);

    const totalMentor20 = allLedger
      .filter((e) => e.entryType === LedgerEntryType.SPLIT_MENTOR_20)
      .reduce((sum, e) => sum + e.amount, 0);

    const totalLab10 = allLedger
      .filter((e) => e.entryType === LedgerEntryType.SPLIT_LAB_10)
      .reduce((sum, e) => sum + e.amount, 0);

    const totalRemainderAbsorbedByLab = allDisbursements
      .filter((d) => d.recipientRole === 'LAB_FUND')
      .reduce((sum, d) => sum + d.remainderAbsorbed, 0);

    const totalRefundedToEnterprise = allLedger
      .filter((e) => e.entryType === LedgerEntryType.ESCROW_REFUND)
      .reduce((sum, e) => sum + e.amount, 0);

    const totalDisbursed702010 = totalTeam70 + totalMentor20 + totalLab10;
    const totalEscrowHeldBalance =
      totalEscrowDeposited - totalDisbursed702010 - totalRefundedToEnterprise;

    return {
      totalMilestones: allMilestones.length,
      milestonesByStatus: {
        planned: allMilestones.filter(
          (m) => m.status === MilestoneEscrowStatus.PLANNED,
        ).length,
        escrowPaid: allMilestones.filter(
          (m) => m.status === MilestoneEscrowStatus.ESCROW_PAID,
        ).length,
        submitted: allMilestones.filter(
          (m) => m.status === MilestoneEscrowStatus.SUBMITTED,
        ).length,
        disbursed: allMilestones.filter(
          (m) => m.status === MilestoneEscrowStatus.DISBURSED,
        ).length,
        refunded: allMilestones.filter(
          (m) => m.status === MilestoneEscrowStatus.REFUNDED,
        ).length,
      },
      ledgerTotals: {
        totalEscrowDeposited,
        totalDisbursed702010,
        totalTeam70,
        totalMentor20,
        totalLab10,
        totalRemainderAbsorbedByLab,
        totalRefundedToEnterprise,
        totalEscrowHeldBalance,
        currency: 'VND',
      },
      hybridFundTotals: {
        totalLabAdvanced,
        totalLabAdvanceRecovered,
        outstandingLabAdvance: Math.max(
          0,
          totalLabAdvanced - totalLabAdvanceRecovered,
        ),
        currency: 'VND',
      },
      invariantHold:
        totalEscrowHeldBalance >= 0 &&
        totalEscrowDeposited ===
          totalDisbursed702010 +
            totalRefundedToEnterprise +
            totalEscrowHeldBalance,
    };
  }

  private async findMilestoneById(
    id: string,
  ): Promise<ProjectMilestoneEntity | null> {
    if (!this.milestoneRepo) return this.milestones.get(id) ?? null;
    const row = await this.milestoneRepo.findOne({ where: { id } });
    return row ? this.toMilestoneEntity(row) : null;
  }

  private async findMilestonesByProject(
    projectId: string,
  ): Promise<ProjectMilestoneEntity[]> {
    if (!this.milestoneRepo) {
      return Array.from(this.milestones.values()).filter(
        (item) => item.projectId === projectId,
      );
    }
    const rows = await this.milestoneRepo.find({
      where: { projectId },
      order: { createdAt: 'ASC' },
    });
    return rows.map((row) => this.toMilestoneEntity(row));
  }

  private async findLedgerByProject(
    projectId: string,
  ): Promise<LedgerEntryEntity[]> {
    if (!this.ledgerRepo) {
      return this.ledgerEntries.filter((item) => item.projectId === projectId);
    }
    const rows = await this.ledgerRepo.find({
      where: { projectId },
      order: { createdAt: 'ASC' },
    });
    return rows.map((row) => this.toLedgerEntity(row));
  }

  private async findDisbursementsByProject(
    projectId: string,
  ): Promise<DisbursementAllocationEntity[]> {
    if (!this.disbursementRepo) {
      return this.disbursements.filter((item) => item.projectId === projectId);
    }
    const rows = await this.disbursementRepo.find({
      where: { projectId },
      order: { disbursedAt: 'ASC' },
    });
    return rows.map((row) => this.toDisbursementEntity(row));
  }

  private async saveMilestone(
    entity: ProjectMilestoneEntity,
  ): Promise<ProjectMilestoneEntity> {
    if (!this.milestoneRepo) {
      const updated = { ...entity, updatedAt: new Date().toISOString() };
      this.milestones.set(updated.id, updated);
      return updated;
    }
    await this.milestoneRepo.save(
      this.milestoneRepo.create({
        id: entity.id,
        projectId: entity.projectId,
        enterpriseUserId: entity.enterpriseUserId,
        title: entity.title,
        description: entity.description,
        amount: entity.amount,
        currency: entity.currency,
        orderCode: entity.orderCode,
        status: entity.status,
        deliverableUrl: entity.deliverableUrl,
        deliverableNote: entity.deliverableNote,
        submittedBy: entity.submittedBy,
        submittedAt: entity.submittedAt ? new Date(entity.submittedAt) : null,
        acceptedBy: entity.acceptedBy,
        acceptedAt: entity.acceptedAt ? new Date(entity.acceptedAt) : null,
        revisionCount: entity.revisionCount ?? 0,
        lastRevisionNote: entity.lastRevisionNote ?? null,
        refundedAt: entity.refundedAt ? new Date(entity.refundedAt) : null,
        refundReason: entity.refundReason ?? null,
        isLatePayment: Boolean(entity.isLatePayment),
        labAdvanceStatus: entity.labAdvanceStatus ?? 'NONE',
        labAdvanceAmount: entity.labAdvanceAmount ?? 0,
        labAdvanceNote: entity.labAdvanceNote ?? null,
      }),
    );
    const reloaded = await this.milestoneRepo.findOneByOrFail({ id: entity.id });
    return this.toMilestoneEntity(reloaded);
  }

  private async createLedgerEntry(params: {
    projectId: string;
    milestoneId: string;
    orderCode: number;
    entryType: LedgerEntryType;
    direction: 'CREDIT' | 'DEBIT';
    amount: number;
    beneficiaryRole: LedgerEntryEntity['beneficiaryRole'];
    description: string;
    createdBy: string;
  }): Promise<LedgerEntryEntity> {
    if (!this.ledgerRepo) {
      const entry: LedgerEntryEntity = {
        id: `led-${String(this.ledgerEntries.length + 1).padStart(5, '0')}`,
        projectId: params.projectId,
        milestoneId: params.milestoneId,
        orderCode: params.orderCode,
        entryType: params.entryType,
        direction: params.direction,
        amount: params.amount,
        currency: 'VND',
        beneficiaryRole: params.beneficiaryRole,
        description: params.description,
        createdBy: params.createdBy,
        createdAt: new Date().toISOString(),
      };
      this.ledgerEntries.push(entry);
      return entry;
    }

    const saved = await this.ledgerRepo.save(
      this.ledgerRepo.create({
        id: randomUUID(),
        projectId: params.projectId,
        milestoneId: params.milestoneId,
        orderCode: params.orderCode,
        entryType: params.entryType,
        direction: params.direction,
        amount: params.amount,
        currency: 'VND',
        beneficiaryRole: params.beneficiaryRole,
        description: params.description,
        createdBy: params.createdBy,
      }),
    );
    return this.toLedgerEntity(saved);
  }

  private async createDisbursement(params: {
    projectId: string;
    milestoneId: string;
    recipientRole: 'TEAM_LEADER' | 'MENTOR' | 'LAB_FUND';
    percentage: 70 | 20 | 10;
    amount: number;
    remainderAbsorbed: number;
  }): Promise<DisbursementAllocationEntity> {
    if (!this.disbursementRepo) {
      const item: DisbursementAllocationEntity = {
        id: `disb-${String(this.disbursements.length + 1).padStart(5, '0')}`,
        projectId: params.projectId,
        milestoneId: params.milestoneId,
        recipientRole: params.recipientRole,
        percentage: params.percentage,
        amount: params.amount,
        remainderAbsorbed: params.remainderAbsorbed,
        currency: 'VND',
        status: 'COMPLETED',
        disbursedAt: new Date().toISOString(),
      };
      this.disbursements.push(item);
      return item;
    }

    const saved = await this.disbursementRepo.save(
      this.disbursementRepo.create({
        id: randomUUID(),
        projectId: params.projectId,
        milestoneId: params.milestoneId,
        recipientRole: params.recipientRole,
        percentage: params.percentage,
        amount: params.amount,
        remainderAbsorbed: params.remainderAbsorbed,
        currency: 'VND',
        status: 'COMPLETED',
      }),
    );
    return this.toDisbursementEntity(saved);
  }

  private async nextMilestoneOrderCode(): Promise<number> {
    if (!this.milestoneRepo) {
      return this.orderSequence++;
    }
    const raw = await this.milestoneRepo
      .createQueryBuilder('m')
      .select('MAX(m.orderCode)', 'max')
      .getRawOne<{ max: string | number | null }>();
    const currentMax = raw?.max ? Number(raw.max) : 0;
    return Math.max(900001, currentMax + 1);
  }

  private toMilestoneEntity(
    row: ProjectMilestoneOrmEntity,
  ): ProjectMilestoneEntity {
    return {
      id: row.id,
      projectId: row.projectId,
      enterpriseUserId: row.enterpriseUserId,
      title: row.title,
      description: row.description,
      amount: Number(row.amount),
      currency: row.currency,
      orderCode: Number(row.orderCode),
      status: row.status,
      deliverableUrl: row.deliverableUrl,
      deliverableNote: row.deliverableNote,
      submittedBy: row.submittedBy,
      submittedAt: row.submittedAt?.toISOString() ?? null,
      acceptedBy: row.acceptedBy,
      acceptedAt: row.acceptedAt?.toISOString() ?? null,
      revisionCount: row.revisionCount,
      lastRevisionNote: row.lastRevisionNote,
      refundedAt: row.refundedAt?.toISOString() ?? null,
      refundReason: row.refundReason,
      isLatePayment: Boolean(row.isLatePayment),
      labAdvanceStatus: row.labAdvanceStatus ?? 'NONE',
      labAdvanceAmount: Number(row.labAdvanceAmount ?? 0),
      labAdvanceNote: row.labAdvanceNote ?? null,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }

  private toLedgerEntity(row: LedgerEntryOrmEntity): LedgerEntryEntity {
    return {
      id: row.id,
      projectId: row.projectId,
      milestoneId: row.milestoneId,
      orderCode: Number(row.orderCode),
      entryType: row.entryType,
      direction: row.direction,
      amount: Number(row.amount),
      currency: row.currency,
      beneficiaryRole: row.beneficiaryRole,
      description: row.description,
      createdBy: row.createdBy,
      createdAt: row.createdAt.toISOString(),
    };
  }

  private toDisbursementEntity(
    row: DisbursementAllocationOrmEntity,
  ): DisbursementAllocationEntity {
    return {
      id: row.id,
      projectId: row.projectId,
      milestoneId: row.milestoneId,
      recipientRole: row.recipientRole,
      percentage: row.percentage,
      amount: Number(row.amount),
      remainderAbsorbed: Number(row.remainderAbsorbed),
      currency: row.currency,
      status: row.status,
      disbursedAt: row.disbursedAt.toISOString(),
    };
  }
}
