import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  OnModuleInit,
  Optional,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';
import { Repository } from 'typeorm';
import {
  AuthTokensResponse,
  AuthUserDto,
  JwtPayload,
  UserRole,
  UserStatus,
} from '@labodc/shared-types';
import {
  AuthAuditLogOrmEntity,
  UserOrmEntity,
} from '../database/entities/auth.entities';

export interface UserEntity {
  id: string;
  email: string;
  passwordHash: string;
  fullName: string;
  role: UserRole;
  status: UserStatus;
  tokenVersion?: number;
}

export type VerifiedJwtPayload = JwtPayload & {
  iat?: number;
  tv?: number;
  jti?: string;
  tokenType?: 'access' | 'refresh';
};

export interface AuditLogEntry {
  id: string;
  actorId: string;
  actorRole: UserRole;
  action: string;
  entityType: string;
  ipAddress?: string;
  createdAt: Date;
}

export interface RegisterUserInput {
  email: string;
  password: string;
  fullName: string;
  role: UserRole;
}

const SELF_REGISTERABLE_ROLES = new Set<UserRole>([
  UserRole.TALENT,
  UserRole.ENTERPRISE,
  UserRole.MENTOR,
]);

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

@Injectable()
export class AuthService implements OnModuleInit {
  private users: Map<string, UserEntity> = new Map();
  private revokedUsersAt: Map<string, number> = new Map();
  private consumedRefreshJtis: Set<string> = new Set();
  private auditLogs: AuditLogEntry[] = [];

  constructor(
    private readonly jwtService: JwtService,
    @Optional()
    @InjectRepository(UserOrmEntity)
    private readonly userRepo?: Repository<UserOrmEntity>,
    @Optional()
    @InjectRepository(AuthAuditLogOrmEntity)
    private readonly auditRepo?: Repository<AuthAuditLogOrmEntity>,
  ) {}

  async onModuleInit(): Promise<void> {
    const shouldSeed =
      process.env.NODE_ENV === 'production'
        ? process.env.SEED_DEFAULT_USERS === 'true'
        : process.env.SEED_DEFAULT_USERS !== 'false';
    if (shouldSeed) {
      await this.seedDefaultUsers();
    }
  }

  async seedDefaultUsers(): Promise<void> {
    const defaultPass =
      process.env.INITIAL_SYSADMIN_PASSWORD || 'ChangeMe_LabOdc@2026!';
    const accounts: Array<Omit<UserEntity, 'passwordHash'>> = [
      {
        id: '00000000-0000-4000-8000-000000000001',
        email: 'sysadmin@labodc.uth.edu.vn',
        fullName: 'UTH System Administrator',
        role: UserRole.SYSTEM_ADMIN,
        status: UserStatus.ACTIVE,
      },
      {
        id: '00000000-0000-4000-8000-000000000002',
        email: 'labadmin@labodc.uth.edu.vn',
        fullName: 'Lab ODC Administrator',
        role: UserRole.LAB_ADMIN,
        status: UserStatus.ACTIVE,
      },
      {
        id: '00000000-0000-4000-8000-000000000003',
        email: 'enterprise@company.vn',
        fullName: 'Doanh nghiệp Đối tác UTH (Công ty A)',
        role: UserRole.ENTERPRISE,
        status: UserStatus.ACTIVE,
      },
      {
        id: '00000000-0000-4000-8000-000000000004',
        email: 'mentor@labodc.uth.edu.vn',
        fullName: 'TS. Nguyễn Văn Mentor',
        role: UserRole.MENTOR,
        status: UserStatus.ACTIVE,
      },
      {
        id: '00000000-0000-4000-8000-000000000005',
        email: 'leader@student.uth.edu.vn',
        fullName: 'Trần Văn Talent Leader',
        role: UserRole.TALENT_LEADER,
        status: UserStatus.ACTIVE,
      },
      {
        id: '00000000-0000-4000-8000-000000000006',
        email: 'talent@student.uth.edu.vn',
        fullName: 'Lê Thị Talent',
        role: UserRole.TALENT,
        status: UserStatus.ACTIVE,
      },
      {
        id: '00000000-0000-4000-8000-000000000007',
        email: 'locked@student.uth.edu.vn',
        fullName: 'Tài khoản Bị Khóa',
        role: UserRole.TALENT,
        status: UserStatus.LOCKED,
      },
      {
        id: '00000000-0000-4000-8000-000000000008',
        email: 'enterprise2@company.vn',
        fullName: 'Doanh nghiệp Đối tác B',
        role: UserRole.ENTERPRISE,
        status: UserStatus.ACTIVE,
      },
    ];

    if (this.userRepo) {
      const existingCount = await this.userRepo.count();
      if (existingCount > 0) return;

      const passwordHash = await bcrypt.hash(defaultPass, 10);
      await this.userRepo.save(
        accounts.map((acc) =>
          this.userRepo!.create({
            id: acc.id,
            email: acc.email.toLowerCase(),
            passwordHash,
            fullName: acc.fullName,
            role: acc.role,
            status: acc.status,
            tokenRevokedAt: null,
            tokenVersion: 1,
          }),
        ),
      );
      return;
    }

    if (this.users.size > 0) return;
    const passwordHash = await bcrypt.hash(defaultPass, 10);
    for (const acc of accounts) {
      this.users.set(acc.email.toLowerCase(), {
        ...acc,
        passwordHash,
        tokenVersion: 1,
      });
    }
  }

