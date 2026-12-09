import { Injectable, NotFoundException, Optional } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import {
  FileAccessHistoryOrmEntity,
  FileAssetOrmEntity,
} from '../database/entities/files.entities';
import { FileAsset } from './file.types';

export const FILE_REPOSITORY = Symbol('FILE_REPOSITORY');

export interface FileRepository {
  create(asset: FileAsset): Promise<FileAsset>;
  findById(id: string): Promise<FileAsset | null>;
  findByOwner(
    ownerUserId: string,
    categories?: FileAsset['category'][],
  ): Promise<FileAsset[]>;
  findByTask(taskId: string): Promise<FileAsset[]>;
  findByReport(reportId: string): Promise<FileAsset[]>;
  markUploaded(
    id: string,
    actualBytes: number,
    format: string,
    actorUserId: string,
  ): Promise<FileAsset>;
  recordDownloadUrlIssued(id: string, actorUserId: string): Promise<void>;
}

@Injectable()
export class PostgresFileRepository implements FileRepository {
  private readonly fallback = new InMemoryFileRepository();

  constructor(
    @Optional()
    @InjectRepository(FileAssetOrmEntity)
    private readonly assetRepo?: Repository<FileAssetOrmEntity>,
    @Optional()
    @InjectRepository(FileAccessHistoryOrmEntity)
    private readonly historyRepo?: Repository<FileAccessHistoryOrmEntity>,
  ) {}

  async create(asset: FileAsset): Promise<FileAsset> {
    if (!this.assetRepo) return this.fallback.create(asset);

    const saved = await this.assetRepo.save(
      this.assetRepo.create({
        id: asset.id,
        ownerUserId: asset.ownerUserId,
        category: asset.category,
        fileName: asset.fileName,
        mimeType: asset.mimeType,
        sizeBytes: asset.sizeBytes,
        taskId: asset.taskId,
        reportId: asset.reportId,
        projectId: asset.projectId,
        teamId: asset.teamId,
        publicId: asset.publicId,
        resourceType: asset.resourceType,
        format: asset.format,
        status: asset.status,
        uploadedAt: asset.uploadedAt ? new Date(asset.uploadedAt) : null,
      }),
    );
    return this.toAsset(saved);
  }

  async findById(id: string): Promise<FileAsset | null> {
    if (!this.assetRepo) return this.fallback.findById(id);
    const row = await this.assetRepo.findOne({ where: { id } });
    return row ? this.toAsset(row) : null;
  }

  async findByOwner(
    ownerUserId: string,
    categories?: FileAsset['category'][],
  ): Promise<FileAsset[]> {
    if (!this.assetRepo) return this.fallback.findByOwner(ownerUserId, categories);
    const rows = await this.assetRepo.find({
      where: categories?.length
        ? {
            ownerUserId,
            category: In(categories),
            status: 'UPLOADED',
          }
        : {
            ownerUserId,
            status: 'UPLOADED',
          },
      order: { createdAt: 'DESC' },
    });
    return rows.map((row) => this.toAsset(row));
  }

  async findByTask(taskId: string): Promise<FileAsset[]> {
    if (!this.assetRepo) return this.fallback.findByTask(taskId);
    const rows = await this.assetRepo.find({
      where: { taskId, status: 'UPLOADED' },
      order: { createdAt: 'DESC' },
    });
    return rows.map((row) => this.toAsset(row));
  }

  async findByReport(reportId: string): Promise<FileAsset[]> {
    if (!this.assetRepo) return this.fallback.findByReport(reportId);
    const rows = await this.assetRepo.find({
      where: { reportId, status: 'UPLOADED' },
      order: { createdAt: 'DESC' },
    });
    return rows.map((row) => this.toAsset(row));
  }

