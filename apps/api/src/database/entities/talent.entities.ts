import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { PortfolioItem } from '../../talent/talent-profile.types';
import { UserOrmEntity } from './auth.entities';

@Entity('talent_profiles')
export class TalentProfileOrmEntity {
  @PrimaryColumn({ name: 'user_id', type: 'uuid' })
  userId!: string;

  @ManyToOne(() => UserOrmEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user?: UserOrmEntity;

  @Column({ type: 'varchar', length: 255 })
  email!: string;

  @Column({ name: 'avatar_file_id', type: 'uuid', nullable: true })
  avatarFileId!: string | null;

  @Index({ unique: true })
  @Column({ name: 'student_id', type: 'varchar', length: 64, unique: true })
  studentId!: string;

  @Column({ name: 'full_name', type: 'varchar', length: 160 })
  fullName!: string;

  @Column({ type: 'varchar', length: 160, nullable: true })
  faculty!: string | null;

  @Column({ type: 'varchar', length: 160, nullable: true })
  major!: string | null;

  @Column({ type: 'varchar', length: 80, nullable: true })
  cohort!: string | null;

  @Column({ type: 'text', nullable: true })
  bio!: string | null;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  skills!: string[];

  @Column({ type: 'jsonb', default: () => "'[]'" })
  certifications!: string[];

  @Column({ name: 'portfolio_items', type: 'jsonb', default: () => "'[]'" })
  portfolioItems!: PortfolioItem[];

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
