import { ConflictException, Injectable, Optional } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'crypto';
import { Repository } from 'typeorm';
import {
  TeamAuditEventOrmEntity,
  TeamOrmEntity,
} from '../database/entities/teams.entities';
import {
  TeamAuditEvent,
  TeamEntity,
  TeamMemberEntity,
} from './team.types';

@Injectable()
export class TeamRepository {
  private readonly teams = new Map<string, TeamEntity>();
  private readonly history = new Map<string, TeamAuditEvent[]>();

  constructor(
    @Optional()
    @InjectRepository(TeamOrmEntity)
    private readonly teamRepo?: Repository<TeamOrmEntity>,
    @Optional()
    @InjectRepository(TeamAuditEventOrmEntity)
    private readonly auditRepo?: Repository<TeamAuditEventOrmEntity>,
  ) {}

  async create(
    projectId: string,
    createdBy: string,
    members: TeamMemberEntity[],
  ): Promise<TeamEntity> {
    if (await this.findByProject(projectId)) {
      throw new ConflictException({
        code: 'PROJECT_TEAM_ALREADY_EXISTS',
        message: 'Dự án đã có Team.',
      });
    }

    if (!this.teamRepo) {
      const now = new Date().toISOString();
      const team: TeamEntity = {
        id: randomUUID(),
        projectId,
        status: 'FORMING',
        createdBy,
        createdAt: now,
        updatedAt: now,
        members: [...members],
      };
      this.teams.set(team.id, team);
      await this.appendEvent(team, createdBy, 'TEAM_CREATED', null, null);
      for (const member of members) {
        await this.appendEvent(
          team,
          createdBy,
          'MEMBER_ADDED',
          member.userId,
          null,
        );
      }
      return team;
    }

    const saved = await this.teamRepo.save(
      this.teamRepo.create({
        id: randomUUID(),
        projectId,
        status: 'FORMING',
        createdBy,
        members: [...members],
      }),
    );
    const team = this.toEntity(saved);
    await this.appendEvent(team, createdBy, 'TEAM_CREATED', null, null);
    for (const member of members) {
      await this.appendEvent(
        team,
        createdBy,
        'MEMBER_ADDED',
        member.userId,
        null,
      );
    }
    return team;
  }

  async findById(teamId: string): Promise<TeamEntity | null> {
    if (!this.teamRepo) {
      return this.teams.get(teamId) ?? null;
    }
    const row = await this.teamRepo.findOne({ where: { id: teamId } });
    return row ? this.toEntity(row) : null;
  }

  async findByProject(projectId: string): Promise<TeamEntity | null> {
    if (!this.teamRepo) {
      return (
        [...this.teams.values()].find((team) => team.projectId === projectId) ??
        null
      );
    }
    const row = await this.teamRepo.findOne({ where: { projectId } });
    return row ? this.toEntity(row) : null;
  }

  async findByMember(userId: string): Promise<TeamEntity | null> {
    if (!this.teamRepo) {
      return (
        [...this.teams.values()].find((team) =>
          team.members.some((member) => member.userId === userId),
        ) ?? null
      );
    }
    const row = await this.teamRepo
      .createQueryBuilder('team')
      .where('team.members @> :memberJson::jsonb', {
        memberJson: JSON.stringify([{ userId }]),
      })
      .getOne();
    return row ? this.toEntity(row) : null;
  }

  async addMember(
    team: TeamEntity,
    member: TeamMemberEntity,
    actorUserId: string,
  ): Promise<TeamEntity> {
    if (team.members.some((existing) => existing.userId === member.userId)) {
      throw new ConflictException({
        code: 'TEAM_MEMBER_ALREADY_EXISTS',
        message: 'Thành viên đã thuộc Team này.',
      });
    }

    if (!this.teamRepo) {
      const updated = {
        ...team,
        updatedAt: new Date().toISOString(),
        members: [...team.members, member],
      };
      this.teams.set(team.id, updated);
      await this.appendEvent(
        updated,
        actorUserId,
        'MEMBER_ADDED',
        member.userId,
        null,
      );
      return updated;
    }

    const row = await this.teamRepo.findOneByOrFail({ id: team.id });
    row.members = [...row.members, member];
    const saved = await this.teamRepo.save(row);
    const updated = this.toEntity(saved);
    await this.appendEvent(
      updated,
      actorUserId,
      'MEMBER_ADDED',
      member.userId,
      null,
    );
    return updated;
  }

