import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import {
  AllocationProposalStatus,
  EvaluationCriterion,
  EvaluationEvent,
  EvaluationStatus,
  ReportPeriodType,
  ReportRevision,
  ReportStateEvent,
  ReportStatus,
  TeamAllocation,
  TeamAllocationProposalEvent,
} from '../../reports/report.types';

@Entity('progress_reports')
export class ProgressReportOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ name: 'project_id', type: 'uuid' })
  projectId!: string;

  @Column({ name: 'team_id', type: 'uuid', nullable: true })
  teamId!: string | null;

  @Column({ name: 'author_user_id', type: 'uuid' })
  authorUserId!: string;

  @Column({ name: 'author_role', type: 'varchar', length: 24 })
  authorRole!: 'MENTOR' | 'TALENT_LEADER';

  @Column({ name: 'period_type', type: 'varchar', length: 16 })
  periodType!: ReportPeriodType;

  @Column({ name: 'period_start', type: 'varchar', length: 32 })
  periodStart!: string;

  @Column({ name: 'period_end', type: 'varchar', length: 32 })
  periodEnd!: string;

  @Column({ type: 'text' })
  summary!: string;

  @Column({ type: 'text' })
  progress!: string;

  @Column({ type: 'text', default: '' })
  blockers!: string;

  @Column({ name: 'next_steps', type: 'text' })
  nextSteps!: string;

  @Column({ type: 'varchar', length: 24, default: 'DRAFT' })
  status!: ReportStatus;

  @Column({ type: 'int', default: 1 })
  version!: number;

  @Column({ name: 'reviewer_user_id', type: 'uuid', nullable: true })
  reviewerUserId!: string | null;

  @Column({ name: 'review_note', type: 'text', nullable: true })
  reviewNote!: string | null;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  revisions!: ReportRevision[];

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}

@Entity('report_state_events')
export class ReportStateEventOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ name: 'report_id', type: 'uuid' })
  reportId!: string;

  @Column({ name: 'actor_user_id', type: 'uuid' })
  actorUserId!: string;

  @Column({ type: 'varchar', length: 32 })
  action!: ReportStateEvent['action'];

  @Column({ name: 'from_status', type: 'varchar', length: 24, nullable: true })
  fromStatus!: ReportStatus | null;

  @Column({ name: 'to_status', type: 'varchar', length: 24 })
  toStatus!: ReportStatus;

  @Column({ type: 'text', nullable: true })
  note!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}

@Entity('talent_evaluations')
export class TalentEvaluationOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ name: 'project_id', type: 'uuid' })
  projectId!: string;

  @Column({ name: 'team_id', type: 'uuid' })
  teamId!: string;

  @Index()
  @Column({ name: 'subject_user_id', type: 'uuid' })
  subjectUserId!: string;

  @Column({ name: 'mentor_user_id', type: 'uuid' })
  mentorUserId!: string;

  @Column({ name: 'period_start', type: 'varchar', length: 32 })
  periodStart!: string;

  @Column({ name: 'period_end', type: 'varchar', length: 32 })
  periodEnd!: string;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  criteria!: EvaluationCriterion[];

  @Column({ name: 'overall_feedback', type: 'text' })
  overallFeedback!: string;

  @Column({ type: 'varchar', length: 24, default: 'EVALUATION_DRAFT' })
  status!: EvaluationStatus;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @Column({ name: 'finalized_at', type: 'timestamptz', nullable: true })
  finalizedAt!: Date | null;

  @Column({ name: 'candidate_acknowledged_at', type: 'timestamptz', nullable: true })
  candidateAcknowledgedAt!: Date | null;

  @Column({ name: 'candidate_feedback', type: 'text', nullable: true })
  candidateFeedback!: string | null;

  @Column({ name: 'candidate_feedback_at', type: 'timestamptz', nullable: true })
  candidateFeedbackAt!: Date | null;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  events!: EvaluationEvent[];
}

@Entity('contributions')
export class ContributionRecordOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ name: 'project_id', type: 'uuid' })
  projectId!: string;

  @Column({ name: 'team_id', type: 'uuid' })
  teamId!: string;

  @Index()
  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  @Column({ name: 'recorded_by', type: 'uuid' })
  recordedBy!: string;

  @Column({ name: 'period_start', type: 'varchar', length: 32 })
  periodStart!: string;

  @Column({ name: 'period_end', type: 'varchar', length: 32 })
  periodEnd!: string;

  @Column({ type: 'text' })
  description!: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}

@Entity('team_allocation_proposals')
export class TeamAllocationProposalOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ name: 'project_id', type: 'uuid' })
  projectId!: string;

  @Index()
  @Column({ name: 'team_id', type: 'uuid' })
  teamId!: string;

  @Column({ name: 'proposer_user_id', type: 'uuid' })
  proposerUserId!: string;

  @Column({ name: 'reviewer_user_id', type: 'uuid' })
  reviewerUserId!: string;

  @Column({ name: 'team_updated_at', type: 'varchar', length: 64 })
  teamUpdatedAt!: string;

  @Column({ name: 'period_start', type: 'varchar', length: 32 })
  periodStart!: string;

  @Column({ name: 'period_end', type: 'varchar', length: 32 })
  periodEnd!: string;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  allocations!: TeamAllocation[];

  @Column({ name: 'member_user_ids', type: 'jsonb', default: () => "'[]'" })
  memberUserIds!: string[];

  @Column({ type: 'text' })
  rationale!: string;

  @Column({ type: 'varchar', length: 24, default: 'PENDING' })
  status!: AllocationProposalStatus;

  @Column({ name: 'review_note', type: 'text', nullable: true })
  reviewNote!: string | null;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  events!: TeamAllocationProposalEvent[];

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
