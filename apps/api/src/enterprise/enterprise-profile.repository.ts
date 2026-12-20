import { Injectable, Optional } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'crypto';
import { Repository } from 'typeorm';
import { EnterpriseProfileOrmEntity } from '../database/entities/enterprise.entities';
import {
  EnterpriseProfileEntity,
  EnterpriseVerificationStatus,
  UpsertEnterpriseProfileDto,
} from './enterprise-profile.types';

@Injectable()
export class EnterpriseProfileRepository {
  private readonly profilesById = new Map<string, EnterpriseProfileEntity>();
  private sequence = 1;

  constructor(
    @Optional()
    @InjectRepository(EnterpriseProfileOrmEntity)
    private readonly ormRepo?: Repository<EnterpriseProfileOrmEntity>,
  ) {}

  async findById(id: string): Promise<EnterpriseProfileEntity | null> {
    if (!this.ormRepo) {
      return this.profilesById.get(id) ?? null;
    }
    const row = await this.ormRepo.findOne({ where: { id } });
    return row ? this.toEntity(row) : null;
  }

  async findByOwnerUserId(
    ownerUserId: string,
  ): Promise<EnterpriseProfileEntity | null> {
    if (!this.ormRepo) {
      for (const profile of this.profilesById.values()) {
        if (profile.ownerUserId === ownerUserId) {
          return profile;
        }
      }
      return null;
    }
    const row = await this.ormRepo.findOne({ where: { ownerUserId } });
    return row ? this.toEntity(row) : null;
  }

  async findByTaxCode(taxCode: string): Promise<EnterpriseProfileEntity | null> {
    const normalized = taxCode.trim();
    if (!this.ormRepo) {
      for (const profile of this.profilesById.values()) {
        if (profile.taxCode === normalized) {
          return profile;
        }
      }
      return null;
    }
    const row = await this.ormRepo.findOne({ where: { taxCode: normalized } });
    return row ? this.toEntity(row) : null;
  }

  async findAll(): Promise<EnterpriseProfileEntity[]> {
    if (!this.ormRepo) {
      return Array.from(this.profilesById.values());
    }
    const rows = await this.ormRepo.find({ order: { createdAt: 'DESC' } });
    return rows.map((row) => this.toEntity(row));
  }

  async create(
    ownerUserId: string,
    dto: UpsertEnterpriseProfileDto,
  ): Promise<EnterpriseProfileEntity> {
    if (!this.ormRepo) {
      const now = new Date().toISOString();
      const id = `ent-profile-${this.sequence++}`;
      const entity: EnterpriseProfileEntity = {
        id,
        ownerUserId,
        companyName: dto.companyName.trim(),
        taxCode: dto.taxCode.trim(),
        industry: dto.industry.trim(),
        address: dto.address.trim(),
        website: dto.website?.trim() || '',
        description: dto.description?.trim() || '',
        representativeName: dto.representativeName.trim(),
        contactEmail: dto.contactEmail.trim().toLowerCase(),
        contactPhone: dto.contactPhone.trim(),
        verificationStatus: EnterpriseVerificationStatus.PENDING_VERIFICATION,
        verifiedBy: null,
        verifiedAt: null,
        verificationNote: null,
        createdAt: now,
        updatedAt: now,
      };
      this.profilesById.set(id, entity);
      return entity;
    }

    const saved = await this.ormRepo.save(
      this.ormRepo.create({
        id: randomUUID(),
        ownerUserId,
        companyName: dto.companyName.trim(),
        taxCode: dto.taxCode.trim(),
        industry: dto.industry.trim(),
        address: dto.address.trim(),
        website: dto.website?.trim() || '',
        description: dto.description?.trim() || '',
        representativeName: dto.representativeName.trim(),
        contactEmail: dto.contactEmail.trim().toLowerCase(),
        contactPhone: dto.contactPhone.trim(),
        verificationStatus: EnterpriseVerificationStatus.PENDING_VERIFICATION,
        verifiedBy: null,
        verifiedAt: null,
        verificationNote: null,
      }),
    );
    return this.toEntity(saved);
  }

