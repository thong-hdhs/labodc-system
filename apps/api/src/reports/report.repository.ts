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
  ContributionRecordOrmEntity,
  ProgressReportOrmEntity,
  ReportStateEventOrmEntity,
  TalentEvaluationOrmEntity,
  TeamAllocationProposalOrmEntity,
} from '../database/entities/reports.entities';
import {
  AllocationProposalStatus,
  ContributionRecord,
  CreateContributionInput,
  CreateEvaluationInput,
  EvaluationEvent,
  ProgressReport,
  ReportContentInput,
  ReportStateEvent,
  ReportStatus,
  TalentEvaluation,
  TeamAllocationProposal,
  TeamAllocationProposalEvent,
  TeamAllocationProposalInput,
} from './report.types';

@Injectable()
export class ReportRepository {
  private readonly reports = new Map<string, ProgressReport>();
  private readonly reportEvents = new Map<string, ReportStateEvent[]>();
  private readonly evaluations = new Map<string, TalentEvaluation>();
  private readonly contributions = new Map<string, ContributionRecord>();
  private readonly allocationProposals = new Map<string, TeamAllocationProposal>();

  constructor(
    @Optional()
    @InjectRepository(ProgressReportOrmEntity)
    private readonly reportRepo?: Repository<ProgressReportOrmEntity>,
    @Optional()
    @InjectRepository(ReportStateEventOrmEntity)
    private readonly reportEventRepo?: Repository<ReportStateEventOrmEntity>,
    @Optional()
    @InjectRepository(TalentEvaluationOrmEntity)
    private readonly evaluationRepo?: Repository<TalentEvaluationOrmEntity>,
    @Optional()
    @InjectRepository(ContributionRecordOrmEntity)
    private readonly contributionRepo?: Repository<ContributionRecordOrmEntity>,
    @Optional()
    @InjectRepository(TeamAllocationProposalOrmEntity)
    private readonly allocationRepo?: Repository<TeamAllocationProposalOrmEntity>,
  ) {}

  async createReport(
    projectId: string,
    teamId: string | null,
    authorUserId: string,
    authorRole: ProgressReport['authorRole'],
    input: ReportContentInput,
  ): Promise<ProgressReport> {
    const now = new Date().toISOString();
    const initialRevision = {
      version: 1,
      content: {
        periodType: input.periodType,
        periodStart: input.periodStart,
        periodEnd: input.periodEnd,
        summary: input.summary,
        progress: input.progress,
        blockers: input.blockers,
        nextSteps: input.nextSteps,
      },
      updatedBy: authorUserId,
      updatedAt: now,
    };

    if (!this.reportRepo) {
      const report: ProgressReport = {
        id: randomUUID(),
        projectId,
        teamId,
        authorUserId,
        authorRole,
        periodType: input.periodType,
        periodStart: input.periodStart,
        periodEnd: input.periodEnd,
        summary: input.summary,
        progress: input.progress,
        blockers: input.blockers,
        nextSteps: input.nextSteps,
        status: 'DRAFT',
        version: 1,
        reviewerUserId: null,
        reviewNote: null,
        createdAt: now,
        updatedAt: now,
        revisions: [initialRevision],
      };
      this.reports.set(report.id, report);
      await this.appendReportEvent(
        report.id,
        authorUserId,
        'CREATED',
        null,
        'DRAFT',
        null,
      );
      return this.cloneReport(report);
    }

    const saved = await this.reportRepo.save(
      this.reportRepo.create({
        id: randomUUID(),
        projectId,
        teamId,
        authorUserId,
        authorRole,
        periodType: input.periodType,
        periodStart: input.periodStart,
        periodEnd: input.periodEnd,
        summary: input.summary,
        progress: input.progress,
        blockers: input.blockers,
        nextSteps: input.nextSteps,
        status: 'DRAFT',
        version: 1,
        reviewerUserId: null,
        reviewNote: null,
        revisions: [initialRevision],
      }),
    );
    await this.appendReportEvent(
      saved.id,
      authorUserId,
      'CREATED',
      null,
      'DRAFT',
      null,
    );
    return this.toReport(saved);
  }