  async markUploaded(
    id: string,
    actualBytes: number,
    format: string,
    actorUserId: string,
  ): Promise<FileAsset> {
    if (!this.assetRepo || !this.historyRepo) {
      return this.fallback.markUploaded(id, actualBytes, format, actorUserId);
    }

    const existing = await this.assetRepo.findOne({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Không tìm thấy tệp.');
    }
    if (existing.status === 'UPLOADED') {
      return this.toAsset(existing);
    }
    existing.sizeBytes = actualBytes;
    existing.format = format;
    existing.status = 'UPLOADED';
    existing.uploadedAt = new Date();

    const saved = await this.assetRepo.save(existing);
    await this.historyRepo.save(
      this.historyRepo.create({
        fileId: id,
        actorUserId,
        action: 'UPLOAD_COMPLETED',
      }),
    );
    return this.toAsset(saved);
  }

  async recordDownloadUrlIssued(id: string, actorUserId: string): Promise<void> {
    if (!this.historyRepo) {
      return this.fallback.recordDownloadUrlIssued(id, actorUserId);
    }
    await this.historyRepo.save(
      this.historyRepo.create({
        fileId: id,
        actorUserId,
        action: 'DOWNLOAD_URL_ISSUED',
      }),
    );
  }

  private toAsset(row: FileAssetOrmEntity): FileAsset {
    return {
      id: row.id,
      ownerUserId: row.ownerUserId,
      category: row.category,
      fileName: row.fileName,
      mimeType: row.mimeType,
      sizeBytes: Number(row.sizeBytes),
      taskId: row.taskId,
      reportId: row.reportId,
      projectId: row.projectId,
      teamId: row.teamId,
      publicId: row.publicId,
      resourceType: row.resourceType,
      format: row.format,
      status: row.status,
      createdAt: row.createdAt.toISOString(),
      uploadedAt: row.uploadedAt?.toISOString() ?? null,
    };
  }
}

@Injectable()
export class InMemoryFileRepository implements FileRepository {
  private readonly assets = new Map<string, FileAsset>();
  private readonly accessEvents = new Map<
    string,
    Array<{
      actorUserId: string;
      action: 'UPLOAD_COMPLETED' | 'DOWNLOAD_URL_ISSUED';
      createdAt: string;
    }>
  >();

  async create(asset: FileAsset): Promise<FileAsset> {
    this.assets.set(asset.id, { ...asset });
    return { ...asset };
  }

  async findById(id: string): Promise<FileAsset | null> {
    const asset = this.assets.get(id);
    return asset ? { ...asset } : null;
  }

  async findByOwner(
    ownerUserId: string,
    categories?: FileAsset['category'][],
  ): Promise<FileAsset[]> {
    return [...this.assets.values()]
      .filter(
        (asset) =>
          asset.ownerUserId === ownerUserId &&
          asset.status === 'UPLOADED' &&
          (!categories?.length || categories.includes(asset.category)),
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((asset) => ({ ...asset }));
  }

  async findByTask(taskId: string): Promise<FileAsset[]> {
    return [...this.assets.values()]
      .filter((asset) => asset.taskId === taskId && asset.status === 'UPLOADED')
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((asset) => ({ ...asset }));
  }

  async findByReport(reportId: string): Promise<FileAsset[]> {
    return [...this.assets.values()]
      .filter(
        (asset) => asset.reportId === reportId && asset.status === 'UPLOADED',
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((asset) => ({ ...asset }));
  }

  async markUploaded(
    id: string,
    actualBytes: number,
    format: string,
    actorUserId: string,
  ): Promise<FileAsset> {
    const existing = this.assets.get(id);
    if (!existing) {
      throw new NotFoundException('Không tìm thấy tệp.');
    }
    if (existing.status === 'UPLOADED') {
      return { ...existing };
    }
    const updated: FileAsset = {
      ...existing,
      sizeBytes: actualBytes,
      format,
      status: 'UPLOADED',
      uploadedAt: new Date().toISOString(),
    };
    this.assets.set(id, updated);
    this.appendAccessEvent(id, actorUserId, 'UPLOAD_COMPLETED');
    return { ...updated };
  }

  async recordDownloadUrlIssued(id: string, actorUserId: string): Promise<void> {
    this.appendAccessEvent(id, actorUserId, 'DOWNLOAD_URL_ISSUED');
  }

  getAccessHistory(id: string) {
    return [...(this.accessEvents.get(id) ?? [])];
  }

  clearAll(): void {
    this.assets.clear();
    this.accessEvents.clear();
  }

  private appendAccessEvent(
    fileId: string,
    actorUserId: string,
    action: 'UPLOAD_COMPLETED' | 'DOWNLOAD_URL_ISSUED',
  ): void {
    const events = this.accessEvents.get(fileId) ?? [];
    events.push({
      actorUserId,
      action,
      createdAt: new Date().toISOString(),
    });
    this.accessEvents.set(fileId, events);
  }
}
