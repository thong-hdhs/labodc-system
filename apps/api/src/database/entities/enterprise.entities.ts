import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { EnterpriseVerificationStatus } from '../../enterprise/enterprise-profile.types';
import { UserOrmEntity } from './auth.entities';

@Entity('enterprise_profiles')
export class EnterpriseProfileOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index({ unique: true })
  @Column({ name: 'owner_user_id', type: 'uuid', unique: true })
  ownerUserId!: string;

  @ManyToOne(() => UserOrmEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'owner_user_id' })
  ownerUser?: UserOrmEntity;

  @Column({ name: 'company_name', type: 'varchar', length: 255 })
  companyName!: string;

  @Index({ unique: true })
  @Column({ name: 'tax_code', type: 'varchar', length: 30, unique: true })
  taxCode!: string;

  @Column({ type: 'varchar', length: 150 })
  industry!: string;

  @Column({ type: 'text' })
  address!: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  website!: string | null;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ name: 'representative_name', type: 'varchar', length: 150 })
  representativeName!: string;

  @Column({ name: 'contact_email', type: 'varchar', length: 255 })
  contactEmail!: string;

  @Column({ name: 'contact_phone', type: 'varchar', length: 30 })
  contactPhone!: string;

  @Column({
    name: 'verification_status',
    type: 'varchar',
    length: 32,
    default: EnterpriseVerificationStatus.PENDING_VERIFICATION,
  })
  verificationStatus!: EnterpriseVerificationStatus;

  @Column({ name: 'verified_by', type: 'uuid', nullable: true })
  verifiedBy!: string | null;

  @Column({ name: 'verified_at', type: 'timestamptz', nullable: true })
  verifiedAt!: Date | null;

  @Column({ name: 'verification_note', type: 'text', nullable: true })
  verificationNote!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