  async findReportById(id: string): Promise<ProgressReport | null> {
    if (!this.reportRepo) {
      const report = this.reports.get(id);
      return report ? this.cloneReport(report) : null;
    }
    const row = await this.reportRepo.findOne({ where: { id } });
    return row ? this.toReport(row) : null;
  }

  async findReportsByProject(projectId: string): Promise<ProgressReport[]> {
    if (!this.reportRepo) {
      return [...this.reports.values()]
        .filter((report) => report.projectId === projectId)
        .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))
        .map((report) => this.cloneReport(report));
    }
    const rows = await this.reportRepo.find({
      where: { projectId },
      order: { updatedAt: 'DESC' },
    });
    return rows.map((row) => this.toReport(row));
  }

  async findAllReports(): Promise<ProgressReport[]> {
    if (!this.reportRepo) {
      return [...this.reports.values()]
        .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))
        .map((report) => this.cloneReport(report));
    }
    const rows = await this.reportRepo.find({ order: { updatedAt: 'DESC' } });
    return rows.map((row) => this.toReport(row));
  }

  async updateReport(
    reportId: string,
    actorUserId: string,
    input: ReportContentInput,
  ): Promise<ProgressReport> {
    const existing = await this.requireReport(reportId);
    if (!['DRAFT', 'CHANGES_REQUESTED'].includes(existing.status)) {
      throw new ConflictException(
        'Chỉ có thể sửa báo cáo nháp hoặc bị yêu cầu chỉnh sửa.',
      );
    }

    const now = new Date().toISOString();
    const nextVersion = existing.version + 1;
    const nextRevision = {
      version: nextVersion,
      content: {
        periodType: input.periodType,
        periodStart: input.periodStart,
        periodEnd: input.periodEnd,
        summary: input.summary,
        progress: input.progress,
        blockers: input.blockers,
        nextSteps: input.nextSteps,
      },
      updatedBy: actorUserId,
      updatedAt: now,
    };

    if (!this.reportRepo) {
      const updated: ProgressReport = {
        ...existing,
        periodType: input.periodType,
        periodStart: input.periodStart,
        periodEnd: input.periodEnd,
        summary: input.summary,
        progress: input.progress,
        blockers: input.blockers,
        nextSteps: input.nextSteps,
        version: nextVersion,
        reviewNote:
          existing.status === 'CHANGES_REQUESTED' ? existing.reviewNote : null,
        updatedAt: now,
        revisions: [...existing.revisions, nextRevision],
      };
      this.reports.set(reportId, updated);
      await this.appendReportEvent(
        updated.id,
        actorUserId,
        'UPDATED',
        existing.status,
        existing.status,
        null,
      );
      return this.cloneReport(updated);
    }

    const row = await this.reportRepo.findOneByOrFail({ id: reportId });
    row.periodType = input.periodType;
    row.periodStart = input.periodStart;
    row.periodEnd = input.periodEnd;
    row.summary = input.summary;
    row.progress = input.progress;
    row.blockers = input.blockers;
    row.nextSteps = input.nextSteps;
    row.version = nextVersion;
    row.reviewNote =
      existing.status === 'CHANGES_REQUESTED' ? existing.reviewNote : null;
    row.revisions = [...existing.revisions, nextRevision];
    const saved = await this.reportRepo.save(row);
    await this.appendReportEvent(
      saved.id,
      actorUserId,
      'UPDATED',
      existing.status,
      existing.status,
      null,
    );
    return this.toReport(saved);
  }

  async transitionReport(
    reportId: string,
    actorUserId: string,
    action: ReportStateEvent['action'],
    toStatus: ReportStatus,
    note: string | null,
    reviewerUserId?: string | null,
  ): Promise<ProgressReport> {
    const existing = await this.requireReport(reportId);
    const nextReviewNote =
      action === 'CHANGES_REQUESTED'
        ? note
        : action === 'RESUBMITTED' || action === 'APPROVED'
          ? null
          : existing.reviewNote;
    const nextReviewerUserId =
      reviewerUserId === undefined
        ? action === 'RESUBMITTED'
          ? null
          : existing.reviewerUserId
        : reviewerUserId;

    if (!this.reportRepo) {
      const updated: ProgressReport = {
        ...existing,
        status: toStatus,
        reviewNote: nextReviewNote,
        reviewerUserId: nextReviewerUserId,
        updatedAt: new Date().toISOString(),
      };
      this.reports.set(reportId, updated);
      await this.appendReportEvent(
        updated.id,
        actorUserId,
        action,
        existing.status,
        toStatus,
        note,
      );
      return this.cloneReport(updated);
    }

    const row = await this.reportRepo.findOneByOrFail({ id: reportId });
    row.status = toStatus;
    row.reviewNote = nextReviewNote;
    row.reviewerUserId = nextReviewerUserId;
    const saved = await this.reportRepo.save(row);
    await this.appendReportEvent(
      saved.id,
      actorUserId,
      action,
      existing.status,
      toStatus,
      note,
    );
    return this.toReport(saved);
  }

  async createEvaluation(
    projectId: string,
    teamId: string,
    mentorUserId: string,
    input: CreateEvaluationInput,
  ): Promise<TalentEvaluation> {
    if (!this.evaluationRepo) {
      const evaluation: TalentEvaluation = {
        id: randomUUID(),
        projectId,
        teamId,
        subjectUserId: input.subjectUserId,
        mentorUserId,
        periodStart: input.periodStart,
        periodEnd: input.periodEnd,
        criteria: input.criteria.map((criterion) => ({ ...criterion })),
        overallFeedback: input.overallFeedback,
        status: 'EVALUATION_DRAFT',
        createdAt: new Date().toISOString(),
        finalizedAt: null,
        candidateAcknowledgedAt: null,
        candidateFeedback: null,
        candidateFeedbackAt: null,
        events: [],
      };
      this.evaluations.set(evaluation.id, evaluation);
      return this.cloneEvaluation(evaluation);
    }

    const saved = await this.evaluationRepo.save(
      this.evaluationRepo.create({
        id: randomUUID(),
        projectId,
        teamId,
        subjectUserId: input.subjectUserId,
        mentorUserId,
        periodStart: input.periodStart,
        periodEnd: input.periodEnd,
        criteria: input.criteria.map((criterion) => ({ ...criterion })),
        overallFeedback: input.overallFeedback,
        status: 'EVALUATION_DRAFT',
        finalizedAt: null,
        candidateAcknowledgedAt: null,
        candidateFeedback: null,
        candidateFeedbackAt: null,
        events: [],
      }),
    );
    return this.toEvaluation(saved);
  }

  async findEvaluationById(id: string): Promise<TalentEvaluation | null> {
    if (!this.evaluationRepo) {
      const evaluation = this.evaluations.get(id);
      return evaluation ? this.cloneEvaluation(evaluation) : null;
    }
    const row = await this.evaluationRepo.findOne({ where: { id } });
    return row ? this.toEvaluation(row) : null;
  }

  async findEvaluationsByProject(
    projectId: string,
  ): Promise<TalentEvaluation[]> {
    if (!this.evaluationRepo) {
      return [...this.evaluations.values()]
        .filter((evaluation) => evaluation.projectId === projectId)
        .sort((left, right) => right.createdAt.localeCompare(left.createdAt))
        .map((evaluation) => this.cloneEvaluation(evaluation));
    }
    const rows = await this.evaluationRepo.find({
      where: { projectId },
      order: { createdAt: 'DESC' },
    });
    return rows.map((row) => this.toEvaluation(row));
  }

  async findAllEvaluations(): Promise<TalentEvaluation[]> {
    if (!this.evaluationRepo) {
      return [...this.evaluations.values()]
        .sort((left, right) => right.createdAt.localeCompare(left.createdAt))
        .map((evaluation) => this.cloneEvaluation(evaluation));
    }
    const rows = await this.evaluationRepo.find({ order: { createdAt: 'DESC' } });
    return rows.map((row) => this.toEvaluation(row));
  }

  async finalizeEvaluation(
    id: string,
    actorUserId: string,
  ): Promise<TalentEvaluation> {
    const evaluation = await this.requireEvaluation(id);
    if (evaluation.status !== 'EVALUATION_DRAFT') {
      throw new ConflictException('Đánh giá đã chốt và không thể sửa.');
    }
    const event: EvaluationEvent = {
      id: randomUUID(),
      actorUserId,
      action: 'FINALIZED',
      createdAt: new Date().toISOString(),
    };
    const nextEvents = [...evaluation.events, event];

    if (!this.evaluationRepo) {
      const finalized: TalentEvaluation = {
        ...evaluation,
        status: 'EVALUATION_FINAL',
        finalizedAt: event.createdAt,
        events: nextEvents,
      };
      this.evaluations.set(id, finalized);
      return this.cloneEvaluation(finalized);
    }

    const row = await this.evaluationRepo.findOneByOrFail({ id });
    row.status = 'EVALUATION_FINAL';
    row.finalizedAt = new Date(event.createdAt);
    row.events = nextEvents;
    const saved = await this.evaluationRepo.save(row);
    return this.toEvaluation(saved);
  }

  async acknowledgeEvaluation(
    id: string,
    actorUserId: string,
  ): Promise<TalentEvaluation> {
    const evaluation = await this.requireEvaluation(id);
    if (evaluation.candidateAcknowledgedAt) {
      return this.cloneEvaluation(evaluation);
    }
    const event: EvaluationEvent = {
      id: randomUUID(),
      actorUserId,
      action: 'CANDIDATE_ACKNOWLEDGED',
      createdAt: new Date().toISOString(),
    };
    const nextEvents = [...evaluation.events, event];

    if (!this.evaluationRepo) {
      const acknowledged: TalentEvaluation = {
        ...evaluation,
        candidateAcknowledgedAt: event.createdAt,
        events: nextEvents,
      };
      this.evaluations.set(id, acknowledged);
      return this.cloneEvaluation(acknowledged);
    }

    const row = await this.evaluationRepo.findOneByOrFail({ id });
    row.candidateAcknowledgedAt = new Date(event.createdAt);
    row.events = nextEvents;
    const saved = await this.evaluationRepo.save(row);
    return this.toEvaluation(saved);
  }

  async submitEvaluationFeedback(
    id: string,
    actorUserId: string,
    feedback: string,
  ): Promise<TalentEvaluation> {
    const evaluation = await this.requireEvaluation(id);
    if (evaluation.candidateFeedbackAt) {
      throw new ConflictException(
        'Bạn đã gửi phản hồi cho đánh giá này; không thể gửi trùng.',
      );
    }
    const event: EvaluationEvent = {
      id: randomUUID(),
      actorUserId,
      action: 'CANDIDATE_FEEDBACK_SUBMITTED',
      createdAt: new Date().toISOString(),
    };
    const nextEvents = [...evaluation.events, event];

    if (!this.evaluationRepo) {
      const updated: TalentEvaluation = {
        ...evaluation,
        candidateFeedback: feedback,
        candidateFeedbackAt: event.createdAt,
        events: nextEvents,
      };
      this.evaluations.set(id, updated);
      return this.cloneEvaluation(updated);
    }

    const row = await this.evaluationRepo.findOneByOrFail({ id });
    row.candidateFeedback = feedback;
    row.candidateFeedbackAt = new Date(event.createdAt);
    row.events = nextEvents;
    const saved = await this.evaluationRepo.save(row);
    return this.toEvaluation(saved);
  }

  async createContribution(
    projectId: string,
    teamId: string,
    recordedBy: string,
    input: CreateContributionInput,
  ): Promise<ContributionRecord> {
    if (!this.contributionRepo) {
      const record: ContributionRecord = {
        id: randomUUID(),
        projectId,
        teamId,
        userId: input.userId,
        recordedBy,
        periodStart: input.periodStart,
        periodEnd: input.periodEnd,
        description: input.description,
        createdAt: new Date().toISOString(),
      };
      this.contributions.set(record.id, record);
      return { ...record };
    }

    const saved = await this.contributionRepo.save(
      this.contributionRepo.create({
        id: randomUUID(),
        projectId,
        teamId,
        userId: input.userId,
        recordedBy,
        periodStart: input.periodStart,
        periodEnd: input.periodEnd,
        description: input.description,
      }),
    );
    return {
      id: saved.id,
      projectId: saved.projectId,
      teamId: saved.teamId,
      userId: saved.userId,
      recordedBy: saved.recordedBy,
      periodStart: saved.periodStart,
      periodEnd: saved.periodEnd,
      description: saved.description,
      createdAt: saved.createdAt.toISOString(),
    };
  }

  async findContributionsByProject(
    projectId: string,
  ): Promise<ContributionRecord[]> {
    if (!this.contributionRepo) {
      return [...this.contributions.values()]
        .filter((record) => record.projectId === projectId)
        .sort((left, right) => right.createdAt.localeCompare(left.createdAt))
        .map((record) => ({ ...record }));
    }
    const rows = await this.contributionRepo.find({
      where: { projectId },
      order: { createdAt: 'DESC' },
    });
    return rows.map((row) => ({
      id: row.id,
      projectId: row.projectId,
      teamId: row.teamId,
      userId: row.userId,
      recordedBy: row.recordedBy,
      periodStart: row.periodStart,
      periodEnd: row.periodEnd,
      description: row.description,
      createdAt: row.createdAt.toISOString(),
    }));
  }

  async findAllContributions(): Promise<ContributionRecord[]> {
    if (!this.contributionRepo) {
      return [...this.contributions.values()]
        .sort((left, right) => right.createdAt.localeCompare(left.createdAt))
        .map((record) => ({ ...record }));
    }
    const rows = await this.contributionRepo.find({
      order: { createdAt: 'DESC' },
    });
    return rows.map((row) => ({
      id: row.id,
      projectId: row.projectId,
      teamId: row.teamId,
      userId: row.userId,
      recordedBy: row.recordedBy,
      periodStart: row.periodStart,
      periodEnd: row.periodEnd,
      description: row.description,
      createdAt: row.createdAt.toISOString(),
    }));
  }

  async createAllocationProposal(
    projectId: string,
    teamId: string,
    proposerUserId: string,
    reviewerUserId: string,
    teamUpdatedAt: string,
    memberUserIds: string[],
    input: TeamAllocationProposalInput,
  ): Promise<TeamAllocationProposal> {
    const existing = await this.findAllocationProposalByTeamAndPeriod(
      teamId,
      input.periodStart,
      input.periodEnd,
    );
    if (existing) {
      throw new ConflictException(
        'Đã có đề xuất phân bổ cho Team trong kỳ trùng hoặc giao nhau; hãy cập nhật đề xuất hiện có.',
      );
    }

    const now = new Date().toISOString();
    const initialEvent: TeamAllocationProposalEvent = {
      id: randomUUID(),
      actorUserId: proposerUserId,
      action: 'CREATED',
      fromStatus: null,
      toStatus: 'PENDING',
      note: null,
      createdAt: now,
    };

    if (!this.allocationRepo) {
      const proposal: TeamAllocationProposal = {
        id: randomUUID(),
        projectId,
        teamId,
        proposerUserId,
        reviewerUserId,
        teamUpdatedAt,
        periodStart: input.periodStart,
        periodEnd: input.periodEnd,
        allocations: input.allocations.map((allocation) => ({ ...allocation })),
        memberUserIds: [...memberUserIds].sort(),
        rationale: input.rationale.trim(),
        status: 'PENDING',
        reviewNote: null,
        createdAt: now,
        updatedAt: now,
        events: [initialEvent],
      };
      this.allocationProposals.set(proposal.id, proposal);
      return this.cloneAllocationProposal(proposal);
    }

    const saved = await this.allocationRepo.save(
      this.allocationRepo.create({
        id: randomUUID(),
        projectId,
        teamId,
        proposerUserId,
        reviewerUserId,
        teamUpdatedAt,
        periodStart: input.periodStart,
        periodEnd: input.periodEnd,
        allocations: input.allocations.map((allocation) => ({ ...allocation })),
        memberUserIds: [...memberUserIds].sort(),
        rationale: input.rationale.trim(),
        status: 'PENDING',
        reviewNote: null,
        events: [initialEvent],
      }),
    );
    return this.toAllocationProposal(saved);
  }

  async findAllocationProposalById(
    id: string,
  ): Promise<TeamAllocationProposal | null> {
    if (!this.allocationRepo) {
      const proposal = this.allocationProposals.get(id);
      return proposal ? this.cloneAllocationProposal(proposal) : null;
    }
    const row = await this.allocationRepo.findOne({ where: { id } });
    return row ? this.toAllocationProposal(row) : null;
  }

  async findAllocationProposalsByTeam(
    teamId: string,
  ): Promise<TeamAllocationProposal[]> {
    if (!this.allocationRepo) {
      return [...this.allocationProposals.values()]
        .filter((proposal) => proposal.teamId === teamId)
        .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))
        .map((proposal) => this.cloneAllocationProposal(proposal));
    }
    const rows = await this.allocationRepo.find({
      where: { teamId },
      order: { updatedAt: 'DESC' },
    });
    return rows.map((row) => this.toAllocationProposal(row));
  }

  async findAllocationProposalByTeamAndPeriod(
    teamId: string,
    periodStart: string,
    periodEnd: string,
  ): Promise<TeamAllocationProposal | null> {
    const list = await this.findAllocationProposalsByTeam(teamId);
    const proposal = list.find(
      (item) => item.periodStart <= periodEnd && item.periodEnd >= periodStart,
    );
    return proposal ?? null;
  }

  async updateAllocationProposal(
    id: string,
    actorUserId: string,
    reviewerUserId: string,
    teamUpdatedAt: string,
    memberUserIds: string[],
    input: TeamAllocationProposalInput,
  ): Promise<TeamAllocationProposal> {
    const existing = await this.requireAllocationProposal(id);
    if (!['PENDING', 'CHANGES_REQUESTED'].includes(existing.status)) {
      throw new ConflictException('Đề xuất đã duyệt và không thể sửa.');
    }
    const duplicate = await this.findAllocationProposalByTeamAndPeriod(
      existing.teamId,
      input.periodStart,
      input.periodEnd,
    );
    if (duplicate && duplicate.id !== id) {
      throw new ConflictException(
        'Đã có đề xuất phân bổ cho Team trong kỳ trùng hoặc giao nhau.',
      );
    }

    const fromStatus = existing.status;
    const event: TeamAllocationProposalEvent = {
      id: randomUUID(),
      actorUserId,
      action: 'UPDATED',
      fromStatus,
      toStatus: 'PENDING',
      note: null,
      createdAt: new Date().toISOString(),
    };
    const nextEvents = [...existing.events, event];

    if (!this.allocationRepo) {
      const proposal: TeamAllocationProposal = {
        ...existing,
        proposerUserId: actorUserId,
        reviewerUserId,
        teamUpdatedAt,
        periodStart: input.periodStart,
        periodEnd: input.periodEnd,
        allocations: input.allocations.map((allocation) => ({ ...allocation })),
        memberUserIds: [...memberUserIds].sort(),
        rationale: input.rationale.trim(),
        status: 'PENDING',
        reviewNote: null,
        updatedAt: event.createdAt,
        events: nextEvents,
      };
      this.allocationProposals.set(id, proposal);
      return this.cloneAllocationProposal(proposal);
    }

    const row = await this.allocationRepo.findOneByOrFail({ id });
    row.proposerUserId = actorUserId;
    row.reviewerUserId = reviewerUserId;
    row.teamUpdatedAt = teamUpdatedAt;
    row.periodStart = input.periodStart;
    row.periodEnd = input.periodEnd;
    row.allocations = input.allocations.map((allocation) => ({ ...allocation }));
    row.memberUserIds = [...memberUserIds].sort();
    row.rationale = input.rationale.trim();
    row.status = 'PENDING';
    row.reviewNote = null;
    row.events = nextEvents;
    const saved = await this.allocationRepo.save(row);
    return this.toAllocationProposal(saved);
  }

  async transitionAllocationProposal(
    id: string,
    actorUserId: string,
    action: 'APPROVED' | 'CHANGES_REQUESTED',
    status: AllocationProposalStatus,
    note: string | null,
  ): Promise<TeamAllocationProposal> {
    const existing = await this.requireAllocationProposal(id);
    if (existing.status !== 'PENDING') {
      throw new ConflictException('Chỉ đề xuất đang chờ mới được xử lý.');
    }
    const event: TeamAllocationProposalEvent = {
      id: randomUUID(),
      actorUserId,
      action,
      fromStatus: existing.status,
      toStatus: status,
      note,
      createdAt: new Date().toISOString(),
    };
    const nextEvents = [...existing.events, event];

    if (!this.allocationRepo) {
      const proposal: TeamAllocationProposal = {
        ...existing,
        status,
        reviewNote: status === 'CHANGES_REQUESTED' ? note : null,
        updatedAt: event.createdAt,
        events: nextEvents,
      };
      this.allocationProposals.set(id, proposal);
      return this.cloneAllocationProposal(proposal);
    }

    const row = await this.allocationRepo.findOneByOrFail({ id });
    row.status = status;
    row.reviewNote = status === 'CHANGES_REQUESTED' ? note : null;
    row.events = nextEvents;
    const saved = await this.allocationRepo.save(row);
    return this.toAllocationProposal(saved);
  }

  async getReportHistory(reportId: string): Promise<ReportStateEvent[]> {
    if (!this.reportEventRepo) {
      return (this.reportEvents.get(reportId) ?? []).map((event) => ({
        ...event,
      }));
    }
    const rows = await this.reportEventRepo.find({
      where: { reportId },
      order: { createdAt: 'ASC' },
    });
    return rows.map((row) => ({
      id: row.id,
      reportId: row.reportId,
      actorUserId: row.actorUserId,
      action: row.action,
      fromStatus: row.fromStatus,
      toStatus: row.toStatus,
      note: row.note,
      createdAt: row.createdAt.toISOString(),
    }));
  }

  clearAll(): void {
    this.reports.clear();
    this.reportEvents.clear();
    this.evaluations.clear();
    this.contributions.clear();
    this.allocationProposals.clear();
  }

  private async requireReport(id: string): Promise<ProgressReport> {
    const report = await this.findReportById(id);
    if (!report) throw new NotFoundException('Không tìm thấy báo cáo.');
    return report;
  }

  private async requireEvaluation(id: string): Promise<TalentEvaluation> {
    const evaluation = await this.findEvaluationById(id);
    if (!evaluation) throw new NotFoundException('Không tìm thấy đánh giá.');
    return evaluation;
  }

  private async requireAllocationProposal(
    id: string,
  ): Promise<TeamAllocationProposal> {
    const proposal = await this.findAllocationProposalById(id);
    if (!proposal) throw new NotFoundException('Không tìm thấy đề xuất phân bổ.');
    return proposal;
  }

  private async appendReportEvent(
    reportId: string,
    actorUserId: string,
    action: ReportStateEvent['action'],
    fromStatus: ReportStatus | null,
    toStatus: ReportStatus,
    note: string | null,
  ): Promise<void> {
    if (!this.reportEventRepo) {
      const events = this.reportEvents.get(reportId) ?? [];
      events.push({
        id: randomUUID(),
        reportId,
        actorUserId,
        action,
        fromStatus,
        toStatus,
        note,
        createdAt: new Date().toISOString(),
      });
      this.reportEvents.set(reportId, events);
      return;
    }

    await this.reportEventRepo.save(
      this.reportEventRepo.create({
        id: randomUUID(),
        reportId,
        actorUserId,
        action,
        fromStatus,
        toStatus,
        note,
      }),
    );
  }

  private toReport(row: ProgressReportOrmEntity): ProgressReport {
    return {
      id: row.id,
      projectId: row.projectId,
      teamId: row.teamId,
      authorUserId: row.authorUserId,
      authorRole: row.authorRole,
      periodType: row.periodType,
      periodStart: row.periodStart,
      periodEnd: row.periodEnd,
      summary: row.summary,
      progress: row.progress,
      blockers: row.blockers,
      nextSteps: row.nextSteps,
      status: row.status,
      version: row.version,
      reviewerUserId: row.reviewerUserId,
      reviewNote: row.reviewNote,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
      revisions: row.revisions ?? [],
    };
  }

  private toEvaluation(row: TalentEvaluationOrmEntity): TalentEvaluation {
    return {
      id: row.id,
      projectId: row.projectId,
      teamId: row.teamId,
      subjectUserId: row.subjectUserId,
      mentorUserId: row.mentorUserId,
      periodStart: row.periodStart,
      periodEnd: row.periodEnd,
      criteria: row.criteria ?? [],
      overallFeedback: row.overallFeedback,
      status: row.status,
      createdAt: row.createdAt.toISOString(),
      finalizedAt: row.finalizedAt?.toISOString() ?? null,
      candidateAcknowledgedAt: row.candidateAcknowledgedAt?.toISOString() ?? null,
      candidateFeedback: row.candidateFeedback,
      candidateFeedbackAt: row.candidateFeedbackAt?.toISOString() ?? null,
      events: row.events ?? [],
    };
  }

  private toAllocationProposal(
    row: TeamAllocationProposalOrmEntity,
  ): TeamAllocationProposal {
    return {
      id: row.id,
      projectId: row.projectId,
      teamId: row.teamId,
      proposerUserId: row.proposerUserId,
      reviewerUserId: row.reviewerUserId,
      teamUpdatedAt: row.teamUpdatedAt,
      periodStart: row.periodStart,
      periodEnd: row.periodEnd,
      allocations: row.allocations ?? [],
      memberUserIds: row.memberUserIds ?? [],
      rationale: row.rationale,
      status: row.status,
      reviewNote: row.reviewNote,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
      events: row.events ?? [],
    };
  }

  private cloneAllocationProposal(
    proposal: TeamAllocationProposal,
  ): TeamAllocationProposal {
    return {
      ...proposal,
      allocations: proposal.allocations.map((allocation) => ({ ...allocation })),
      memberUserIds: [...proposal.memberUserIds],
      events: proposal.events.map((event) => ({ ...event })),
    };
  }

  private cloneReport(report: ProgressReport): ProgressReport {
    return {
      ...report,
      revisions: report.revisions.map((revision) => ({
        ...revision,
        content: { ...revision.content },
      })),
    };
  }

  private cloneEvaluation(evaluation: TalentEvaluation): TalentEvaluation {
    return {
      ...evaluation,
      criteria: evaluation.criteria.map((criterion) => ({ ...criterion })),
      events: evaluation.events.map((event) => ({ ...event })),
    };
  }
}
