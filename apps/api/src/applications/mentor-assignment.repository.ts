import { Injectable, Optional } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'crypto';
import { Repository } from 'typeorm';
import {
  MentorAssignmentHistoryOrmEntity,
  MentorAssignmentOrmEntity,
} from '../database/entities/applications.entities';
import {
  MentorAssignmentHistoryEntity,
  MentorProjectAssignment,
} from './application.types';

@Injectable()
export class MentorAssignmentRepository {
  private readonly currentByProject = new Map<string, MentorProjectAssignment>();
  private readonly historyByProject = new Map<
    string,
    MentorAssignmentHistoryEntity[]
  >();

  constructor(
    @Optional()
    @InjectRepository(MentorAssignmentOrmEntity)
    private readonly assignmentRepo?: Repository<MentorAssignmentOrmEntity>,
    @Optional()
    @InjectRepository(MentorAssignmentHistoryOrmEntity)
    private readonly historyRepo?: Repository<MentorAssignmentHistoryOrmEntity>,
  ) {}

  async assign(
    projectId: string,
    mentorUserId: string,
    assignedBy: string,
  ): Promise<MentorProjectAssignment> {
    const existing = await this.findByProject(projectId);
    if (existing?.mentorUserId === mentorUserId) return existing;

    if (!this.assignmentRepo || !this.historyRepo) {
      const assignment: MentorProjectAssignment = {
        projectId,
        mentorUserId,
        assignedBy,
        assignedAt: new Date().toISOString(),
      };
      const history = this.historyByProject.get(projectId) ?? [];
      history.push({ ...assignment, id: randomUUID(), action: 'ASSIGNED' });
      this.historyByProject.set(projectId, history);
      this.currentByProject.set(projectId, assignment);
      return assignment;
    }

    const now = new Date();
    await this.assignmentRepo.save(
      this.assignmentRepo.create({
        projectId,
        mentorUserId,
        assignedBy,
        assignedAt: now,
      }),
    );
    await this.historyRepo.save(
      this.historyRepo.create({
        id: randomUUID(),
        projectId,
        mentorUserId,
        action: 'ASSIGNED',
        assignedBy,
        assignedAt: now,
      }),
    );
    return {
      projectId,
      mentorUserId,
      assignedBy,
      assignedAt: now.toISOString(),
    };
  }

  async unassign(projectId: string, unassignedBy: string): Promise<void> {
    const existing = await this.findByProject(projectId);
    if (!existing) return;

    if (!this.assignmentRepo || !this.historyRepo) {
      const history = this.historyByProject.get(projectId) ?? [];
      history.push({
        ...existing,
        id: randomUUID(),
        action: 'UNASSIGNED',
        assignedBy: unassignedBy,
        assignedAt: new Date().toISOString(),
      });
      this.historyByProject.set(projectId, history);
      this.currentByProject.delete(projectId);
      return;
    }

    await this.historyRepo.save(
      this.historyRepo.create({
        id: randomUUID(),
        projectId,
        mentorUserId: existing.mentorUserId,
        action: 'UNASSIGNED',
        assignedBy: unassignedBy,
        assignedAt: new Date(),
      }),
    );
    await this.assignmentRepo.delete({ projectId });
  }

  async findByProject(
    projectId: string,
  ): Promise<MentorProjectAssignment | null> {
    if (!this.assignmentRepo) {
      return this.currentByProject.get(projectId) ?? null;
    }
    const row = await this.assignmentRepo.findOne({ where: { projectId } });
    if (!row) return null;
    return {
      projectId: row.projectId,
      mentorUserId: row.mentorUserId,
      assignedBy: row.assignedBy,
      assignedAt: row.assignedAt.toISOString(),
    };
  }

  async findByMentor(mentorUserId: string): Promise<MentorProjectAssignment[]> {
    if (!this.assignmentRepo) {
      return [...this.currentByProject.values()].filter(
        (assignment) => assignment.mentorUserId === mentorUserId,
      );
    }
    const rows = await this.assignmentRepo.find({ where: { mentorUserId } });
    return rows.map((row) => ({
      projectId: row.projectId,
      mentorUserId: row.mentorUserId,
      assignedBy: row.assignedBy,
      assignedAt: row.assignedAt.toISOString(),
    }));
  }

  async getHistory(projectId: string): Promise<MentorAssignmentHistoryEntity[]> {
    if (!this.historyRepo) {
      return [...(this.historyByProject.get(projectId) ?? [])];
    }
    const rows = await this.historyRepo.find({
      where: { projectId },
      order: { assignedAt: 'ASC' },
    });
    return rows.map((row) => ({
      id: row.id,
      projectId: row.projectId,
      mentorUserId: row.mentorUserId,
      action: row.action,
      assignedBy: row.assignedBy,
      assignedAt: row.assignedAt.toISOString(),
    }));
  }

  clearAll(): void {
    this.currentByProject.clear();
    this.historyByProject.clear();
  }
}
