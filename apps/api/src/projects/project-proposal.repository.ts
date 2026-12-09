import { Injectable, Optional } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'crypto';
import { Repository } from 'typeorm';
import { ProjectStatus, UserRole } from '@labodc/shared-types';
import {
  ProjectAuditLogOrmEntity,
  ProjectChangeRequestOrmEntity,
  ProjectProposalOrmEntity,
} from '../database/entities/projects.entities';
import {
  ChangeRequestStatus,
  CreateProjectChangeRequestDto,
  CreateProjectProposalDto,
  ProjectAuditLogEntity,
  ProjectChangeRequestEntity,
  ProjectProposalEntity,
  UpdateProjectProposalDto,
} from './project-proposal.types';

@Injectable()
export class ProjectProposalRepository {
  private readonly proposalsById = new Map<string, ProjectProposalEntity>();
  private readonly auditLogsByProjectId = new Map<
    string,
    ProjectAuditLogEntity[]
  >();
  private readonly changeRequestsById = new Map<
    string,
    ProjectChangeRequestEntity
  >();
  private sequence = 1;
  private auditSequence = 1;
  private changeRequestSequence = 1;

  constructor(
    @Optional()
    @InjectRepository(ProjectProposalOrmEntity)
    private readonly proposalRepo?: Repository<ProjectProposalOrmEntity>,
    @Optional()
    @InjectRepository(ProjectAuditLogOrmEntity)
    private readonly auditRepo?: Repository<ProjectAuditLogOrmEntity>,
    @Optional()
    @InjectRepository(ProjectChangeRequestOrmEntity)
    private readonly changeRequestRepo?: Repository<ProjectChangeRequestOrmEntity>,
  ) {}

  async createDraft(params: {
    ownerUserId: string;
    enterpriseId: string | null;
    companyName: string;
    dto: CreateProjectProposalDto;
  }): Promise<ProjectProposalEntity> {
    if (!this.proposalRepo) {
      const now = new Date().toISOString();
      const numericSeq = this.sequence++;
      const id = `proj-${numericSeq}`;
      const code = `ODC-2026-${String(numericSeq).padStart(3, '0')}`;

      const entity: ProjectProposalEntity = {
        id,
        code,
        enterpriseId: params.enterpriseId,
        companyName: params.companyName,
        ownerUserId: params.ownerUserId,
        title: params.dto.title.trim(),
        summary: params.dto.summary?.trim() || '',
        description: params.dto.description?.trim() || '',
        deliverables: params.dto.deliverables?.trim() || '',
        requiredSkills: Array.isArray(params.dto.requiredSkills)
          ? params.dto.requiredSkills.map((s) => s.trim()).filter(Boolean)
          : [],
        minTeamSize: params.dto.minTeamSize ?? 3,
        maxTeamSize: params.dto.maxTeamSize ?? 5,
        durationWeeks: params.dto.durationWeeks ?? 8,
        budgetAmount: params.dto.budgetAmount ?? 0,
        requiresInterview: params.dto.requiresInterview ?? false,
        currency: 'VND',
        attachmentUrl: params.dto.attachmentUrl?.trim() || null,
        status: ProjectStatus.DRAFT,
        reasonCode: null,
        reviewNote: null,
        registrationOpenAt: null,
        registrationCloseAt: null,
        submittedAt: null,
        approvedBy: null,
        approvedAt: null,
        publishedAt: null,
        createdAt: now,
        updatedAt: now,
      };

      this.proposalsById.set(id, entity);
      await this.appendAuditLog({
        projectId: id,
        actorUserId: params.ownerUserId,
        actorRole: UserRole.ENTERPRISE,
        action: 'CREATE_DRAFT',
        fromStatus: null,
        toStatus: ProjectStatus.DRAFT,
        reasonNote: 'Doanh nghiệp khởi tạo bản nháp đề xuất dự án.',
      });

      return entity;
    }

    const code = await this.nextUniqueProposalCode();
    const saved = await this.proposalRepo.save(
      this.proposalRepo.create({
        id: randomUUID(),
        code,
        enterpriseId: params.enterpriseId,
        companyName: params.companyName,
        ownerUserId: params.ownerUserId,
        title: params.dto.title.trim(),
        summary: params.dto.summary?.trim() || '',
        description: params.dto.description?.trim() || '',
        deliverables: params.dto.deliverables?.trim() || '',
        requiredSkills: Array.isArray(params.dto.requiredSkills)
          ? params.dto.requiredSkills.map((s) => s.trim()).filter(Boolean)
          : [],
        minTeamSize: params.dto.minTeamSize ?? 3,
        maxTeamSize: params.dto.maxTeamSize ?? 5,
        durationWeeks: params.dto.durationWeeks ?? 8,
        budgetAmount: params.dto.budgetAmount ?? 0,
        requiresInterview: params.dto.requiresInterview ?? false,
        currency: 'VND',
        attachmentUrl: params.dto.attachmentUrl?.trim() || null,
        status: ProjectStatus.DRAFT,
        reasonCode: null,
        reviewNote: null,
        registrationOpenAt: null,
        registrationCloseAt: null,
        submittedAt: null,
        approvedBy: null,
        approvedAt: null,
        publishedAt: null,
      }),
    );

    await this.appendAuditLog({
      projectId: saved.id,
      actorUserId: params.ownerUserId,
      actorRole: UserRole.ENTERPRISE,
      action: 'CREATE_DRAFT',
      fromStatus: null,
      toStatus: ProjectStatus.DRAFT,
      reasonNote: 'Doanh nghiệp khởi tạo bản nháp đề xuất dự án.',
    });

    return this.toProposalEntity(saved);
  }

