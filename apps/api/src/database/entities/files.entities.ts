import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryColumn,
  PrimaryGeneratedColumn,
} from 'typeorm';
import {
  FileAssetStatus,
  FileCategory,
  FileResourceType,
} from '../../files/file.types';
import { bigintNumberTransformer } from '../typeorm-transformers';

@Entity('file_assets')
export class FileAssetOrmEntity {
  @PrimaryColumn({ type: 'uuid' })
  id!: string;

  @Index()
  @Column({ name: 'owner_user_id', type: 'uuid' })
  ownerUserId!: string;

  @Column({ type: 'varchar', length: 24 })
  category!: FileCategory;

  @Column({ name: 'file_name', type: 'varchar', length: 255 })
  fileName!: string;

  @Column({ name: 'mime_type', type: 'varchar', length: 120 })
  mimeType!: string;

  @Column({
    name: 'size_bytes',
    type: 'bigint',
    transformer: bigintNumberTransformer,
  })
  sizeBytes!: number;

  @Index()
  @Column({ name: 'task_id', type: 'uuid', nullable: true })
  taskId!: string | null;

  @Index()
  @Column({ name: 'report_id', type: 'uuid', nullable: true })
  reportId!: string | null;

  @Column({ name: 'project_id', type: 'uuid', nullable: true })
  projectId!: string | null;

  @Column({ name: 'team_id', type: 'uuid', nullable: true })
  teamId!: string | null;

  @Index({ unique: true })
  @Column({ name: 'cloudinary_public_id', type: 'text', unique: true })
  publicId!: string;

  @Column({ name: 'resource_type', type: 'varchar', length: 16 })
  resourceType!: FileResourceType;

  @Column({ type: 'varchar', length: 16 })
  format!: string;

  @Column({ type: 'varchar', length: 24, default: 'PENDING_UPLOAD' })
  status!: FileAssetStatus;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @Column({ name: 'uploaded_at', type: 'timestamptz', nullable: true })
  uploadedAt!: Date | null;
}

@Entity('file_access_history')
export class FileAccessHistoryOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ name: 'file_id', type: 'uuid' })
  fileId!: string;

  @Column({ name: 'actor_user_id', type: 'uuid' })
  actorUserId!: string;

  @Column({ type: 'varchar', length: 32 })
  action!: 'UPLOAD_COMPLETED' | 'DOWNLOAD_URL_ISSUED';

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
