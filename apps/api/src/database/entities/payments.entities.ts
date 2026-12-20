import { ProjectStatus, UserRole } from '@labodc/shared-types';
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ProjectProposalOrmEntity } from './projects.entities';
import {
  LedgerEntryType,
  MilestoneEscrowStatus,
} from '../../payments/finance-escrow.types';
import { FinancialDisputeStatus } from '../../payments/financial-closure.types';
import {
  PaymentOrderStatus,
  PayosWebhookBodyDto,
} from '../../payments/payos-spike.types';
import {
  ProgressReportReviewStatus,
  ProjectHealthStatus,
} from '../../payments/project-settlement.types';
import { bigintNumberTransformer } from '../typeorm-transformers';

@Entity('payment_orders')
export class PayosPaymentOrderOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index({ unique: true })
  @Column({
    name: 'order_code',
    type: 'bigint',
    unique: true,
    transformer: bigintNumberTransformer,
  })
  orderCode!: number;

  @Index()
  @Column({ name: 'project_id', type: 'uuid' })
  projectId!: string;

  @ManyToOne(() => ProjectProposalOrmEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'project_id' })
  project?: ProjectProposalOrmEntity;

  @Index()
  @Column({ name: 'milestone_id', type: 'uuid', nullable: true })
  milestoneId!: string | null;

  @ManyToOne(() => ProjectMilestoneOrmEntity, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'milestone_id' })
  milestone?: unknown;

  @Column({ name: 'enterprise_user_id', type: 'uuid' })
  enterpriseUserId!: string;

  @Column({ name: 'milestone_name', type: 'varchar', length: 150 })
  milestoneName!: string;

  @Column({ type: 'bigint', transformer: bigintNumberTransformer })
  amount!: number;

  @Column({ type: 'varchar', length: 10, default: 'VND' })
  currency!: 'VND';

  @Column({ name: 'payment_mode', type: 'varchar', length: 20, default: 'SANDBOX' })
  paymentMode!: 'SANDBOX' | 'PRODUCTION';

  @Column({ type: 'varchar', length: 24, default: PaymentOrderStatus.PENDING_PAYMENT })
  status!: PaymentOrderStatus;

  @Column({ type: 'varchar', length: 255 })
  description!: string;

  @Column({ name: 'return_url', type: 'text' })
  returnUrl!: string;

  @Column({ name: 'cancel_url', type: 'text' })
  cancelUrl!: string;

  @Column({ name: 'checkout_url', type: 'text' })
  checkoutUrl!: string;

  @Column({ name: 'qr_code', type: 'text' })
  qrCode!: string;

  @Column({ type: 'varchar', length: 255 })
  signature!: string;

  @Column({ name: 'paid_at', type: 'timestamptz', nullable: true })
  paidAt!: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}

@Entity('payment_webhook_events')
export class PayosWebhookEventOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 30, default: 'PAYOS' })
  provider!: 'PAYOS';

  @Index({ unique: true })
  @Column({ name: 'idempotency_key', type: 'varchar', length: 180, unique: true })
  idempotencyKey!: string;

  @Column({
    name: 'order_code',
    type: 'bigint',
    transformer: bigintNumberTransformer,
  })
  orderCode!: number;

  @Column({ name: 'raw_payload', type: 'jsonb' })
  rawPayload!: PayosWebhookBodyDto;

  @Column({ type: 'varchar', length: 255 })
  signature!: string;

  @CreateDateColumn({ name: 'processed_at', type: 'timestamptz' })
  processedAt!: Date;
}