  async findById(id: string): Promise<ProjectProposalEntity | null> {
    if (!this.proposalRepo) {
      return this.proposalsById.get(id) ?? null;
    }
    const row = await this.proposalRepo.findOne({ where: { id } });
    return row ? this.toProposalEntity(row) : null;
  }

  async findByOwnerUserId(
    ownerUserId: string,
  ): Promise<ProjectProposalEntity[]> {
    if (!this.proposalRepo) {
      const results: ProjectProposalEntity[] = [];
      for (const proposal of this.proposalsById.values()) {
        if (proposal.ownerUserId === ownerUserId) {
          results.push(proposal);
        }
      }
      return results;
    }
    const rows = await this.proposalRepo.find({
      where: { ownerUserId },
      order: { createdAt: 'DESC' },
    });
    return rows.map((row) => this.toProposalEntity(row));
  }

  async findAll(statusFilter?: ProjectStatus): Promise<ProjectProposalEntity[]> {
    if (!this.proposalRepo) {
      const all = Array.from(this.proposalsById.values());
      if (!statusFilter) return all;
      return all.filter((item) => item.status === statusFilter);
    }
    const rows = await this.proposalRepo.find({
      where: statusFilter ? { status: statusFilter } : undefined,
      order: { createdAt: 'DESC' },
    });
    return rows.map((row) => this.toProposalEntity(row));
  }

