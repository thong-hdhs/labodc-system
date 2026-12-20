import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { JwtPayload, UserRole } from '@labodc/shared-types';
import { EnterpriseProfileRepository } from './enterprise-profile.repository';
import {
  EnterpriseProfileEntity,
  EnterpriseVerificationStatus,
  UpsertEnterpriseProfileDto,
  VerifyEnterpriseDto,
} from './enterprise-profile.types';

const TAX_CODE_REGEX = /^\d{10}(-\d{3})?$/;

@Injectable()
export class EnterpriseService {
  constructor(private readonly repository: EnterpriseProfileRepository) {}

  private validateUpsertPayload(dto: UpsertEnterpriseProfileDto): void {
    if (!dto || typeof dto !== 'object') {
      throw new BadRequestException('Dữ liệu hồ sơ doanh nghiệp không hợp lệ.');
    }

    if (typeof dto.companyName !== 'string' || dto.companyName.trim().length < 3) {
      throw new BadRequestException(
        'Tên pháp nhân công ty (companyName) bắt buộc và tối thiểu 3 ký tự.',
      );
    }

    if (typeof dto.taxCode !== 'string' || !TAX_CODE_REGEX.test(dto.taxCode.trim())) {
      throw new BadRequestException(
        'Mã số thuế (taxCode) không hợp lệ (yêu cầu 10 chữ số hoặc 10-3 chữ số).',
      );
    }

    if (typeof dto.industry !== 'string' || !dto.industry.trim()) {
      throw new BadRequestException('Lĩnh vực hoạt động (industry) là bắt buộc.');
    }

    if (typeof dto.address !== 'string' || !dto.address.trim()) {
      throw new BadRequestException('Địa chỉ trụ sở (address) là bắt buộc.');
    }

    if (typeof dto.representativeName !== 'string' || !dto.representativeName.trim()) {
      throw new BadRequestException(
        'Họ tên người đại diện (representativeName) là bắt buộc.',
      );
    }

    if (typeof dto.contactEmail !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dto.contactEmail.trim())) {
      throw new BadRequestException('Email liên hệ (contactEmail) không hợp lệ.');
    }

    if (typeof dto.contactPhone !== 'string' || dto.contactPhone.trim().length < 8) {
      throw new BadRequestException(
        'Số điện thoại liên hệ (contactPhone) không hợp lệ.',
      );
    }
  }

  async upsertMyProfile(
    user: JwtPayload,
    dto: UpsertEnterpriseProfileDto,
  ): Promise<EnterpriseProfileEntity> {
    if (user.role !== UserRole.ENTERPRISE) {
      throw new ForbiddenException(
        'Chỉ tài khoản vai trò ENTERPRISE mới được phép tạo/cập nhật hồ sơ doanh nghiệp.',
      );
    }

    this.validateUpsertPayload(dto);

    const existingForOwner = await this.repository.findByOwnerUserId(user.sub);
    const existingByTaxCode = await this.repository.findByTaxCode(dto.taxCode);

    if (
      existingByTaxCode &&
      (!existingForOwner || existingByTaxCode.id !== existingForOwner.id)
    ) {
      throw new ConflictException(
        `Mã số thuế ${dto.taxCode.trim()} đã được đăng ký bởi một doanh nghiệp khác.`,
      );
    }

    if (!existingForOwner) {
      return this.repository.create(user.sub, dto);
    }

    const updated = await this.repository.update(existingForOwner.id, dto);
    return updated!;
  }

  async getMyProfile(user: JwtPayload): Promise<EnterpriseProfileEntity> {
    const profile = await this.repository.findByOwnerUserId(user.sub);
    if (!profile) {
      throw new NotFoundException('Doanh nghiệp chưa khởi tạo hồ sơ pháp nhân.');
    }
    return profile;
  }

  async getProfileById(
    user: JwtPayload,
    profileId: string,
  ): Promise<EnterpriseProfileEntity> {
    const profile = await this.repository.findById(profileId);
    if (!profile) {
      throw new NotFoundException(`Không tìm thấy hồ sơ doanh nghiệp ${profileId}.`);
    }

    const isAdmin =
      user.role === UserRole.LAB_ADMIN || user.role === UserRole.SYSTEM_ADMIN;
    if (!isAdmin && profile.ownerUserId !== user.sub) {
      throw new ForbiddenException(
        'Vi phạm cách ly dữ liệu: Bạn không có quyền truy cập hồ sơ của doanh nghiệp khác.',
      );
    }

    return profile;
  }

  async updateProfileById(
    user: JwtPayload,
    profileId: string,
    dto: UpsertEnterpriseProfileDto,
  ): Promise<EnterpriseProfileEntity> {
    const profile = await this.repository.findById(profileId);
    if (!profile) {
      throw new NotFoundException(`Không tìm thấy hồ sơ doanh nghiệp ${profileId}.`);
    }

    if (profile.ownerUserId !== user.sub) {
      throw new ForbiddenException(
        'Vi phạm quyền sở hữu: Bạn không được phép chỉnh sửa hồ sơ của doanh nghiệp khác.',
      );
    }

    this.validateUpsertPayload(dto);

    const existingByTaxCode = await this.repository.findByTaxCode(dto.taxCode);
    if (existingByTaxCode && existingByTaxCode.id !== profile.id) {
      throw new ConflictException(
        `Mã số thuế ${dto.taxCode.trim()} đã được sử dụng bởi doanh nghiệp khác.`,
      );
    }

    return (await this.repository.update(profile.id, dto))!;
  }

  async listAllProfiles(user: JwtPayload): Promise<EnterpriseProfileEntity[]> {
    if (
      user.role !== UserRole.LAB_ADMIN &&
      user.role !== UserRole.SYSTEM_ADMIN
    ) {
      throw new ForbiddenException(
        'Chỉ LAB_ADMIN hoặc SYSTEM_ADMIN mới có quyền xem toàn bộ danh sách doanh nghiệp.',
      );
    }
    return this.repository.findAll();
  }

  async verifyEnterpriseProfile(
    user: JwtPayload,
    profileId: string,
    dto: VerifyEnterpriseDto,
  ): Promise<EnterpriseProfileEntity> {
    if (
      user.role !== UserRole.LAB_ADMIN &&
      user.role !== UserRole.SYSTEM_ADMIN
    ) {
      throw new ForbiddenException(
        'Chỉ LAB_ADMIN hoặc SYSTEM_ADMIN mới có quyền duyệt xác thực pháp nhân doanh nghiệp.',
      );
    }

    const profile = await this.repository.findById(profileId);
    if (!profile) {
      throw new NotFoundException(`Không tìm thấy hồ sơ doanh nghiệp ${profileId}.`);
    }

    if (
      !dto ||
      typeof dto !== 'object' ||
      (dto.status !== EnterpriseVerificationStatus.VERIFIED &&
        dto.status !== EnterpriseVerificationStatus.REJECTED)
    ) {
      throw new BadRequestException(
        'Trạng thái duyệt chỉ chấp nhận VERIFIED hoặc REJECTED.',
      );
    }

    if (
      dto.status === EnterpriseVerificationStatus.REJECTED &&
      (!dto.note || dto.note.trim().length < 10)
    ) {
      throw new BadRequestException(
        'Khi từ chối xác thực doanh nghiệp (REJECTED), bắt buộc nhập lý do tối thiểu 10 ký tự.',
      );
    }

    return (await this.repository.updateVerification(
      profile.id,
      dto.status,
      user.sub,
      dto.note,
    ))!;
  }
}
