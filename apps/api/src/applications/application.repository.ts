import { ConflictException, Injectable, Optional } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'crypto';
import { In, Not, Repository } from 'typeorm';
import {
  ApplicationOrmEntity,
  ApplicationReviewEventOrmEntity,
  ApplicationStateHistoryOrmEntity,
} from '../database/entities/applications.entities';
import {
  ApplicationEntity,
  ApplicationReviewAction,
  ApplicationReviewEvent,
  ApplicationStateHistoryEntity,
  ApplicationStatus,
  InterviewOutcome,
} from './application.types';

const TERMINAL_STATUSES = [
  ApplicationStatus.ACCEPTED,
  ApplicationStatus.REJECTED,
  ApplicationStatus.WITHDRAWN,
];

@Injectable()
export class ApplicationRepository {
  private readonly applications = new Map<string, ApplicationEntity>();
  private readonly history = new Map<string, ApplicationStateHistoryEntity[]>();
  private readonly reviewEvents = new Map<string, ApplicationReviewEvent[]>();

  constructor(
    @Optional()
    @InjectRepository(ApplicationOrmEntity)
    private readonly appRepo?: Repository<ApplicationOrmEntity>,
    @Optional()
    @InjectRepository(ApplicationStateHistoryOrmEntity)
    private readonly historyRepo?: Repository<ApplicationStateHistoryOrmEntity>,
    @Optional()
    @InjectRepository(ApplicationReviewEventOrmEntity)
    private readonly reviewRepo?: Repository<ApplicationReviewEventOrmEntity>,
  ) {}

  async create(
    projectId: string,
    applicantUserId: string,
    coverLetter?: string | null,
  ): Promise<ApplicationEntity> {
    if (await this.findActive(projectId, applicantUserId)) {
      throw new ConflictException({
        code: 'ACTIVE_APPLICATION_EXISTS',
        message: 'Bạn đã có đơn đang xử lý cho dự án này.',
      });
    }

    const normalizedCoverLetter = coverLetter?.trim() || null;

    if (!this.appRepo) {
      const now = new Date().toISOString();
      const application: ApplicationEntity = {
        id: randomUUID(),
        projectId,
        applicantUserId,
        status: ApplicationStatus.SUBMITTED,
        coverLetter: normalizedCoverLetter,
        createdAt: now,
        updatedAt: now,
        withdrawnAt: null,
      };
      this.applications.set(application.id, application);
      await this.appendHistory(
        application,
        applicantUserId,
        null,
        ApplicationStatus.SUBMITTED,
        null,
      );
      return application;
    }

    const saved = await this.appRepo.save(
      this.appRepo.create({
        id: randomUUID(),
        projectId,
        applicantUserId,
        status: ApplicationStatus.SUBMITTED,
        coverLetter: normalizedCoverLetter,
        withdrawnAt: null,
      }),
    );
    const application = this.toEntity(saved);
    await this.appendHistory(
      application,
      applicantUserId,
      null,
      ApplicationStatus.SUBMITTED,
      null,
    );
    return application;
  }

  async findActive(
    projectId: string,
    applicantUserId: string,
  ): Promise<ApplicationEntity | null> {
    if (!this.appRepo) {
      for (const application of this.applications.values()) {
        if (
          application.projectId === projectId &&
          application.applicantUserId === applicantUserId &&
          !TERMINAL_STATUSES.includes(application.status)
        ) {
          return application;
        }
      }
      return null;
    }

    const row = await this.appRepo.findOne({
      where: {
        projectId,
        applicantUserId,
        status: Not(In(TERMINAL_STATUSES)),
      },
    });
    return row ? this.toEntity(row) : null;
  }

  async findById(id: string): Promise<ApplicationEntity | null> {
    if (!this.appRepo) {
      return this.applications.get(id) ?? null;
    }
    const row = await this.appRepo.findOne({ where: { id } });
    return row ? this.toEntity(row) : null;
  }

  async findByApplicant(
    applicantUserId: string,
  ): Promise<ApplicationEntity[]> {
    if (!this.appRepo) {
      return [...this.applications.values()]
        .filter((application) => application.applicantUserId === applicantUserId)
        .sort((left, right) => right.createdAt.localeCompare(left.createdAt));
    }
    const rows = await this.appRepo.find({
      where: { applicantUserId },
      order: { createdAt: 'DESC' },
    });
    return rows.map((row) => this.toEntity(row));
  }

  async findByProject(projectId: string): Promise<ApplicationEntity[]> {
    if (!this.appRepo) {
      return [...this.applications.values()]
        .filter((application) => application.projectId === projectId)
        .sort((left, right) => left.createdAt.localeCompare(right.createdAt));
    }
    const rows = await this.appRepo.find({
      where: { projectId },
      order: { createdAt: 'ASC' },
    });
    return rows.map((row) => this.toEntity(row));
  }

  async transition(
    application: ApplicationEntity,
    actorUserId: string,
    toStatus: ApplicationStatus,
  ): Promise<ApplicationEntity> {
    if (!this.appRepo) {
      const updated: ApplicationEntity = {
        ...application,
        status: toStatus,
        updatedAt: new Date().toISOString(),
      };
      this.applications.set(updated.id, updated);
      await this.appendHistory(
        updated,
        actorUserId,
        application.status,
        toStatus,
        null,
      );
      return updated;
    }

    await this.appRepo.update({ id: application.id }, { status: toStatus });
    const row = await this.appRepo.findOneByOrFail({ id: application.id });
    const updated = this.toEntity(row);
    await this.appendHistory(
      updated,
      actorUserId,
      application.status,
      toStatus,
      null,
    );
    return updated;
  }