  async updateDraftContent(
    id: string,
    dto: UpdateProjectProposalDto,
    enterpriseInfo?: { enterpriseId: string; companyName: string },
  ): Promise<ProjectProposalEntity | null> {
    const existing = await this.findById(id);
    if (!existing) return null;

    const updated: ProjectProposalEntity = {
      ...existing,
      enterpriseId: enterpriseInfo?.enterpriseId ?? existing.enterpriseId,
      companyName: enterpriseInfo?.companyName ?? existing.companyName,
      title: dto.title !== undefined ? dto.title.trim() : existing.title,
      summary:
        dto.summary !== undefined ? dto.summary.trim() : existing.summary,
      description:
        dto.description !== undefined
          ? dto.description.trim()
          : existing.description,
      deliverables:
        dto.deliverables !== undefined
          ? dto.deliverables.trim()
          : existing.deliverables,
      requiredSkills:
        dto.requiredSkills !== undefined
          ? dto.requiredSkills.map((s) => s.trim()).filter(Boolean)
          : existing.requiredSkills,
      minTeamSize:
        dto.minTeamSize !== undefined ? dto.minTeamSize : existing.minTeamSize,
      maxTeamSize:
        dto.maxTeamSize !== undefined ? dto.maxTeamSize : existing.maxTeamSize,
      durationWeeks:
        dto.durationWeeks !== undefined
          ? dto.durationWeeks
          : existing.durationWeeks,
      budgetAmount:
        dto.budgetAmount !== undefined
          ? dto.budgetAmount
          : existing.budgetAmount,
      requiresInterview:
        dto.requiresInterview !== undefined
          ? dto.requiresInterview
          : existing.requiresInterview,
      attachmentUrl:
        dto.attachmentUrl !== undefined
          ? dto.attachmentUrl?.trim() || null
          : existing.attachmentUrl,
      updatedAt: new Date().toISOString(),
    };

    return this.saveEntity(updated);
  }

  async saveEntity(
    entity: ProjectProposalEntity,
  ): Promise<ProjectProposalEntity> {
    if (!this.proposalRepo) {
      const updated: ProjectProposalEntity = {
        ...entity,
        updatedAt: new Date().toISOString(),
      };
      this.proposalsById.set(updated.id, updated);
      return updated;
    }

    await this.proposalRepo.save(
      this.proposalRepo.create({
        id: entity.id,
        code: entity.code,
        enterpriseId: entity.enterpriseId,
        companyName: entity.companyName,
        ownerUserId: entity.ownerUserId,
        title: entity.title,
        summary: entity.summary,
        description: entity.description,
        deliverables: entity.deliverables,
        requiredSkills: entity.requiredSkills,
        minTeamSize: entity.minTeamSize,
        maxTeamSize: entity.maxTeamSize,
        durationWeeks: entity.durationWeeks,
        budgetAmount: entity.budgetAmount,
        requiresInterview: entity.requiresInterview,
        currency: entity.currency,
        attachmentUrl: entity.attachmentUrl ?? null,
        status: entity.status,
        reasonCode: entity.reasonCode ?? null,
        reviewNote: entity.reviewNote ?? null,
        registrationOpenAt: entity.registrationOpenAt
          ? new Date(entity.registrationOpenAt)
          : null,
        registrationCloseAt: entity.registrationCloseAt
          ? new Date(entity.registrationCloseAt)
          : null,
        submittedAt: entity.submittedAt ? new Date(entity.submittedAt) : null,
        approvedBy: entity.approvedBy ?? null,
        approvedAt: entity.approvedAt ? new Date(entity.approvedAt) : null,
        publishedAt: entity.publishedAt ? new Date(entity.publishedAt) : null,
      }),
    );
    const reloaded = await this.proposalRepo.findOneByOrFail({ id: entity.id });
    return this.toProposalEntity(reloaded);
  }