  async update(
    id: string,
    dto: Partial<UpsertEnterpriseProfileDto>,
  ): Promise<EnterpriseProfileEntity | null> {
    if (!this.ormRepo) {
      const existing = this.profilesById.get(id);
      if (!existing) return null;

      const nextCompanyName =
          dto.companyName !== undefined
            ? dto.companyName.trim()
            : existing.companyName;
        const nextTaxCode =
          dto.taxCode !== undefined ? dto.taxCode.trim() : existing.taxCode;
        const nextRepresentative =
          dto.representativeName !== undefined
            ? dto.representativeName.trim()
            : existing.representativeName;
        const legalIdentityChanged =
          nextCompanyName !== existing.companyName ||
          nextTaxCode !== existing.taxCode ||
          nextRepresentative !== existing.representativeName;
        const mustResetKyc =
          existing.verificationStatus === EnterpriseVerificationStatus.REJECTED ||
          (existing.verificationStatus === EnterpriseVerificationStatus.VERIFIED &&
            legalIdentityChanged);
        const updated: EnterpriseProfileEntity = {
          ...existing,
          companyName: nextCompanyName,
          taxCode: nextTaxCode,
          industry:
            dto.industry !== undefined ? dto.industry.trim() : existing.industry,
          address:
            dto.address !== undefined ? dto.address.trim() : existing.address,
          website:
            dto.website !== undefined ? dto.website.trim() : existing.website,
          description:
            dto.description !== undefined
              ? dto.description.trim()
              : existing.description,
          representativeName: nextRepresentative,
          contactEmail:
            dto.contactEmail !== undefined
              ? dto.contactEmail.trim().toLowerCase()
              : existing.contactEmail,
          contactPhone:
            dto.contactPhone !== undefined
              ? dto.contactPhone.trim()
              : existing.contactPhone,
          verificationStatus: mustResetKyc
            ? EnterpriseVerificationStatus.PENDING_VERIFICATION
            : existing.verificationStatus,
          verifiedBy: mustResetKyc ? null : existing.verifiedBy,
          verifiedAt: mustResetKyc ? null : existing.verifiedAt,
          verificationNote: mustResetKyc ? null : existing.verificationNote,
          updatedAt: new Date().toISOString(),
        };
        this.profilesById.set(id, updated);
        return updated;
      }

      const existing = await this.ormRepo.findOne({ where: { id } });
      if (!existing) return null;
      const prevCompanyName = existing.companyName;
      const prevTaxCode = existing.taxCode;
      const prevRepresentative = existing.representativeName;
      if (dto.companyName !== undefined) existing.companyName = dto.companyName.trim();
      if (dto.taxCode !== undefined) existing.taxCode = dto.taxCode.trim();
      if (dto.industry !== undefined) existing.industry = dto.industry.trim();
      if (dto.address !== undefined) existing.address = dto.address.trim();
      if (dto.website !== undefined) existing.website = dto.website.trim();
      if (dto.description !== undefined) existing.description = dto.description.trim();
      if (dto.representativeName !== undefined) {
        existing.representativeName = dto.representativeName.trim();
      }
      if (dto.contactEmail !== undefined) {
        existing.contactEmail = dto.contactEmail.trim().toLowerCase();
      }
      if (dto.contactPhone !== undefined) {
        existing.contactPhone = dto.contactPhone.trim();
      }
      const legalIdentityChanged =
        existing.companyName !== prevCompanyName ||
        existing.taxCode !== prevTaxCode ||
        existing.representativeName !== prevRepresentative;
      if (
        existing.verificationStatus === EnterpriseVerificationStatus.REJECTED ||
        (existing.verificationStatus === EnterpriseVerificationStatus.VERIFIED &&
          legalIdentityChanged)
      ) {
        existing.verificationStatus = EnterpriseVerificationStatus.PENDING_VERIFICATION;
        existing.verifiedBy = null;
        existing.verifiedAt = null;
        existing.verificationNote = null;
      }
      const saved = await this.ormRepo.save(existing);
      return this.toEntity(saved);
  }

  async updateVerification(
    id: string,
    status:
      | EnterpriseVerificationStatus.VERIFIED
      | EnterpriseVerificationStatus.REJECTED,
    actorId: string,
    note?: string,
  ): Promise<EnterpriseProfileEntity | null> {
    if (!this.ormRepo) {
      const existing = this.profilesById.get(id);
      if (!existing) return null;

      const now = new Date().toISOString();
      const updated: EnterpriseProfileEntity = {
        ...existing,
        verificationStatus: status,
        verifiedBy: actorId,
        verifiedAt: now,
        verificationNote: note?.trim() || null,
        updatedAt: now,
      };
      this.profilesById.set(id, updated);
      return updated;
    }

    const existing = await this.ormRepo.findOne({ where: { id } });
    if (!existing) return null;
    existing.verificationStatus = status;
    existing.verifiedBy = actorId;
    existing.verifiedAt = new Date();
    existing.verificationNote = note?.trim() || null;
    const saved = await this.ormRepo.save(existing);
    return this.toEntity(saved);
  }

  clearAll(): void {
    this.profilesById.clear();
    this.sequence = 1;
  }

  private toEntity(row: EnterpriseProfileOrmEntity): EnterpriseProfileEntity {
    return {
      id: row.id,
      ownerUserId: row.ownerUserId,
      companyName: row.companyName,
      taxCode: row.taxCode,
      industry: row.industry,
      address: row.address,
      website: row.website ?? '',
      description: row.description ?? '',
      representativeName: row.representativeName,
      contactEmail: row.contactEmail,
      contactPhone: row.contactPhone,
      verificationStatus: row.verificationStatus,
      verifiedBy: row.verifiedBy,
      verifiedAt: row.verifiedAt?.toISOString() ?? null,
      verificationNote: row.verificationNote,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }
}
