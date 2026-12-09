import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiProperty,
  ApiTags,
} from '@nestjs/swagger';
import { JwtPayload, UserRole } from '@labodc/shared-types';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser, Roles, RolesGuard } from '../common/guards/roles.guard';
import { AuthService } from './auth.service';

export class LoginDto {
  @ApiProperty({ example: 'enterprise@company.vn' })
  email!: string;

  @ApiProperty({ example: 'ChangeMe_LabOdc@2026!' })
  password!: string;
}

export class RegisterDto {
  @ApiProperty({ example: 'newtalent@student.uth.edu.vn' })
  email!: string;

  @ApiProperty({ example: 'Secret@123' })
  password!: string;

  @ApiProperty({ example: 'Nguyễn Văn Sinh Viên' })
  fullName!: string;

  @ApiProperty({
    enum: [
      UserRole.TALENT,
      UserRole.TALENT_LEADER,
      UserRole.ENTERPRISE,
      UserRole.MENTOR,
    ],
    example: UserRole.TALENT,
  })
  role!: UserRole;
}

export class RefreshTokenDto {
  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' })
  refreshToken!: string;
}

@ApiTags('Auth')
@Controller('api/v1/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Đăng ký tài khoản mới và lưu vào PostgreSQL' })
  async register(@Body() dto: RegisterDto, @Req() req: { ip?: string }) {
    return this.authService.register(dto ?? ({} as RegisterDto), req?.ip);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Đăng nhập nhận Access Token & Refresh Token' })
  async login(@Body() dto: LoginDto, @Req() req: { ip?: string }) {
    return this.authService.login(dto?.email ?? '', dto?.password ?? '', req?.ip);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Làm mới Access Token bằng Refresh Token hợp lệ' })
  async refresh(@Body() dto: RefreshTokenDto, @Req() req: { ip?: string }) {
    return this.authService.refreshTokens(dto?.refreshToken ?? '', req?.ip);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Get('me')
  @ApiOperation({ summary: 'Lấy thông tin người dùng hiện tại từ JWT' })
  async getProfile(@CurrentUser() user: JwtPayload) {
    return { user };
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Đăng xuất và thu hồi phiên hiện tại' })
  async logout(@CurrentUser() user: JwtPayload) {
    return this.authService.logout(user.sub);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SYSTEM_ADMIN)
  @Get('admin-verify')
  @ApiOperation({ summary: 'Xác thực quyền SYSTEM_ADMIN và đếm audit log' })
  async verifySysAdminAccess(@CurrentUser() user: JwtPayload) {
    const logs = await this.authService.getAuditLogs();
    return {
      status: 'OK',
      verifiedRole: user.role,
      auditLogCount: logs.length,
    };
  }
}
