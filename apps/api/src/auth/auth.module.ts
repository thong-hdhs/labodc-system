import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { optionalTypeOrmFeature } from '../database/database.module';
import {
  AuthAuditLogOrmEntity,
  UserOrmEntity,
} from '../database/entities/auth.entities';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

@Module({
  imports: [
    ...optionalTypeOrmFeature([UserOrmEntity, AuthAuditLogOrmEntity]),
    JwtModule.register({
      global: true,
      secret: process.env.JWT_ACCESS_SECRET || 'labodc_access_secret_d5',
      signOptions: { expiresIn: '15m' },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtAuthGuard, RolesGuard],
  exports: [AuthService, JwtAuthGuard, RolesGuard],
})
export class AuthModule {}