  async removeMember(
    team: TeamEntity,
    userId: string,
    actorUserId: string,
  ): Promise<TeamEntity> {
    const member = team.members.find((item) => item.userId === userId);
    if (!member) {
      throw new ConflictException({
        code: 'TEAM_MEMBER_NOT_FOUND',
        message: 'Thành viên không thuộc Team này.',
      });
    }

    if (!this.teamRepo) {
      const updated = {
        ...team,
        updatedAt: new Date().toISOString(),
        members: team.members.filter((item) => item.userId !== userId),
      };
      this.teams.set(team.id, updated);
      await this.appendEvent(updated, actorUserId, 'MEMBER_REMOVED', userId, null);
      return updated;
    }

    const row = await this.teamRepo.findOneByOrFail({ id: team.id });
    row.members = row.members.filter((item) => item.userId !== userId);
    const saved = await this.teamRepo.save(row);
    const updated = this.toEntity(saved);
    await this.appendEvent(updated, actorUserId, 'MEMBER_REMOVED', userId, null);
    return updated;
  }

  async appointLeader(
    team: TeamEntity,
    userId: string,
    actorUserId: string,
  ): Promise<TeamEntity> {
    const selected = team.members.find((member) => member.userId === userId);
    if (!selected) {
      throw new ConflictException({
        code: 'TEAM_LEADER_MUST_BE_MEMBER',
        message: 'Leader phải là thành viên hiện tại của Team.',
      });
    }
    const previousLeader = team.members.find(
      (member) => member.role === 'LEADER',
    );
    const nextMembers = team.members.map((member) => ({
      ...member,
      role: (member.userId === userId ? 'LEADER' : 'MEMBER') as
        | 'LEADER'
        | 'MEMBER',
    }));

    if (!this.teamRepo) {
      const updated: TeamEntity = {
        ...team,
        status: 'ACTIVE',
        updatedAt: new Date().toISOString(),
        members: nextMembers,
      };
      this.teams.set(team.id, updated);
      await this.appendEvent(
        updated,
        actorUserId,
        'LEADER_APPOINTED',
        userId,
        previousLeader?.userId ?? null,
      );
      return updated;
    }

    const row = await this.teamRepo.findOneByOrFail({ id: team.id });
    row.status = 'ACTIVE';
    row.members = nextMembers;
    const saved = await this.teamRepo.save(row);
    const updated = this.toEntity(saved);
    await this.appendEvent(
      updated,
      actorUserId,
      'LEADER_APPOINTED',
      userId,
      previousLeader?.userId ?? null,
    );
    return updated;
  }

  async getHistory(teamId: string): Promise<TeamAuditEvent[]> {
    if (!this.auditRepo) {
      return [...(this.history.get(teamId) ?? [])];
    }
    const rows = await this.auditRepo.find({
      where: { teamId },
      order: { createdAt: 'ASC' },
    });
    return rows.map((row) => ({
      id: row.id,
      teamId: row.teamId,
      actorUserId: row.actorUserId,
      action: row.action,
      subjectUserId: row.subjectUserId,
      previousUserId: row.previousUserId,
      createdAt: row.createdAt.toISOString(),
    }));
  }

  clearAll(): void {
    this.teams.clear();
    this.history.clear();
  }

  private async appendEvent(
    team: TeamEntity,
    actorUserId: string,
    action: TeamAuditEvent['action'],
    subjectUserId: string | null,
    previousUserId: string | null,
  ): Promise<void> {
    if (!this.auditRepo) {
      const events = this.history.get(team.id) ?? [];
      events.push({
        id: randomUUID(),
        teamId: team.id,
        actorUserId,
        action,
        subjectUserId,
        previousUserId,
        createdAt: new Date().toISOString(),
      });
      this.history.set(team.id, events);
      return;
    }

    await this.auditRepo.save(
      this.auditRepo.create({
        id: randomUUID(),
        teamId: team.id,
        actorUserId,
        action,
        subjectUserId,
        previousUserId,
      }),
    );
  }

  private toEntity(row: TeamOrmEntity): TeamEntity {
    return {
      id: row.id,
      projectId: row.projectId,
      status: row.status,
      createdBy: row.createdBy,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
      members: row.members ?? [],
    };
  }
}