  async appendReviewEvent(
    applicationId: string,
    actorUserId: string,
    action: ApplicationReviewAction,
    interviewOutcome: InterviewOutcome | null,
    internalNote: string | null,
  ): Promise<ApplicationReviewEvent> {
    if (!this.reviewRepo) {
      const event: ApplicationReviewEvent = {
        id: randomUUID(),
        applicationId,
        actorUserId,
        action,
        interviewOutcome,
        internalNote,
        createdAt: new Date().toISOString(),
      };
      const events = this.reviewEvents.get(applicationId) ?? [];
      events.push(event);
      this.reviewEvents.set(applicationId, events);
      return event;
    }

    const saved = await this.reviewRepo.save(
      this.reviewRepo.create({
        id: randomUUID(),
        applicationId,
        actorUserId,
        action,
        interviewOutcome,
        internalNote,
      }),
    );
    return {
      id: saved.id,
      applicationId: saved.applicationId,
      actorUserId: saved.actorUserId,
      action: saved.action,
      interviewOutcome: saved.interviewOutcome,
      internalNote: saved.internalNote,
      createdAt: saved.createdAt.toISOString(),
    };
  }

  async getReviewEvents(
    applicationId: string,
  ): Promise<ApplicationReviewEvent[]> {
    if (!this.reviewRepo) {
      return [...(this.reviewEvents.get(applicationId) ?? [])];
    }
    const rows = await this.reviewRepo.find({
      where: { applicationId },
      order: { createdAt: 'ASC' },
    });
    return rows.map((row) => ({
      id: row.id,
      applicationId: row.applicationId,
      actorUserId: row.actorUserId,
      action: row.action,
      interviewOutcome: row.interviewOutcome,
      internalNote: row.internalNote,
      createdAt: row.createdAt.toISOString(),
    }));
  }

  async withdraw(
    application: ApplicationEntity,
    actorUserId: string,
  ): Promise<ApplicationEntity> {
    if (application.applicantUserId !== actorUserId) {
      throw new ConflictException({
        code: 'APPLICATION_OWNER_MISMATCH',
        message: 'Chỉ chủ đơn mới được rút đơn ứng tuyển.',
      });
    }
    if (TERMINAL_STATUSES.includes(application.status)) {
      throw new ConflictException({
        code: 'APPLICATION_NOT_WITHDRAWABLE',
        message: `Không thể rút đơn ở trạng thái ${application.status}.`,
      });
    }

    if (!this.appRepo) {
      const now = new Date().toISOString();
      const updated: ApplicationEntity = {
        ...application,
        status: ApplicationStatus.WITHDRAWN,
        withdrawnAt: now,
        updatedAt: now,
      };
      this.applications.set(updated.id, updated);
      await this.appendHistory(
        updated,
        actorUserId,
        application.status,
        ApplicationStatus.WITHDRAWN,
        'Applicant withdrew before acceptance.',
      );
      return updated;
    }

    const now = new Date();
    await this.appRepo.update(
      { id: application.id },
      { status: ApplicationStatus.WITHDRAWN, withdrawnAt: now },
    );
    const row = await this.appRepo.findOneByOrFail({ id: application.id });
    const updated = this.toEntity(row);
    await this.appendHistory(
      updated,
      actorUserId,
      application.status,
      ApplicationStatus.WITHDRAWN,
      'Applicant withdrew before acceptance.',
    );
    return updated;
  }

  async getHistory(
    applicationId: string,
  ): Promise<ApplicationStateHistoryEntity[]> {
    if (!this.historyRepo) {
      return [...(this.history.get(applicationId) ?? [])];
    }
    const rows = await this.historyRepo.find({
      where: { applicationId },
      order: { createdAt: 'ASC' },
    });
    return rows.map((row) => ({
      id: row.id,
      applicationId: row.applicationId,
      actorUserId: row.actorUserId,
      fromStatus: row.fromStatus,
      toStatus: row.toStatus,
      reason: row.reason,
      createdAt: row.createdAt.toISOString(),
    }));
  }

  clearAll(): void {
    this.applications.clear();
    this.history.clear();
    this.reviewEvents.clear();
  }

  private async appendHistory(
    application: ApplicationEntity,
    actorUserId: string,
    fromStatus: ApplicationStatus | null,
    toStatus: ApplicationStatus,
    reason: string | null,
  ): Promise<void> {
    if (!this.historyRepo) {
      const events = this.history.get(application.id) ?? [];
      events.push({
        id: randomUUID(),
        applicationId: application.id,
        actorUserId,
        fromStatus,
        toStatus,
        reason,
        createdAt: application.updatedAt,
      });
      this.history.set(application.id, events);
      return;
    }

    await this.historyRepo.save(
      this.historyRepo.create({
        id: randomUUID(),
        applicationId: application.id,
        actorUserId,
        fromStatus,
        toStatus,
        reason,
      }),
    );
  }

  private toEntity(row: ApplicationOrmEntity): ApplicationEntity {
    return {
      id: row.id,
      projectId: row.projectId,
      applicantUserId: row.applicantUserId,
      status: row.status,
      coverLetter: row.coverLetter ?? null,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
      withdrawnAt: row.withdrawnAt?.toISOString() ?? null,
    };
  }
}