@Entity('project_milestones')
export class ProjectMilestoneOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ name: 'project_id', type: 'uuid' })
  projectId!: string;

  @ManyToOne(() => ProjectProposalOrmEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'project_id' })
  project?: ProjectProposalOrmEntity;

  @Column({ name: 'enterprise_user_id', type: 'uuid' })
  enterpriseUserId!: string;

  @Column({ type: 'varchar', length: 255 })
  title!: string;

  @Column({ type: 'text', default: '' })
  description!: string;

  @Column({ type: 'bigint', transformer: bigintNumberTransformer })
  amount!: number;

  @Column({ type: 'varchar', length: 10, default: 'VND' })
  currency!: 'VND';

  @Index({ unique: true })
  @Column({
    name: 'order_code',
    type: 'bigint',
    unique: true,
    transformer: bigintNumberTransformer,
  })
  orderCode!: number;

  @Column({ type: 'varchar', length: 24, default: MilestoneEscrowStatus.PLANNED })
  status!: MilestoneEscrowStatus;

  @Column({ name: 'deliverable_url', type: 'text', nullable: true })
  deliverableUrl!: string | null;

  @Column({ name: 'deliverable_note', type: 'text', nullable: true })
  deliverableNote!: string | null;

  @Column({ name: 'submitted_by', type: 'uuid', nullable: true })
  submittedBy!: string | null;

  @Column({ name: 'submitted_at', type: 'timestamptz', nullable: true })
  submittedAt!: Date | null;

  @Column({ name: 'accepted_by', type: 'uuid', nullable: true })
  acceptedBy!: string | null;

  @Column({ name: 'accepted_at', type: 'timestamptz', nullable: true })
  acceptedAt!: Date | null;

  @Column({ name: 'revision_count', type: 'int', default: 0 })
  revisionCount!: number;

  @Column({ name: 'last_revision_note', type: 'text', nullable: true })
  lastRevisionNote!: string | null;

  @Column({ name: 'refunded_at', type: 'timestamptz', nullable: true })
  refundedAt!: Date | null;

  @Column({ name: 'refund_reason', type: 'text', nullable: true })
  refundReason!: string | null;

  @Column({ name: 'is_late_payment', type: 'boolean', default: false })
  isLatePayment!: boolean;

  @Column({ name: 'lab_advance_status', type: 'varchar', length: 24, default: 'NONE' })
  labAdvanceStatus!: 'NONE' | 'ADVANCED' | 'RECOVERED';

  @Column({
    name: 'lab_advance_amount',
    type: 'bigint',
    default: 0,
    transformer: bigintNumberTransformer,
  })
  labAdvanceAmount!: number;

  @Column({ name: 'lab_advance_note', type: 'text', nullable: true })
  labAdvanceNote!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}

@Entity('ledger_entries')
export class LedgerEntryOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ name: 'project_id', type: 'uuid' })
  projectId!: string;

  @Index()
  @Column({ name: 'milestone_id', type: 'uuid' })
  milestoneId!: string;

  @ManyToOne(() => ProjectMilestoneOrmEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'milestone_id' })
  milestone?: ProjectMilestoneOrmEntity;

  @Column({
    name: 'order_code',
    type: 'bigint',
    transformer: bigintNumberTransformer,
  })
  orderCode!: number;

  @Column({ name: 'entry_type', type: 'varchar', length: 32 })
  entryType!: LedgerEntryType;

  @Column({ type: 'varchar', length: 16 })
  direction!: 'CREDIT' | 'DEBIT';

  @Column({ type: 'bigint', transformer: bigintNumberTransformer })
  amount!: number;

  @Column({ type: 'varchar', length: 10, default: 'VND' })
  currency!: 'VND';

  @Column({ name: 'beneficiary_role', type: 'varchar', length: 32 })
  beneficiaryRole!:
    | 'ESCROW_VAULT'
    | 'TEAM_LEADER'
    | 'MENTOR'
    | 'LAB_FUND'
    | 'ENTERPRISE_REFUND';

  @Column({ type: 'text' })
  description!: string;

  @Column({ name: 'created_by', type: 'uuid' })
  createdBy!: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}

