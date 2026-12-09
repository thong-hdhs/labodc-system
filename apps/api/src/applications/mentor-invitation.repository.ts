import { ConflictException, Injectable, Optional } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'crypto';
import { Repository } from 'typeorm';
import { MentorInvitationOrmEntity } from '../database/entities/applications.entities';
import {
  MentorInvitationEntity,
  MentorInvitationStatus,
} from './application.types';

@Injectable()
export class MentorInvitationRepository {
  private readonly invitationsById = new Map<string, MentorInvitationEntity>();

  constructor(
    @Optional()
    @InjectRepository(MentorInvitationOrmEntity)
    private readonly ormRepo?: Repository<MentorInvitationOrmEntity>,
  ) {}

  async create(
    projectId: string,
    mentorUserId: string,
    invitedBy: string,
  ): Promise<MentorInvitationEntity> {
    if (await this.findPendingByProject(projectId)) {
      throw new ConflictException({
        code: 'PENDING_MENTOR_INVITATION_EXISTS',
        message: 'Dự án đang có một lời mời Mentor chờ phản hồi.',
      });
    }

    if (!this.ormRepo) {
      const invitation: MentorInvitationEntity = {
        id: randomUUID(),
        projectId,
        mentorUserId,
        invitedBy,
        status: MentorInvitationStatus.PENDING,
        createdAt: new Date().toISOString(),
        respondedAt: null,
      };
      this.invitationsById.set(invitation.id, invitation);
      return invitation;
    }

    const saved = await this.ormRepo.save(
      this.ormRepo.create({
        id: randomUUID(),
        projectId,
        mentorUserId,
        invitedBy,
        status: MentorInvitationStatus.PENDING,
        respondedAt: null,
      }),
    );
    return this.toEntity(saved);
  }

  async findById(id: string): Promise<MentorInvitationEntity | null> {
    if (!this.ormRepo) {
      return this.invitationsById.get(id) ?? null;
    }
    const row = await this.ormRepo.findOne({ where: { id } });
    return row ? this.toEntity(row) : null;
  }

  async findByMentor(mentorUserId: string): Promise<MentorInvitationEntity[]> {
    if (!this.ormRepo) {
      return [...this.invitationsById.values()]
        .filter((invitation) => invitation.mentorUserId === mentorUserId)
        .sort((left, right) => right.createdAt.localeCompare(left.createdAt));
    }
    const rows = await this.ormRepo.find({
      where: { mentorUserId },
      order: { createdAt: 'DESC' },
    });
    return rows.map((row) => this.toEntity(row));
  }

  async findPendingByProject(
    projectId: string,
  ): Promise<MentorInvitationEntity | null> {
    if (!this.ormRepo) {
      return (
        [...this.invitationsById.values()].find(
          (invitation) =>
            invitation.projectId === projectId &&
            invitation.status === MentorInvitationStatus.PENDING,
        ) ?? null
      );
    }
    const row = await this.ormRepo.findOne({
      where: { projectId, status: MentorInvitationStatus.PENDING },
    });
    return row ? this.toEntity(row) : null;
  }

  async respond(
    invitation: MentorInvitationEntity,
    status: MentorInvitationStatus.ACCEPTED | MentorInvitationStatus.DECLINED,
  ): Promise<MentorInvitationEntity> {
    if (invitation.status !== MentorInvitationStatus.PENDING) {
      throw new ConflictException({
        code: 'MENTOR_INVITATION_ALREADY_RESPONDED',
        message: 'Lời mời này đã được phản hồi.',
      });
    }

    if (!this.ormRepo) {
      const updated: MentorInvitationEntity = {
        ...invitation,
        status,
        respondedAt: new Date().toISOString(),
      };
      this.invitationsById.set(invitation.id, updated);
      return updated;
    }

    const now = new Date();
    await this.ormRepo.update(
      { id: invitation.id },
      { status, respondedAt: now },
    );
    const row = await this.ormRepo.findOneByOrFail({ id: invitation.id });
    return this.toEntity(row);
  }

  clearAll(): void {
    this.invitationsById.clear();
  }

  private toEntity(row: MentorInvitationOrmEntity): MentorInvitationEntity {
    return {
      id: row.id,
      projectId: row.projectId,
      mentorUserId: row.mentorUserId,
      invitedBy: row.invitedBy,
      status: row.status,
      createdAt: row.createdAt.toISOString(),
      respondedAt: row.respondedAt?.toISOString() ?? null,
    };
  }
}