  async appendAuditLog(params: {
    projectId: string;
    actorUserId: string;
    actorRole: UserRole;
    action: string;
    fromStatus: ProjectStatus | null;
    toStatus: ProjectStatus;
    reasonCode?: ProjectProposalEntity['reasonCode'];
    reasonNote?: string | null;
  }): Promise<ProjectAuditLogEntity> {
    if (!this.auditRepo) {
      const log: ProjectAuditLogEntity = {
        id: `proj-audit-${this.auditSequence++}`,
        projectId: params.projectId,
        actorUserId: params.actorUserId,
        actorRole: params.actorRole,
        action: params.action,
        fromStatus: params.fromStatus,
        toStatus: params.toStatus,
        reasonCode: params.reasonCode ?? null,
        reasonNote: params.reasonNote ?? null,
        createdAt: new Date().toISOString(),
      };
      const list = this.auditLogsByProjectId.get(params.projectId) ?? [];
      list.push(log);
      this.auditLogsByProjectId.set(params.projectId, list);
      return log;
    }

    const saved = await this.auditRepo.save(
      this.auditRepo.create({
        id: randomUUID(),
        projectId: params.projectId,
        actorUserId: params.actorUserId,
        actorRole: params.actorRole,
        action: params.action,
        fromStatus: params.fromStatus,
        toStatus: params.toStatus,
        reasonCode: params.reasonCode ?? null,
        reasonNote: params.reasonNote ?? null,
      }),
    );
    return {
      id: saved.id,
      projectId: saved.projectId,
      actorUserId: saved.actorUserId,
      actorRole: saved.actorRole,
      action: saved.action,
      fromStatus: saved.fromStatus,
      toStatus: saved.toStatus,
      reasonCode: saved.reasonCode,
      reasonNote: saved.reasonNote,
      createdAt: saved.createdAt.toISOString(),
    };
  }

  async getAuditLogs(projectId: string): Promise<ProjectAuditLogEntity[]> {
    if (!this.auditRepo) {
      return this.auditLogsByProjectId.get(projectId) ?? [];
    }
    const rows = await this.auditRepo.find({
      where: { projectId },
      order: { createdAt: 'ASC' },
    });
    return rows.map((row) => ({
      id: row.id,
      projectId: row.projectId,
      actorUserId: row.actorUserId,
      actorRole: row.actorRole,
      action: row.action,
      fromStatus: row.fromStatus,
      toStatus: row.toStatus,
      reasonCode: row.reasonCode,
      reasonNote: row.reasonNote,
      createdAt: row.createdAt.toISOString(),
    }));
  }

  async createChangeRequest(params: {
    project: ProjectProposalEntity;
    enterpriseUserId: string;
    dto: CreateProjectChangeRequestDto;
  }): Promise<ProjectChangeRequestEntity> {
    if (!this.changeRequestRepo) {
      const now = new Date().toISOString();
      const seq = this.changeRequestSequence++;
      const id = `cr-${seq}`;
      const code = `CR-2026-${String(seq).padStart(3, '0')}`;

      const entity: ProjectChangeRequestEntity = {
        id,
        code,
        projectId: params.project.id,
        projectCode: params.project.code,
        projectTitle: params.project.title,
        companyName: params.project.companyName,
        enterpriseUserId: params.enterpriseUserId,
        requestType: params.dto.requestType,
        status: ChangeRequestStatus.PENDING_APPROVAL,
        reason: params.dto.reason.trim(),
        impactSummary: params.dto.impactSummary.trim(),
        proposedDeliverables: params.dto.proposedDeliverables?.trim() || null,
        proposedBudgetAmount:
          params.dto.proposedBudgetAmount !== undefined
            ? params.dto.proposedBudgetAmount
            : null,
        proposedDurationWeeks:
          params.dto.proposedDurationWeeks !== undefined
            ? params.dto.proposedDurationWeeks
            : null,
        proposedMaxTeamSize:
          params.dto.proposedMaxTeamSize !== undefined
            ? params.dto.proposedMaxTeamSize
            : null,
        financialSettlementNote: null,
        reviewedBy: null,
        reviewNote: null,
        reviewedAt: null,
        createdAt: now,
        updatedAt: now,
      };
      this.changeRequestsById.set(id, entity);
      return entity;
    }

    const code = await this.nextUniqueChangeRequestCode();
    const saved = await this.changeRequestRepo.save(
      this.changeRequestRepo.create({
        id: randomUUID(),
        code,
        projectId: params.project.id,
        projectCode: params.project.code,
        projectTitle: params.project.title,
        companyName: params.project.companyName,
        enterpriseUserId: params.enterpriseUserId,
        requestType: params.dto.requestType,
        status: ChangeRequestStatus.PENDING_APPROVAL,
        reason: params.dto.reason.trim(),
        impactSummary: params.dto.impactSummary.trim(),
        proposedDeliverables: params.dto.proposedDeliverables?.trim() || null,
        proposedBudgetAmount:
          params.dto.proposedBudgetAmount !== undefined
            ? params.dto.proposedBudgetAmount
            : null,
        proposedDurationWeeks:
          params.dto.proposedDurationWeeks !== undefined
            ? params.dto.proposedDurationWeeks
            : null,
        proposedMaxTeamSize:
          params.dto.proposedMaxTeamSize !== undefined
            ? params.dto.proposedMaxTeamSize
            : null,
        financialSettlementNote: null,
        reviewedBy: null,
        reviewNote: null,
        reviewedAt: null,
      }),
    );
    return this.toChangeRequestEntity(saved);
  }

