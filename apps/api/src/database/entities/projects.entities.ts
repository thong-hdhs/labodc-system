import {
  ProjectStatus,
  ProposalRejectionReasonCode,
  UserRole,
} from '@labodc/shared-types';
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
import {
  ChangeRequestStatus,
  ChangeRequestType,
} from '../../projects/project-proposal.types';
import { bigintNumberTransformer } from '../typeorm-transformers';
import { UserOrmEntity } from './auth.entities';
import { EnterpriseProfileOrmEntity } from './enterprise.entities';

@Entity('projects')
export class ProjectProposalOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 64, unique: true })
  code!: string;

  @Column({ name: 'enterprise_id', type: 'uuid', nullable: true })
  enterpriseId!: string | null;

  @ManyToOne(() => EnterpriseProfileOrmEntity, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'enterprise_id' })
  enterprise?: EnterpriseProfileOrmEntity | null;

  @Column({ name: 'company_name', type: 'varchar', length: 255 })
  companyName!: string;

  @Index()
  @Column({ name: 'owner_user_id', type: 'uuid' })
  ownerUserId!: string;

  @ManyToOne(() => UserOrmEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'owner_user_id' })
  ownerUser?: UserOrmEntity;

  @Column({ type: 'varchar', length: 255 })
  title!: string;

  @Column({ type: 'text', default: '' })
  summary!: string;

  @Column({ type: 'text', default: '' })
  description!: string;

  @Column({ type: 'text', default: '' })
  deliverables!: string;

  @Column({ name: 'required_skills', type: 'jsonb', default: () => "'[]'" })
  requiredSkills!: string[];

  @Column({ name: 'min_team_size', type: 'int', default: 3 })
  minTeamSize!: number;

  @Column({ name: 'max_team_size', type: 'int', default: 5 })
  maxTeamSize!: number;

  @Column({ name: 'duration_weeks', type: 'int', default: 8 })
  durationWeeks!: number;

  @Column({
    name: 'budget_amount',
    type: 'bigint',
    default: 0,
    transformer: bigintNumberTransformer,
  })
  budgetAmount!: number;

  @Column({ name: 'requires_interview', type: 'boolean', default: false })
  requiresInterview!: boolean;

  @Column({ type: 'varchar', length: 10, default: 'VND' })
  currency!: 'VND';

  @Column({ name: 'attachment_url', type: 'varchar', length: 500, nullable: true })
  attachmentUrl!: string | null;

  @Index()
  @Column({ type: 'varchar', length: 32, default: ProjectStatus.DRAFT })
  status!: ProjectStatus;

  @Column({ name: 'reason_code', type: 'varchar', length: 64, nullable: true })
  reasonCode!: ProposalRejectionReasonCode | null;

  @Column({ name: 'review_note', type: 'text', nullable: true })
  reviewNote!: string | null;

  @Column({ name: 'registration_open_at', type: 'timestamptz', nullable: true })
  registrationOpenAt!: Date | null;

  @Column({ name: 'registration_close_at', type: 'timestamptz', nullable: true })
  registrationCloseAt!: Date | null;

  @Column({ name: 'submitted_at', type: 'timestamptz', nullable: true })
  submittedAt!: Date | null;

  @Column({ name: 'approved_by', type: 'uuid', nullable: true })
  approvedBy!: string | null;

  @Column({ name: 'approved_at', type: 'timestamptz', nullable: true })
  approvedAt!: Date | null;

  @Column({ name: 'published_at', type: 'timestamptz', nullable: true })
  publishedAt!: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}

@Entity('project_audit_logs')
export class ProjectAuditLogOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ name: 'project_id', type: 'uuid' })
  projectId!: string;

  @Column({ name: 'actor_user_id', type: 'uuid' })
  actorUserId!: string;

  @Column({ name: 'actor_role', type: 'varchar', length: 32 })
  actorRole!: UserRole;

  @Column({ type: 'varchar', length: 100 })
  action!: string;

  @Column({ name: 'from_status', type: 'varchar', length: 32, nullable: true })
  fromStatus!: ProjectStatus | null;

  @Column({ name: 'to_status', type: 'varchar', length: 32 })
  toStatus!: ProjectStatus;

  @Column({ name: 'reason_code', type: 'varchar', length: 64, nullable: true })
  reasonCode!: ProposalRejectionReasonCode | null;

  @Column({ name: 'reason_note', type: 'text', nullable: true })
  reasonNote!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}

@Entity('project_change_requests')
export class ProjectChangeRequestOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 64, unique: true })
  code!: string;

  @Index()
  @Column({ name: 'project_id', type: 'uuid' })
  projectId!: string;

  @Column({ name: 'project_code', type: 'varchar', length: 64 })
  projectCode!: string;

  @Column({ name: 'project_title', type: 'varchar', length: 255 })
  projectTitle!: string;

  @Column({ name: 'company_name', type: 'varchar', length: 255 })
  companyName!: string;

  @Column({ name: 'enterprise_user_id', type: 'uuid' })
  enterpriseUserId!: string;

  @Column({ name: 'request_type', type: 'varchar', length: 32 })
  requestType!: ChangeRequestType;

  @Column({ type: 'varchar', length: 32 })
  status!: ChangeRequestStatus;

  @Column({ type: 'text' })
  reason!: string;

  @Column({ name: 'impact_summary', type: 'text' })
  impactSummary!: string;

  @Column({ name: 'proposed_deliverables', type: 'text', nullable: true })
  proposedDeliverables!: string | null;

  @Column({
    name: 'proposed_budget_amount',
    type: 'bigint',
    nullable: true,
    transformer: bigintNumberTransformer,
  })
  proposedBudgetAmount!: number | null;

  @Column({ name: 'proposed_duration_weeks', type: 'int', nullable: true })
  proposedDurationWeeks!: number | null;

  @Column({ name: 'proposed_max_team_size', type: 'int', nullable: true })
  proposedMaxTeamSize!: number | null;

  @Column({ name: 'financial_settlement_note', type: 'text', nullable: true })
  financialSettlementNote!: string | null;

  @Column({ name: 'reviewed_by', type: 'uuid', nullable: true })
  reviewedBy!: string | null;

  @Column({ name: 'review_note', type: 'text', nullable: true })
  reviewNote!: string | null;

  @Column({ name: 'reviewed_at', type: 'timestamptz', nullable: true })
  reviewedAt!: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
