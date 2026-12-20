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
  TaskMilestoneEntity,
  TaskStateEvent,
  TaskStatus,
  TaskSubmissionEntity,
  TemplateApprovalStatus,
  TemplateKind,
} from '../../tasks/task.types';
import { ProjectProposalOrmEntity } from './projects.entities';
import { TeamOrmEntity } from './teams.entities';

@Entity('project_tasks')
export class TaskOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ name: 'project_id', type: 'uuid' })
  projectId!: string;

  @ManyToOne(() => ProjectProposalOrmEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'project_id' })
  project?: ProjectProposalOrmEntity;

  @Index()
  @Column({ name: 'team_id', type: 'uuid' })
  teamId!: string;

  @ManyToOne(() => TeamOrmEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'team_id' })
  team?: TeamOrmEntity;

  @Column({ type: 'varchar', length: 255 })
  title!: string;

  @Column({ type: 'text', default: '' })
  description!: string;

  @Column({ name: 'due_at', type: 'varchar', length: 64, nullable: true })
  dueAt!: string | null;

  @Column({ type: 'varchar', length: 32, default: 'PLANNED' })
  status!: TaskStatus;

  @Column({ name: 'assignment_type', type: 'varchar', length: 24, nullable: true })
  assignmentType!: 'INDIVIDUAL' | 'TEAM' | null;

  @Column({ name: 'assigned_user_id', type: 'uuid', nullable: true })
  assignedUserId!: string | null;

  @Column({ name: 'template_id', type: 'varchar', length: 64 })
  templateId!: string;

  @ManyToOne(() => TaskTemplateOrmEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'template_id' })
  template?: unknown;

  @Column({ name: 'template_version', type: 'varchar', length: 64 })
  templateVersion!: string;

  @Column({ name: 'created_by', type: 'uuid' })
  createdBy!: string;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  submissions!: TaskSubmissionEntity[];

  @Column({ type: 'jsonb', default: () => "'[]'" })
  milestones!: TaskMilestoneEntity[];

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}

@Entity('task_state_events')
export class TaskStateEventOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'target_type', type: 'varchar', length: 16 })
  targetType!: 'TASK' | 'MILESTONE';

  @Index()
  @Column({ name: 'target_id', type: 'uuid' })
  targetId!: string;

  @Column({ name: 'actor_user_id', type: 'uuid' })
  actorUserId!: string;

  @Column({ name: 'from_status', type: 'varchar', length: 32, nullable: true })
  fromStatus!: TaskStatus | null;

  @Column({ name: 'to_status', type: 'varchar', length: 32 })
  toStatus!: TaskStatus;

  @Column({ type: 'varchar', length: 32 })
  action!: TaskStateEvent['action'];

  @Column({ type: 'text', nullable: true })
  note!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}

@Entity('task_templates')
export class TaskTemplateOrmEntity {
  @Column({ primary: true, type: 'varchar', length: 64 })
  id!: string;

  @Column({ type: 'varchar', length: 200 })
  name!: string;

  @Column({ type: 'varchar', length: 24 })
  kind!: TemplateKind;

  @Column({ type: 'varchar', length: 64 })
  version!: string;

  @Column({ name: 'approval_status', type: 'varchar', length: 32, default: 'APPROVED' })
  approvalStatus!: TemplateApprovalStatus;

  @Column({ name: 'document_name', type: 'varchar', length: 200 })
  documentName!: string;

  @Column({ name: 'file_reference', type: 'text', nullable: true })
  fileReference!: string | null;

  @Column({ name: 'required_fields', type: 'jsonb', default: () => "'[]'" })
  requiredFields!: string[];

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
