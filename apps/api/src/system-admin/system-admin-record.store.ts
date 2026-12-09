import { Injectable, Optional } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'crypto';
import { Repository } from 'typeorm';
import { SystemAdminRecordOrmEntity } from '../database/entities/system-admin.entities';

@Injectable()
export class SystemAdminRecordStore {
  constructor(
    @Optional()
    @InjectRepository(SystemAdminRecordOrmEntity)
    private readonly ormRepo?: Repository<SystemAdminRecordOrmEntity>,
  ) {}

  get isDatabaseBacked(): boolean {
    return Boolean(this.ormRepo);
  }

  async append<T extends object>(kind: string, payload: T): Promise<void> {
    if (!this.ormRepo) return;
    await this.ormRepo.save(
      this.ormRepo.create({
        id: randomUUID(),
        kind,
        payload: payload as unknown as Record<string, unknown>,
      }),
    );
  }

  async listByKind<T>(kind: string): Promise<T[]> {
    if (!this.ormRepo) return [];
    const rows = await this.ormRepo.find({
      where: { kind },
      order: { createdAt: 'ASC' },
    });
    return rows.map((row) => row.payload as unknown as T);
  }

  async countByKind(kind: string): Promise<number> {
    if (!this.ormRepo) return 0;
    return this.ormRepo.count({ where: { kind } });
  }
}
