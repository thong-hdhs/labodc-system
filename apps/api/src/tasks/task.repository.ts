import {
  ConflictException,
  Injectable,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'crypto';
import { Repository } from 'typeorm';
import {
  TaskOrmEntity,
  TaskStateEventOrmEntity,
  TaskTemplateOrmEntity,
} from '../database/entities/tasks.entities';
import {
  AssignTaskDto,
  CreateMilestoneDto,
  CreateTaskDto,
  ReviewTaskDto,
  TaskEntity,
  TaskMilestoneEntity,
  TaskStateEvent,
  TaskSubmissionEntity,
  TemplateApprovalStatus,
  TemplateKind,
  TemplateMetadata,
  UpsertTemplateDto,
} from './task.types';

const DEFAULT_TEMPLATES: TemplateMetadata[] = [
  {
    id: 'TASK-PLAN',
    name: 'Kế hoạch công việc chuẩn LabOdc',
    kind: 'TASK',
    version: '1.0.0-demo',
    approvalStatus: 'APPROVED',
    documentName: 'labodc-task-plan-template.csv',
    fileReference: '/api/v1/templates/TASK-PLAN/download',
    requiredFields: ['title', 'description', 'dueAt', 'deliverable'],
  },
  {
    id: 'MILESTONE-PLAN',
    name: 'Kế hoạch cột mốc nghiệm thu LabOdc',
    kind: 'MILESTONE',
    version: '1.0.0-demo',
    approvalStatus: 'APPROVED',
    documentName: 'labodc-milestone-plan-template.csv',
    fileReference: '/api/v1/templates/MILESTONE-PLAN/download',
    requiredFields: ['title', 'description', 'dueAt', 'acceptanceCriteria'],
  },
  {
    id: 'MONTHLY-REPORT',
    name: 'Biểu mẫu báo cáo tiến độ tháng LabOdc',
    kind: 'REPORT',
    version: '1.0.0',
    approvalStatus: 'APPROVED',
    documentName: 'labodc-monthly-report-template.csv',
    fileReference: '/api/v1/templates/MONTHLY-REPORT/download',
    requiredFields: ['periodStart', 'periodEnd', 'summary', 'progress', 'blockers', 'nextSteps'],
  },
];

@Injectable()
export class TaskRepository {
  private readonly tasks = new Map<string, TaskEntity>();
  private readonly stateEvents: TaskStateEvent[] = [];
  private readonly templates = new Map<string, TemplateMetadata>(
    DEFAULT_TEMPLATES.map((t) => [t.id, { ...t, requiredFields: [...t.requiredFields] }]),
  );

  constructor(
    @Optional()
    @InjectRepository(TaskOrmEntity)
    private readonly taskRepo?: Repository<TaskOrmEntity>,
    @Optional()
    @InjectRepository(TaskStateEventOrmEntity)
    private readonly eventRepo?: Repository<TaskStateEventOrmEntity>,
    @Optional()
    @InjectRepository(TaskTemplateOrmEntity)
    private readonly templateRepo?: Repository<TaskTemplateOrmEntity>,
  ) {}

  private async ensureDefaultTemplatesSeeded(): Promise<void> {
    if (!this.templateRepo) return;
    const count = await this.templateRepo.count();
    if (count > 0) return;
    for (const tpl of DEFAULT_TEMPLATES) {
      await this.templateRepo.save(
        this.templateRepo.create({
          id: tpl.id,
          name: tpl.name,
          kind: tpl.kind,
          version: tpl.version,
          approvalStatus: tpl.approvalStatus,
          documentName: tpl.documentName,
          fileReference: tpl.fileReference,
          requiredFields: tpl.requiredFields,
        }),
      );
    }
  }

  async listTemplates(includeArchived = false): Promise<TemplateMetadata[]> {
    if (this.templateRepo) {
      await this.ensureDefaultTemplatesSeeded();
      const rows = await this.templateRepo.find({ order: { id: 'ASC' } });
      const mapped = rows.map((row) => ({
        id: row.id,
        name: row.name,
        kind: row.kind,
        version: row.version,
        approvalStatus: row.approvalStatus,
        documentName: row.documentName,
        fileReference: row.fileReference ?? `/api/v1/templates/${encodeURIComponent(row.id)}/download`,
        requiredFields: Array.isArray(row.requiredFields) ? [...row.requiredFields] : [],
        updatedAt: row.updatedAt?.toISOString(),
      }));
      return includeArchived
        ? mapped
        : mapped.filter((t) => t.approvalStatus !== 'ARCHIVED');
    }
    const all = Array.from(this.templates.values()).map((template) => ({
      ...template,
      requiredFields: [...template.requiredFields],
    }));
    return includeArchived
      ? all
      : all.filter((t) => t.approvalStatus !== 'ARCHIVED');
  }

  async findTemplate(id: string): Promise<TemplateMetadata | null> {
    const all = await this.listTemplates(true);
    return all.find((template) => template.id === id) ?? null;
  }

  async upsertTemplate(dto: UpsertTemplateDto): Promise<TemplateMetadata> {
    const cleanId = dto.id.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '-');
    const record: TemplateMetadata = {
      id: cleanId,
      name: dto.name.trim(),
      kind: dto.kind,
      version: dto.version.trim(),
      approvalStatus: dto.approvalStatus ?? 'APPROVED',
      documentName: dto.documentName.trim() || `${cleanId.toLowerCase()}.csv`,
      fileReference: `/api/v1/templates/${encodeURIComponent(cleanId)}/download`,
      requiredFields:
        dto.requiredFields && dto.requiredFields.length > 0
          ? dto.requiredFields.map((f) => f.trim()).filter(Boolean)
          : ['title', 'description', 'dueAt'],
      updatedAt: new Date().toISOString(),
    };

    if (this.templateRepo) {
      await this.ensureDefaultTemplatesSeeded();
      const saved = await this.templateRepo.save(
        this.templateRepo.create({
          id: record.id,
          name: record.name,
          kind: record.kind,
          version: record.version,
          approvalStatus: record.approvalStatus,
          documentName: record.documentName,
          fileReference: record.fileReference,
          requiredFields: record.requiredFields,
        }),
      );
      return {
        id: saved.id,
        name: saved.name,
        kind: saved.kind,
        version: saved.version,
        approvalStatus: saved.approvalStatus,
        documentName: saved.documentName,
        fileReference: saved.fileReference,
        requiredFields: saved.requiredFields,
        updatedAt: saved.updatedAt.toISOString(),
      };
    }

    this.templates.set(record.id, record);
    return record;
  }

  async updateTemplateStatus(
    id: string,
    status: TemplateApprovalStatus,
  ): Promise<TemplateMetadata> {
    const existing = await this.findTemplate(id);
    if (!existing) {
      throw new NotFoundException(`Không tìm thấy biểu mẫu ${id}.`);
    }
    return this.upsertTemplate({
      id: existing.id,
      name: existing.name,
      kind: existing.kind,
      version: existing.version,
      documentName: existing.documentName,
      requiredFields: existing.requiredFields,
      approvalStatus: status,
    });
  }

  async create(
    projectId: string,
    teamId: string,
    createdBy: string,
    input: CreateTaskDto,
  ): Promise<TaskEntity> {
    if (!this.taskRepo) {
      const now = new Date().toISOString();
      const task: TaskEntity = {
        id: randomUUID(),
        projectId,
        teamId,
        title: input.title.trim(),
        description: input.description?.trim() ?? '',
        dueAt: input.dueAt ?? null,
        status: 'PLANNED',
        assignmentType: null,
        assignedUserId: null,
        templateId: input.templateId,
        templateVersion: input.templateVersion,
        createdBy,
        createdAt: now,
        updatedAt: now,
        submissions: [],
        milestones: [],
      };
      this.tasks.set(task.id, task);
      await this.appendStateEvent(
        'TASK',
        task.id,
        createdBy,
        null,
        'PLANNED',
        'CREATED',
        null,
      );
      return task;
    }

    const saved = await this.taskRepo.save(
      this.taskRepo.create({
        id: randomUUID(),
        projectId,
        teamId,
        title: input.title.trim(),
        description: input.description?.trim() ?? '',
        dueAt: input.dueAt ?? null,
        status: 'PLANNED',
        assignmentType: null,
        assignedUserId: null,
        templateId: input.templateId,
        templateVersion: input.templateVersion,
        createdBy,
        submissions: [],
        milestones: [],
      }),
    );
    await this.appendStateEvent(
      'TASK',
      saved.id,
      createdBy,
      null,
      'PLANNED',
      'CREATED',
      null,
    );
    return this.toEntity(saved);
  }

  async addMilestone(
    task: TaskEntity,
    createdBy: string,
    input: CreateMilestoneDto,
  ): Promise<TaskEntity> {
    const milestone: TaskMilestoneEntity = {
      id: randomUUID(),
      taskId: task.id,
      title: input.title.trim(),
      description: input.description?.trim() ?? '',
      dueAt: input.dueAt ?? null,
      status: 'PLANNED',
      assignmentType: null,
      assignedUserId: null,
      templateId: input.templateId,
      templateVersion: input.templateVersion,
      createdBy,
      createdAt: new Date().toISOString(),
      submissions: [],
    };
    const updated = await this.saveTaskFields(task.id, {
      milestones: [...task.milestones, milestone],
    });
    await this.appendStateEvent(
      'MILESTONE',
      milestone.id,
      createdBy,
      null,
      'PLANNED',
      'CREATED',
      null,
    );
    return updated;
  }

  async findById(taskId: string): Promise<TaskEntity | null> {
    if (!this.taskRepo) {
      return this.tasks.get(taskId) ?? null;
    }
    const row = await this.taskRepo.findOne({ where: { id: taskId } });
    return row ? this.toEntity(row) : null;
  }

  async findByTeam(teamId: string): Promise<TaskEntity[]> {
    if (!this.taskRepo) {
      return [...this.tasks.values()]
        .filter((task) => task.teamId === teamId)
        .sort((left, right) => left.createdAt.localeCompare(right.createdAt));
    }
    const rows = await this.taskRepo.find({
      where: { teamId },
      order: { createdAt: 'ASC' },
    });
    return rows.map((row) => this.toEntity(row));
  }

  async assignTask(
    taskId: string,
    input: AssignTaskDto,
    actorUserId: string,
  ): Promise<TaskEntity> {
    const task = await this.requireTask(taskId);
    const updated = await this.saveTaskFields(taskId, {
      assignmentType: input.assignmentType,
      assignedUserId:
        input.assignmentType === 'INDIVIDUAL' ? input.userId! : null,
      status: 'ASSIGNED',
    });
    await this.appendStateEvent(
      'TASK',
      taskId,
      actorUserId,
      task.status,
      'ASSIGNED',
      'ASSIGNED',
      input.assignmentType,
    );
    return updated;
  }

  async startTask(taskId: string, actorUserId: string): Promise<TaskEntity> {
    const task = await this.requireTask(taskId);
    const updated = await this.saveTaskFields(taskId, {
      status: 'IN_PROGRESS',
    });
    await this.appendStateEvent(
      'TASK',
      taskId,
      actorUserId,
      task.status,
      'IN_PROGRESS',
      'STARTED',
      null,
    );
    return updated;
  }

  async submitTask(
    taskId: string,
    actorUserId: string,
    content: string,
  ): Promise<TaskEntity> {
    const task = await this.requireTask(taskId);
    const submission = this.createSubmission(
      task.submissions.length + 1,
      content,
      task.templateId,
      task.templateVersion,
      actorUserId,
    );
    const updated = await this.saveTaskFields(taskId, {
      status: 'SUBMITTED_FOR_REVIEW',
      submissions: [...task.submissions, submission],
    });
    await this.appendStateEvent(
      'TASK',
      taskId,
      actorUserId,
      task.status,
      'SUBMITTED_FOR_REVIEW',
      'SUBMITTED',
      null,
    );
    return updated;
  }

  async reviewTask(
    taskId: string,
    actorUserId: string,
    decision: ReviewTaskDto['decision'],
    note: string | null,
  ): Promise<TaskEntity> {
    const task = await this.requireTask(taskId);
    const toStatus =
      decision === 'APPROVE'
        ? 'COMPLETED'
        : decision === 'REQUEST_CHANGES'
          ? 'CHANGES_REQUESTED'
          : 'CANCELLED';
    const action: TaskStateEvent['action'] =
      decision === 'APPROVE'
        ? 'COMPLETED'
        : decision === 'REQUEST_CHANGES'
          ? 'CHANGES_REQUESTED'
          : 'CANCELLED';
    const updated = await this.saveTaskFields(taskId, { status: toStatus });
    await this.appendStateEvent(
      'TASK',
      taskId,
      actorUserId,
      task.status,
      toStatus,
      action,
      note,
    );
    return updated;
  }

  async assignMilestone(
    taskId: string,
    milestoneId: string,
    input: AssignTaskDto,
    actorUserId: string,
  ): Promise<TaskEntity> {
    const task = await this.requireTask(taskId);
    const milestone = this.requireMilestone(task, milestoneId);
    const updated = await this.updateMilestone(task, {
      ...milestone,
      assignmentType: input.assignmentType,
      assignedUserId:
        input.assignmentType === 'INDIVIDUAL' ? input.userId! : null,
      status: 'ASSIGNED',
    });
    await this.appendStateEvent(
      'MILESTONE',
      milestoneId,
      actorUserId,
      milestone.status,
      'ASSIGNED',
      'ASSIGNED',
      input.assignmentType,
    );
    return updated;
  }

  async startMilestone(
    taskId: string,
    milestoneId: string,
    actorUserId: string,
  ): Promise<TaskEntity> {
    const task = await this.requireTask(taskId);
    const milestone = this.requireMilestone(task, milestoneId);
    const updated = await this.updateMilestone(task, {
      ...milestone,
      status: 'IN_PROGRESS',
    });
    await this.appendStateEvent(
      'MILESTONE',
      milestoneId,
      actorUserId,
      milestone.status,
      'IN_PROGRESS',
      'STARTED',
      null,
    );
    return updated;
  }

  async submitMilestone(
    taskId: string,
    milestoneId: string,
    actorUserId: string,
    content: string,
  ): Promise<TaskEntity> {
    const task = await this.requireTask(taskId);
    const milestone = this.requireMilestone(task, milestoneId);
    const submission = this.createSubmission(
      milestone.submissions.length + 1,
      content,
      milestone.templateId,
      milestone.templateVersion,
      actorUserId,
    );
    const updated = await this.updateMilestone(task, {
      ...milestone,
      status: 'SUBMITTED_FOR_REVIEW',
      submissions: [...milestone.submissions, submission],
    });
    await this.appendStateEvent(
      'MILESTONE',
      milestoneId,
      actorUserId,
      milestone.status,
      'SUBMITTED_FOR_REVIEW',
      'SUBMITTED',
      null,
    );
    return updated;
  }

  async reviewMilestone(
    taskId: string,
    milestoneId: string,
    actorUserId: string,
    decision: ReviewTaskDto['decision'],
    note: string | null,
  ): Promise<TaskEntity> {
    const task = await this.requireTask(taskId);
    const milestone = this.requireMilestone(task, milestoneId);
    const toStatus =
      decision === 'APPROVE'
        ? 'COMPLETED'
        : decision === 'REQUEST_CHANGES'
          ? 'CHANGES_REQUESTED'
          : 'CANCELLED';
    const action: TaskStateEvent['action'] =
      decision === 'APPROVE'
        ? 'COMPLETED'
        : decision === 'REQUEST_CHANGES'
          ? 'CHANGES_REQUESTED'
          : 'CANCELLED';
    const updated = await this.updateMilestone(task, {
      ...milestone,
      status: toStatus,
    });
    await this.appendStateEvent(
      'MILESTONE',
      milestoneId,
      actorUserId,
      milestone.status,
      toStatus,
      action,
      note,
    );
    return updated;
  }

  async getStateHistory(
    targetType: 'TASK' | 'MILESTONE',
    targetId: string,
  ): Promise<TaskStateEvent[]> {
    if (!this.eventRepo) {
      return this.stateEvents
        .filter(
          (event) =>
            event.targetType === targetType && event.targetId === targetId,
        )
        .map((event) => ({ ...event }));
    }
    const rows = await this.eventRepo.find({
      where: { targetType, targetId },
      order: { createdAt: 'ASC' },
    });
    return rows.map((row) => ({
      id: row.id,
      targetType: row.targetType,
      targetId: row.targetId,
      actorUserId: row.actorUserId,
      fromStatus: row.fromStatus,
      toStatus: row.toStatus,
      action: row.action,
      note: row.note,
      createdAt: row.createdAt.toISOString(),
    }));
  }

  async validateTemplate(
    id: string,
    version: string,
    kind: TemplateKind,
  ): Promise<TemplateMetadata> {
    const template = await this.findTemplate(id);
    if (
      !template ||
      template.approvalStatus === 'ARCHIVED' ||
      template.kind !== kind ||
      template.version !== version
    ) {
      throw new ConflictException({
        code: 'TEMPLATE_VERSION_NOT_AVAILABLE',
        message: 'Template hoặc phiên bản không tồn tại/không còn hợp lệ.',
      });
    }
    return template;
  }

  clearAll(): void {
    this.tasks.clear();
    this.stateEvents.length = 0;
  }

  private async saveTaskFields(
    taskId: string,
    patch: Partial<TaskEntity>,
  ): Promise<TaskEntity> {
    if (!this.taskRepo) {
      const task = this.tasks.get(taskId);
      if (!task) throw new NotFoundException('Không tìm thấy công việc.');
      const updated: TaskEntity = {
        ...task,
        ...patch,
        updatedAt: new Date().toISOString(),
      };
      this.tasks.set(taskId, updated);
      return updated;
    }

    const row = await this.taskRepo.findOne({ where: { id: taskId } });
    if (!row) throw new NotFoundException('Không tìm thấy công việc.');
    Object.assign(row, patch);
    const saved = await this.taskRepo.save(row);
    return this.toEntity(saved);
  }

  private async requireTask(taskId: string): Promise<TaskEntity> {
    const task = await this.findById(taskId);
    if (!task) throw new NotFoundException('Không tìm thấy công việc.');
    return task;
  }

  private requireMilestone(
    task: TaskEntity,
    milestoneId: string,
  ): TaskMilestoneEntity {
    const milestone = task.milestones.find((item) => item.id === milestoneId);
    if (!milestone) throw new NotFoundException('Không tìm thấy cột mốc.');
    return milestone;
  }

  private async updateMilestone(
    task: TaskEntity,
    milestone: TaskMilestoneEntity,
  ): Promise<TaskEntity> {
    return this.saveTaskFields(task.id, {
      milestones: task.milestones.map((item) =>
        item.id === milestone.id ? milestone : item,
      ),
    });
  }

  private createSubmission(
    version: number,
    content: string,
    templateId: string,
    templateVersion: string,
    submittedBy: string,
  ): TaskSubmissionEntity {
    return {
      id: randomUUID(),
      version,
      content,
      templateId,
      templateVersion,
      submittedBy,
      submittedAt: new Date().toISOString(),
    };
  }

  private async appendStateEvent(
    targetType: TaskStateEvent['targetType'],
    targetId: string,
    actorUserId: string,
    fromStatus: TaskStateEvent['fromStatus'],
    toStatus: TaskStateEvent['toStatus'],
    action: TaskStateEvent['action'],
    note: string | null,
  ): Promise<void> {
    if (!this.eventRepo) {
      this.stateEvents.push({
        id: randomUUID(),
        targetType,
        targetId,
        actorUserId,
        fromStatus,
        toStatus,
        action,
        note,
        createdAt: new Date().toISOString(),
      });
      return;
    }

    await this.eventRepo.save(
      this.eventRepo.create({
        id: randomUUID(),
        targetType,
        targetId,
        actorUserId,
        fromStatus,
        toStatus,
        action,
        note,
      }),
    );
  }

  private toEntity(row: TaskOrmEntity): TaskEntity {
    return {
      id: row.id,
      projectId: row.projectId,
      teamId: row.teamId,
      title: row.title,
      description: row.description,
      dueAt: row.dueAt,
      status: row.status,
      assignmentType: row.assignmentType,
      assignedUserId: row.assignedUserId,
      templateId: row.templateId,
      templateVersion: row.templateVersion,
      createdBy: row.createdBy,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
      submissions: row.submissions ?? [],
      milestones: row.milestones ?? [],
    };
  }
}
