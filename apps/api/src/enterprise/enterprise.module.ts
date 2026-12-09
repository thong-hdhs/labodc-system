import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { optionalTypeOrmFeature } from '../database/database.module';
import { EnterpriseProfileOrmEntity } from '../database/entities/enterprise.entities';
import { EnterpriseProfileRepository } from './enterprise-profile.repository';
import { EnterpriseController } from './enterprise.controller';
import { EnterpriseService } from './enterprise.service';

@Module({
  imports: [
    ...optionalTypeOrmFeature([EnterpriseProfileOrmEntity]),
    AuthModule,
  ],
  controllers: [EnterpriseController],
  providers: [EnterpriseService, EnterpriseProfileRepository],
  exports: [EnterpriseService, EnterpriseProfileRepository],
})
export class EnterpriseModule {}
