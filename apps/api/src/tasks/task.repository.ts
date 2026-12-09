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
  TemplateMetadata,
} from './task.types';

const DEMO_TEMPLATES: TemplateMetadata[] = [
  {
    id: 'TASK-PLAN',
    name: 'Kế hoạch công việc',
    kind: 'TASK',
    version: '1.0.0-demo',
    approvalStatus: 'DEMO/NOT_APPROVED',
    documentName: 'task-plan-demo.xlsx',
    fileReference: null,
    requiredFields: ['title', 'description', 'dueAt', 'deliverable'],
  },
  {
    id: 'MILESTONE-PLAN',
    name: 'Kế hoạch cột mốc',
    kind: 'MILESTONE',
    version: '1.0.0-demo',
    approvalStatus: 'DEMO/NOT_APPROVED',
    documentName: 'milestone-plan-demo.xlsx',
    fileReference: null,
    requiredFields: ['title', 'description', 'dueAt', 'acceptanceCriteria'],
  },
];

@Injectable()
export class TaskRepository {
  private readonly tasks = new Map<string, TaskEntity>();
  private readonly stateEvents: TaskStateEvent[] = [];

  constructor(
    @Optional()
    @InjectRepository(TaskOrmEntity)
    private readonly taskRepo?: Repository<TaskOrmEntity>,
    @Optional()
    @InjectRepository(TaskStateEventOrmEntity)
    private readonly eventRepo?: Repository<TaskStateEventOrmEntity>,
  ) {}

  listTemplates(): TemplateMetadata[] {
    return DEMO_TEMPLATES.map((template) => ({
      ...template,
      requiredFields: [...template.requiredFields],
    }));
  }

  findTemplate(id: string): TemplateMetadata | null {
    return DEMO_TEMPLATES.find((template) => template.id === id) ?? null;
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

  validateTemplate(id: string, version: string, kind: 'TASK' | 'MILESTONE') {
    const template = this.findTemplate(id);
    if (!template || template.kind !== kind || template.version !== version) {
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