  async register(
    input: RegisterUserInput,
    ipAddress?: string,
  ): Promise<AuthTokensResponse> {
    const email =
      typeof input?.email === 'string' ? input.email.trim().toLowerCase() : '';
    const password = typeof input?.password === 'string' ? input.password : '';
    const fullName =
      typeof input?.fullName === 'string' ? input.fullName.trim() : '';
    const role = input?.role;

    if (!email || !EMAIL_REGEX.test(email) || email.length > 255) {
      throw new BadRequestException('Email không hợp lệ.');
    }
    if (password.length < 6 || password.length > 72) {
      throw new BadRequestException(
        'Mật khẩu phải có từ 6 đến 72 ký tự.',
      );
    }
    if (fullName.length < 2 || fullName.length > 160) {
      throw new BadRequestException('Họ tên phải có từ 2 đến 160 ký tự.');
    }
    if (!SELF_REGISTERABLE_ROLES.has(role)) {
      throw new ForbiddenException(
        'Chỉ được phép đăng ký vai trò TALENT, ENTERPRISE hoặc MENTOR.',
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    let created: UserEntity;

    if (this.userRepo) {
      const existing = await this.userRepo.findOne({ where: { email } });
      if (existing) {
        throw new ConflictException(`Email ${email} đã được sử dụng.`);
      }
      const saved = await this.userRepo.save(
        this.userRepo.create({
          id: randomUUID(),
          email,
          passwordHash,
          fullName,
          role,
          status: UserStatus.ACTIVE,
          tokenRevokedAt: null,
          tokenVersion: 1,
        }),
      );
      created = {
        id: saved.id,
        email: saved.email,
        passwordHash: saved.passwordHash,
        fullName: saved.fullName,
        role: saved.role,
        status: saved.status,
        tokenVersion: saved.tokenVersion ?? 1,
      };
    } else {
      if (this.users.has(email)) {
        throw new ConflictException(`Email ${email} đã được sử dụng.`);
      }
      created = {
        id: randomUUID(),
        email,
        passwordHash,
        fullName,
        role,
        status: UserStatus.ACTIVE,
        tokenVersion: 1,
      };
      this.users.set(email, created);
    }

    await this.recordAudit(created.id, created.role, 'USER_REGISTER', 'USER', ipAddress);
    return this.issueTokensForUser(created);
  }

  async findUserById(
    userId: string,
  ): Promise<Omit<UserEntity, 'passwordHash'> | null> {
    if (this.userRepo) {
      const user = await this.userRepo.findOne({ where: { id: userId } });
      if (!user) return null;
      return {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        status: user.status,
      };
    }

    const user = [...this.users.values()].find(
      (candidate) => candidate.id === userId,
    );
    if (!user) return null;
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      status: user.status,
    };
  }

  async login(
    email: string,
    plainPass: string,
    ipAddress?: string,
  ): Promise<AuthTokensResponse> {
    const normalizedEmail =
      typeof email === 'string' ? email.trim().toLowerCase() : '';
    const passwordInput = typeof plainPass === 'string' ? plainPass : '';
    let user: UserEntity | null = null;

    if (this.userRepo) {
      const row = await this.userRepo.findOne({
        where: { email: normalizedEmail },
      });
      if (row) {
        user = {
          id: row.id,
          email: row.email,
          passwordHash: row.passwordHash,
          fullName: row.fullName,
          role: row.role,
          status: row.status,
          tokenVersion: row.tokenVersion ?? 1,
        };
      }
    } else {
      await this.seedDefaultUsers();
      user = this.users.get(normalizedEmail) ?? null;
    }

    if (!user || !(await bcrypt.compare(passwordInput, user.passwordHash))) {
      throw new UnauthorizedException('Email hoặc mật khẩu không chính xác.');
    }

    if (user.status === UserStatus.LOCKED) {
      throw new ForbiddenException('Tài khoản đã bị khóa.');
    }

    // Không xóa tokenRevokedAt và giữ nguyên tokenVersion hiện tại để các token cũ đã đăng xuất
    // tiếp tục vô hiệu vĩnh viễn (ngăn lỗ hổng hồi sinh token sau khi đăng nhập lại).
    await this.recordAudit(user.id, user.role, 'USER_LOGIN', 'USER', ipAddress);
    return this.issueTokensForUser(user);
  }

  async refreshTokens(
    refreshToken: string,
    ipAddress?: string,
  ): Promise<AuthTokensResponse> {
    if (!refreshToken || typeof refreshToken !== 'string') {
      throw new BadRequestException('refreshToken là bắt buộc.');
    }

    let payload: VerifiedJwtPayload;
    try {
      payload = await this.jwtService.verifyAsync<VerifiedJwtPayload>(
        refreshToken.trim(),
        {
          secret: process.env.JWT_REFRESH_SECRET || 'labodc_refresh_secret_d5',
        },
      );
    } catch {
      throw new UnauthorizedException('Refresh token không hợp lệ hoặc đã hết hạn.');
    }

    if (payload.tokenType && payload.tokenType !== 'refresh') {
      throw new UnauthorizedException('Token cung cấp không phải Refresh Token.');
    }

    if (payload.jti && this.consumedRefreshJtis.has(payload.jti)) {
      throw new UnauthorizedException('Refresh token đã được sử dụng. Vui lòng đăng nhập lại.');
    }

    await this.validateJwtSession(payload, 'refresh');

    if (payload.jti) {
      this.consumedRefreshJtis.add(payload.jti);
      if (this.consumedRefreshJtis.size > 10000) {
        const first = this.consumedRefreshJtis.values().next().value;
        if (first) this.consumedRefreshJtis.delete(first);
      }
    }

    let currentUser: UserEntity | null = null;
    if (this.userRepo) {
      const row = await this.userRepo.findOne({ where: { id: payload.sub } });
      if (row) {
        currentUser = {
          id: row.id,
          email: row.email,
          passwordHash: row.passwordHash,
          fullName: row.fullName,
          role: row.role,
          status: row.status,
          tokenVersion: row.tokenVersion ?? 1,
        };
      }
    } else {
      currentUser =
        [...this.users.values()].find((u) => u.id === payload.sub) ?? null;
    }

    if (!currentUser) {
      throw new UnauthorizedException('Tài khoản của phiên làm việc không còn tồn tại.');
    }
    if (currentUser.status === UserStatus.LOCKED) {
      throw new ForbiddenException('Tài khoản đã bị khóa.');
    }

    await this.recordAudit(
      currentUser.id,
      currentUser.role,
      'USER_REFRESH_TOKEN',
      'USER',
      ipAddress,
    );
    return this.issueTokensForUser(currentUser);
  }

  async validateJwtSession(
    payload: VerifiedJwtPayload,
    expectedTokenType: 'access' | 'refresh' = 'access',
  ): Promise<AuthUserDto | null> {
    if (payload.tokenType && payload.tokenType !== expectedTokenType) {
      throw new UnauthorizedException('Loại token không hợp lệ cho yêu cầu này.');
    }

    const issuedAtMs = (payload.iat ?? 0) * 1000;

    if (this.userRepo) {
      const user = await this.userRepo.findOne({ where: { id: payload.sub } });
      if (!user) {
        throw new UnauthorizedException(
          'Tài khoản của phiên làm việc không còn tồn tại.',
        );
      }
      if (user.status === UserStatus.LOCKED) {
        throw new ForbiddenException(
          'Tài khoản của bạn đã bị khóa bởi System Admin.',
        );
      }
      const currentVersion = user.tokenVersion ?? 1;
      if (payload.tv !== undefined && payload.tv < currentVersion) {
        throw new UnauthorizedException(
          'Phiên đăng nhập đã hết hiệu lực hoặc đã đăng xuất.',
        );
      }
      if (
        payload.tv === undefined &&
        user.tokenRevokedAt &&
        issuedAtMs < user.tokenRevokedAt.getTime()
      ) {
        throw new UnauthorizedException(
          'Phiên đăng nhập đã hết hiệu lực hoặc đã đăng xuất.',
        );
      }
      return {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        status: user.status,
      };
    }

    const memUser = [...this.users.values()].find((u) => u.id === payload.sub);
    if (memUser) {
      if (memUser.status === UserStatus.LOCKED) {
        throw new ForbiddenException(
          'Tài khoản của bạn đã bị khóa bởi System Admin.',
        );
      }
      const currentVersion = memUser.tokenVersion ?? 1;
      if (payload.tv !== undefined && payload.tv < currentVersion) {
        throw new UnauthorizedException(
          'Phiên đăng nhập đã hết hiệu lực hoặc đã đăng xuất.',
        );
      }
      const revokedAtMs = this.revokedUsersAt.get(payload.sub);
      if (
        payload.tv === undefined &&
        revokedAtMs !== undefined &&
        issuedAtMs < revokedAtMs
      ) {
        throw new UnauthorizedException(
          'Phiên đăng nhập đã hết hiệu lực hoặc đã đăng xuất.',
        );
      }
      return {
        id: memUser.id,
        email: memUser.email,
        fullName: memUser.fullName,
        role: memUser.role,
        status: memUser.status,
      };
    }

    const revokedAtMs = this.revokedUsersAt.get(payload.sub);
    if (revokedAtMs !== undefined && issuedAtMs < revokedAtMs) {
      throw new UnauthorizedException(
        'Phiên đăng nhập đã hết hiệu lực hoặc đã đăng xuất.',
      );
    }
    return null;
  }

  async syncUserGovernanceStatus(
    userId: string,
    status: UserStatus,
  ): Promise<void> {
    const revokedAt = status === UserStatus.LOCKED ? new Date() : null;
    if (this.userRepo) {
      const existing = await this.userRepo.findOne({ where: { id: userId } });
      if (existing) {
        const nextVersion =
          status === UserStatus.LOCKED
            ? (existing.tokenVersion ?? 1) + 1
            : existing.tokenVersion ?? 1;
        await this.userRepo.update(
          { id: userId },
          { status, tokenRevokedAt: revokedAt, tokenVersion: nextVersion },
        );
      }
      return;
    }

    for (const [key, user] of this.users.entries()) {
      if (user.id === userId) {
        const nextVersion =
          status === UserStatus.LOCKED
            ? (user.tokenVersion ?? 1) + 1
            : user.tokenVersion ?? 1;
        this.users.set(key, { ...user, status, tokenVersion: nextVersion });
      }
    }
    if (status === UserStatus.LOCKED) {
      this.revokedUsersAt.set(userId, Date.now());
    } else {
      this.revokedUsersAt.delete(userId);
    }
  }

  async syncUserRole(userId: string, role: UserRole): Promise<void> {
    if (this.userRepo) {
      const existing = await this.userRepo.findOne({ where: { id: userId } });
      if (existing && existing.role !== role) {
        await this.userRepo.update({ id: userId }, { role });
      }
      return;
    }

    for (const [key, user] of this.users.entries()) {
      if (user.id === userId && user.role !== role) {
        this.users.set(key, { ...user, role });
      }
    }
  }

  async logout(userId: string): Promise<{ message: string }> {
    const revokedAt = new Date();
    if (this.userRepo) {
      const existing = await this.userRepo.findOne({ where: { id: userId } });
      const nextVersion = (existing?.tokenVersion ?? 1) + 1;
      await this.userRepo.update(
        { id: userId },
        { tokenRevokedAt: revokedAt, tokenVersion: nextVersion },
      );
    } else {
      for (const [key, user] of this.users.entries()) {
        if (user.id === userId) {
          this.users.set(key, {
            ...user,
            tokenVersion: (user.tokenVersion ?? 1) + 1,
          });
        }
      }
      this.revokedUsersAt.set(userId, revokedAt.getTime());
    }
    return { message: 'Đăng xuất thành công.' };
  }

  async getAuditLogs(): Promise<AuditLogEntry[]> {
    if (this.auditRepo) {
      const rows = await this.auditRepo.find({
        order: { createdAt: 'DESC' },
      });
      return rows.map((row) => ({
        id: row.id,
        actorId: row.actorId,
        actorRole: row.actorRole,
        action: row.action,
        entityType: row.entityType,
        ipAddress: row.ipAddress ?? undefined,
        createdAt: row.createdAt,
      }));
    }
    return this.auditLogs;
  }

  async listDirectoryUsers(): Promise<AuthUserDto[]> {
    if (this.userRepo) {
      const rows = await this.userRepo.find({ order: { createdAt: 'ASC' } });
      return rows.map((row) => ({
        id: row.id,
        email: row.email,
        fullName: row.fullName,
        role: row.role,
        status: row.status,
      }));
    }
    return Array.from(this.users.values()).map((u) => ({
      id: u.id,
      email: u.email,
      fullName: u.fullName,
      role: u.role,
      status: u.status,
    }));
  }

  private async issueTokensForUser(
    user: UserEntity,
  ): Promise<AuthTokensResponse> {
    const tokenVersion = user.tokenVersion ?? 1;
    const accessPayload: VerifiedJwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      status: user.status,
      tv: tokenVersion,
      jti: randomUUID(),
      tokenType: 'access',
    };

    const refreshPayload: VerifiedJwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      status: user.status,
      tv: tokenVersion,
      jti: randomUUID(),
      tokenType: 'refresh',
    };

    const accessToken = await this.jwtService.signAsync(accessPayload, {
      secret: process.env.JWT_ACCESS_SECRET || 'labodc_access_secret_d5',
      expiresIn: '15m',
    });

    const refreshToken = await this.jwtService.signAsync(refreshPayload, {
      secret: process.env.JWT_REFRESH_SECRET || 'labodc_refresh_secret_d5',
      expiresIn: '7d',
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        status: user.status,
      },
    };
  }

  private async recordAudit(
    actorId: string,
    actorRole: UserRole,
    action: string,
    entityType: string,
    ipAddress?: string,
  ): Promise<void> {
    if (this.auditRepo) {
      await this.auditRepo.save(
        this.auditRepo.create({
          id: randomUUID(),
          actorId,
          actorRole,
          action,
          entityType,
          ipAddress: ipAddress ?? null,
        }),
      );
      return;
    }

    this.auditLogs.push({
      id: `audit-${Date.now()}`,
      actorId,
      actorRole,
      action,
      entityType,
      ipAddress,
      createdAt: new Date(),
    });
  }
}
