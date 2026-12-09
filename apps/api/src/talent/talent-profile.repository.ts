import { Injectable, Optional } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TalentProfileOrmEntity } from '../database/entities/talent.entities';
import {
  PortfolioItem,
  TalentProfile,
  UpdateTalentProfileInput,
} from './talent-profile.types';

export const TALENT_PROFILE_REPOSITORY = Symbol('TALENT_PROFILE_REPOSITORY');

export interface TalentProfileRepository {
  findByUserId(userId: string): Promise<TalentProfile | null>;
  findByStudentId(studentId: string): Promise<TalentProfile | null>;
  save(
    userId: string,
    email: string,
    input: UpdateTalentProfileInput,
  ): Promise<TalentProfile>;
  addPortfolioItem(
    userId: string,
    item: PortfolioItem,
  ): Promise<TalentProfile | null>;
  setAvatarFileId(
    userId: string,
    fileId: string,
  ): Promise<TalentProfile | null>;
}

@Injectable()
export class PostgresTalentProfileRepository implements TalentProfileRepository {
  private readonly memoryProfiles = new Map<string, TalentProfile>();

  constructor(
    @Optional()
    @InjectRepository(TalentProfileOrmEntity)
    private readonly ormRepo?: Repository<TalentProfileOrmEntity>,
  ) {}

  async findByUserId(userId: string): Promise<TalentProfile | null> {
    if (!this.ormRepo) {
      return this.memoryProfiles.get(userId) ?? null;
    }
    const row = await this.ormRepo.findOne({ where: { userId } });
    return row ? this.toProfile(row) : null;
  }

  async findByStudentId(studentId: string): Promise<TalentProfile | null> {
    if (!this.ormRepo) {
      return (
        [...this.memoryProfiles.values()].find(
          (profile) => profile.studentId === studentId,
        ) ?? null
      );
    }
    const row = await this.ormRepo.findOne({ where: { studentId } });
    return row ? this.toProfile(row) : null;
  }

  async save(
    userId: string,
    email: string,
    input: UpdateTalentProfileInput,
  ): Promise<TalentProfile> {
    if (!this.ormRepo) {
      const existing = this.memoryProfiles.get(userId);
      const now = new Date().toISOString();
      const profile: TalentProfile = {
        userId,
        email,
        avatarFileId: existing?.avatarFileId ?? null,
        studentId: input.studentId,
        fullName: input.fullName,
        faculty: input.faculty ?? null,
        major: input.major ?? null,
        cohort: input.cohort ?? null,
        bio: input.bio ?? null,
        skills: input.skills ?? [],
        certifications: input.certifications ?? [],
        portfolioItems: existing?.portfolioItems ?? [],
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      };
      this.memoryProfiles.set(userId, profile);
      return profile;
    }

    const existing = await this.ormRepo.findOne({ where: { userId } });
    const entity = this.ormRepo.create({
      userId,
      email,
      avatarFileId: existing?.avatarFileId ?? null,
      studentId: input.studentId,
      fullName: input.fullName,
      faculty: input.faculty ?? null,
      major: input.major ?? null,
      cohort: input.cohort ?? null,
      bio: input.bio ?? null,
      skills: input.skills ?? [],
      certifications: input.certifications ?? [],
      portfolioItems: existing?.portfolioItems ?? [],
    });
    await this.ormRepo.save(entity);
    const reloaded = await this.ormRepo.findOneByOrFail({ userId });
    return this.toProfile(reloaded);
  }

  async addPortfolioItem(
    userId: string,
    item: PortfolioItem,
  ): Promise<TalentProfile | null> {
    if (!this.ormRepo) {
      const existing = this.memoryProfiles.get(userId);
      if (!existing) return null;
      if (existing.portfolioItems.some((entry) => entry.id === item.id)) {
        return existing;
      }
      const updated: TalentProfile = {
        ...existing,
        portfolioItems: [...existing.portfolioItems, item],
        updatedAt: new Date().toISOString(),
      };
      this.memoryProfiles.set(userId, updated);
      return updated;
    }

    const existing = await this.ormRepo.findOne({ where: { userId } });
    if (!existing) return null;
    if (!existing.portfolioItems.some((entry) => entry.id === item.id)) {
      existing.portfolioItems = [...existing.portfolioItems, item];
    }
    const saved = await this.ormRepo.save(existing);
    return this.toProfile(saved);
  }

  async setAvatarFileId(
    userId: string,
    fileId: string,
  ): Promise<TalentProfile | null> {
    if (!this.ormRepo) {
      const existing = this.memoryProfiles.get(userId);
      if (!existing) return null;
      const updated: TalentProfile = {
        ...existing,
        avatarFileId: fileId,
        updatedAt: new Date().toISOString(),
      };
      this.memoryProfiles.set(userId, updated);
      return updated;
    }

    const existing = await this.ormRepo.findOne({ where: { userId } });
    if (!existing) return null;
    existing.avatarFileId = fileId;
    const saved = await this.ormRepo.save(existing);
    return this.toProfile(saved);
  }

  private toProfile(row: TalentProfileOrmEntity): TalentProfile {
    return {
      userId: row.userId,
      email: row.email,
      avatarFileId: row.avatarFileId ?? null,
      studentId: row.studentId,
      fullName: row.fullName,
      faculty: row.faculty,
      major: row.major,
      cohort: row.cohort,
      bio: row.bio,
      skills: row.skills ?? [],
      certifications: row.certifications ?? [],
      portfolioItems: row.portfolioItems ?? [],
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }
}

export function isProfileStudentIdConflict(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) return false;
  const candidate = error as {
    code?: string;
    constraint?: string;
    driverError?: { code?: string; constraint?: string };
  };
  const code = candidate.driverError?.code ?? candidate.code;
  return code === '23505';
}