  async findChangeRequestById(
    id: string,
  ): Promise<ProjectChangeRequestEntity | null> {
    if (!this.changeRequestRepo) {
      return this.changeRequestsById.get(id) ?? null;
    }
    const row = await this.changeRequestRepo.findOne({ where: { id } });
    return row ? this.toChangeRequestEntity(row) : null;
  }

  async findChangeRequestsByProjectId(
    projectId: string,
  ): Promise<ProjectChangeRequestEntity[]> {
    if (!this.changeRequestRepo) {
      return Array.from(this.changeRequestsById.values()).filter(
        (cr) => cr.projectId === projectId,
      );
    }
    const rows = await this.changeRequestRepo.find({
      where: { projectId },
      order: { createdAt: 'DESC' },
    });
    return rows.map((row) => this.toChangeRequestEntity(row));
  }

  async findChangeRequestsByOwner(
    enterpriseUserId: string,
  ): Promise<ProjectChangeRequestEntity[]> {
    if (!this.changeRequestRepo) {
      return Array.from(this.changeRequestsById.values()).filter(
        (cr) => cr.enterpriseUserId === enterpriseUserId,
      );
    }
    const rows = await this.changeRequestRepo.find({
      where: { enterpriseUserId },
      order: { createdAt: 'DESC' },
    });
    return rows.map((row) => this.toChangeRequestEntity(row));
  }

  async findAllChangeRequests(
    statusFilter?: ChangeRequestStatus,
  ): Promise<ProjectChangeRequestEntity[]> {
    if (!this.changeRequestRepo) {
      const all = Array.from(this.changeRequestsById.values());
      if (!statusFilter) return all;
      return all.filter((cr) => cr.status === statusFilter);
    }
    const rows = await this.changeRequestRepo.find({
      where: statusFilter ? { status: statusFilter } : undefined,
      order: { createdAt: 'DESC' },
    });
    return rows.map((row) => this.toChangeRequestEntity(row));
  }

  async saveChangeRequest(
    entity: ProjectChangeRequestEntity,
  ): Promise<ProjectChangeRequestEntity> {
    if (!this.changeRequestRepo) {
      const updated: ProjectChangeRequestEntity = {
        ...entity,
        updatedAt: new Date().toISOString(),
      };
      this.changeRequestsById.set(updated.id, updated);
      return updated;
    }

    await this.changeRequestRepo.save(
      this.changeRequestRepo.create({
        id: entity.id,
        code: entity.code,
        projectId: entity.projectId,
        projectCode: entity.projectCode,
        projectTitle: entity.projectTitle,
        companyName: entity.companyName,
        enterpriseUserId: entity.enterpriseUserId,
        requestType: entity.requestType,
        status: entity.status,
        reason: entity.reason,
        impactSummary: entity.impactSummary,
        proposedDeliverables: entity.proposedDeliverables ?? null,
        proposedBudgetAmount: entity.proposedBudgetAmount ?? null,
        proposedDurationWeeks: entity.proposedDurationWeeks ?? null,
        proposedMaxTeamSize: entity.proposedMaxTeamSize ?? null,
        financialSettlementNote: entity.financialSettlementNote ?? null,
        reviewedBy: entity.reviewedBy ?? null,
        reviewNote: entity.reviewNote ?? null,
        reviewedAt: entity.reviewedAt ? new Date(entity.reviewedAt) : null,
      }),
    );
    const reloaded = await this.changeRequestRepo.findOneByOrFail({
      id: entity.id,
    });
    return this.toChangeRequestEntity(reloaded);
  }