@Entity('disbursement_allocations')
export class DisbursementAllocationOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ name: 'project_id', type: 'uuid' })
  projectId!: string;

  @Index()
  @Column({ name: 'milestone_id', type: 'uuid' })
  milestoneId!: string;

  @Column({ name: 'recipient_role', type: 'varchar', length: 24 })
  recipientRole!: 'TEAM_LEADER' | 'MENTOR' | 'LAB_FUND';

  @Column({ type: 'int' })
  percentage!: 70 | 20 | 10;

  @Column({ type: 'bigint', transformer: bigintNumberTransformer })
  amount!: number;

  @Column({
    name: 'remainder_absorbed',
    type: 'bigint',
    default: 0,
    transformer: bigintNumberTransformer,
  })
  remainderAbsorbed!: number;

  @Column({ type: 'varchar', length: 10, default: 'VND' })
  currency!: 'VND';

  @Column({ type: 'varchar', length: 24, default: 'COMPLETED' })
  status!: 'COMPLETED';

  @CreateDateColumn({ name: 'disbursed_at', type: 'timestamptz' })
  disbursedAt!: Date;
}

@Entity('project_settlement_reports')
export class ProjectSettlementReportOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ name: 'project_id', type: 'uuid' })
  projectId!: string;

  @Column({ name: 'milestone_id', type: 'uuid', nullable: true })
  milestoneId!: string | null;

  @Column({ name: 'reporting_week', type: 'int' })
  reportingWeek!: number;

  @Column({ name: 'completion_percentage', type: 'int' })
  completionPercentage!: number;

  @Column({ name: 'health_status', type: 'varchar', length: 24 })
  healthStatus!: ProjectHealthStatus;

  @Column({ type: 'text' })
  summary!: string;

  @Column({ type: 'text', nullable: true })
  blockers!: string | null;

  @Column({ name: 'evidence_url', type: 'text', nullable: true })
  evidenceUrl!: string | null;

  @Column({ name: 'submitted_by', type: 'uuid' })
  submittedBy!: string;

  @Column({ name: 'submitted_role', type: 'varchar', length: 32 })
  submittedRole!: UserRole;

  @Column({ name: 'review_status', type: 'varchar', length: 32 })
  reviewStatus!: ProgressReportReviewStatus;

  @Column({ name: 'reviewed_by', type: 'uuid', nullable: true })
  reviewedBy!: string | null;

  @Column({ name: 'review_note', type: 'text', nullable: true })
  reviewNote!: string | null;

  @Column({ name: 'reviewed_at', type: 'timestamptz', nullable: true })
  reviewedAt!: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}

@Entity('team_member_payout_allocations')
export class TeamMemberPayoutAllocationOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ name: 'project_id', type: 'uuid' })
  projectId!: string;

  @Index()
  @Column({ name: 'milestone_id', type: 'uuid' })
  milestoneId!: string;

  @Column({ name: 'member_user_id', type: 'uuid' })
  memberUserId!: string;

  @Column({ name: 'member_name', type: 'varchar', length: 160 })
  memberName!: string;

  @Column({ name: 'member_role', type: 'varchar', length: 24 })
  memberRole!: 'TALENT_LEADER' | 'TALENT';

  @Column({ name: 'contribution_percentage', type: 'int' })
  contributionPercentage!: number;

  @Column({
    name: 'allocated_amount',
    type: 'bigint',
    transformer: bigintNumberTransformer,
  })
  allocatedAmount!: number;

  @Column({
    name: 'remainder_absorbed',
    type: 'bigint',
    default: 0,
    transformer: bigintNumberTransformer,
  })
  remainderAbsorbed!: number;

  @Column({ type: 'varchar', length: 10, default: 'VND' })
  currency!: 'VND';

  @Column({ name: 'created_by', type: 'uuid' })
  createdBy!: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}

@Entity('disbursement_payout_orders')
export class DisbursementPayoutOrderOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ name: 'project_id', type: 'uuid' })
  projectId!: string;

  @Index()
  @Column({ name: 'milestone_id', type: 'uuid' })
  milestoneId!: string;

  @Column({ name: 'recipient_role', type: 'varchar', length: 24 })
  recipientRole!: 'TEAM_LEADER' | 'MENTOR' | 'LAB_FUND';

  @Column({ type: 'bigint', transformer: bigintNumberTransformer })
  amount!: number;

  @Column({ type: 'varchar', length: 10, default: 'VND' })
  currency!: 'VND';

  @Column({ type: 'varchar', length: 24, default: 'PAID_OUT' })
  status!: 'PAID_OUT';

  @Column({ name: 'bank_transfer_ref', type: 'varchar', length: 120 })
  bankTransferRef!: string;

  @Column({ type: 'text', default: '' })
  note!: string;

  @Column({ name: 'executed_by', type: 'uuid' })
  executedBy!: string;

  @CreateDateColumn({ name: 'executed_at', type: 'timestamptz' })
  executedAt!: Date;
}

@Entity('financial_dispute_tickets')
export class FinancialDisputeTicketOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 64, unique: true })
  code!: string;

  @Index()
  @Column({ name: 'project_id', type: 'uuid' })
  projectId!: string;

  @Index()
  @Column({ name: 'milestone_id', type: 'uuid' })
  milestoneId!: string;

  @Column({ name: 'raised_by_user_id', type: 'uuid' })
  raisedByUserId!: string;

  @Column({ name: 'raised_by_role', type: 'varchar', length: 32 })
  raisedByRole!: UserRole;

  @Column({ type: 'text' })
  reason!: string;

  @Column({ name: 'evidence_url', type: 'text', nullable: true })
  evidenceUrl!: string | null;

  @Column({ type: 'varchar', length: 40, default: FinancialDisputeStatus.OPEN })
  status!: FinancialDisputeStatus;

  @Column({ name: 'resolution_note', type: 'text', nullable: true })
  resolutionNote!: string | null;

  @Column({ name: 'resolved_by', type: 'uuid', nullable: true })
  resolvedBy!: string | null;

  @Column({ name: 'resolved_at', type: 'timestamptz', nullable: true })
  resolvedAt!: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}

@Entity('project_closure_dossiers')
export class ProjectClosureDossierOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index({ unique: true })
  @Column({ name: 'dossier_code', type: 'varchar', length: 64, unique: true })
  dossierCode!: string;

  @Index({ unique: true })
  @Column({ name: 'project_id', type: 'uuid', unique: true })
  projectId!: string;

  @ManyToOne(() => ProjectProposalOrmEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'project_id' })
  project?: ProjectProposalOrmEntity;

  @Column({ name: 'project_code', type: 'varchar', length: 64 })
  projectCode!: string;

  @Column({ name: 'project_title', type: 'varchar', length: 255 })
  projectTitle!: string;

  @Column({ name: 'project_status', type: 'varchar', length: 32 })
  projectStatus!: ProjectStatus;

  @Column({ name: 'enterprise_user_id', type: 'uuid' })
  enterpriseUserId!: string;

  @Column({ name: 'company_name', type: 'varchar', length: 255 })
  companyName!: string;

  @Column({ name: 'satisfaction_score', type: 'int' })
  satisfactionScore!: number;

  @Column({ name: 'would_sponsor_again', type: 'boolean' })
  wouldSponsorAgain!: boolean;

  @Column({ name: 'feedback_summary', type: 'text' })
  feedbackSummary!: string;

  @Column({ name: 'final_deliverable_archive_url', type: 'text', nullable: true })
  finalDeliverableArchiveUrl!: string | null;

  @Column({
    name: 'total_escrow_deposited_vnd',
    type: 'bigint',
    transformer: bigintNumberTransformer,
  })
  totalEscrowDepositedVnd!: number;

  @Column({
    name: 'total_disbursed_702010_vnd',
    type: 'bigint',
    transformer: bigintNumberTransformer,
  })
  totalDisbursed702010Vnd!: number;

  @Column({
    name: 'total_refunded_vnd',
    type: 'bigint',
    transformer: bigintNumberTransformer,
  })
  totalRefundedVnd!: number;

  @Column({ name: 'signed_off_by', type: 'uuid' })
  signedOffBy!: string;

  @Column({ name: 'signed_off_role', type: 'varchar', length: 32 })
  signedOffRole!: UserRole;

  @CreateDateColumn({ name: 'signed_off_at', type: 'timestamptz' })
  signedOffAt!: Date;
}