  clearAll(): void {
    this.proposalsById.clear();
    this.auditLogsByProjectId.clear();
    this.changeRequestsById.clear();
    this.sequence = 1;
    this.auditSequence = 1;
    this.changeRequestSequence = 1;
  }

  private async nextUniqueProposalCode(): Promise<string> {
    let seq = (await this.proposalRepo!.count()) + 1;
    while (true) {
      const candidate = `ODC-2026-${String(seq).padStart(3, '0')}`;
      const existing = await this.proposalRepo!.findOne({
        where: { code: candidate },
      });
      if (!existing) return candidate;
      seq += 1;
    }
  }

  private async nextUniqueChangeRequestCode(): Promise<string> {
    let seq = (await this.changeRequestRepo!.count()) + 1;
    while (true) {
      const candidate = `CR-2026-${String(seq).padStart(3, '0')}`;
      const existing = await this.changeRequestRepo!.findOne({
        where: { code: candidate },
      });
      if (!existing) return candidate;
      seq += 1;
    }
  }

  private toProposalEntity(row: ProjectProposalOrmEntity): ProjectProposalEntity {
    return {
      id: row.id,
      code: row.code,
      enterpriseId: row.enterpriseId,
      companyName: row.companyName,
      ownerUserId: row.ownerUserId,
      title: row.title,
      summary: row.summary,
      description: row.description,
      deliverables: row.deliverables,
      requiredSkills: row.requiredSkills ?? [],
      minTeamSize: row.minTeamSize,
      maxTeamSize: row.maxTeamSize,
      durationWeeks: row.durationWeeks,
      budgetAmount: Number(row.budgetAmount),
      requiresInterview: row.requiresInterview,
      currency: row.currency,
      attachmentUrl: row.attachmentUrl,
      status: row.status,
      reasonCode: row.reasonCode,
      reviewNote: row.reviewNote,
      registrationOpenAt: row.registrationOpenAt?.toISOString() ?? null,
      registrationCloseAt: row.registrationCloseAt?.toISOString() ?? null,
      submittedAt: row.submittedAt?.toISOString() ?? null,
      approvedBy: row.approvedBy,
      approvedAt: row.approvedAt?.toISOString() ?? null,
      publishedAt: row.publishedAt?.toISOString() ?? null,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }

  private toChangeRequestEntity(
    row: ProjectChangeRequestOrmEntity,
  ): ProjectChangeRequestEntity {
    return {
      id: row.id,
      code: row.code,
      projectId: row.projectId,
      projectCode: row.projectCode,
      projectTitle: row.projectTitle,
      companyName: row.companyName,
      enterpriseUserId: row.enterpriseUserId,
      requestType: row.requestType,
      status: row.status,
      reason: row.reason,
      impactSummary: row.impactSummary,
      proposedDeliverables: row.proposedDeliverables,
      proposedBudgetAmount:
        row.proposedBudgetAmount !== null
          ? Number(row.proposedBudgetAmount)
          : null,
      proposedDurationWeeks: row.proposedDurationWeeks,
      proposedMaxTeamSize: row.proposedMaxTeamSize,
      financialSettlementNote: row.financialSettlementNote,
      reviewedBy: row.reviewedBy,
      reviewNote: row.reviewNote,
      reviewedAt: row.reviewedAt?.toISOString() ?? null,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }
}
