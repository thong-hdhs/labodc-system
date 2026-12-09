import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { optionalTypeOrmFeature } from '../database/database.module';
import {
  ProjectAuditLogOrmEntity,
  ProjectChangeRequestOrmEntity,
  ProjectProposalOrmEntity,
} from '../database/entities/projects.entities';
import { EnterpriseModule } from '../enterprise/enterprise.module';
import { ProjectProposalRepository } from './project-proposal.repository';
import { ProjectsController } from './projects.controller';
import { ProjectsService } from './projects.service';

@Module({
  imports: [
    ...optionalTypeOrmFeature([
      ProjectProposalOrmEntity,
      ProjectAuditLogOrmEntity,
      ProjectChangeRequestOrmEntity,
    ]),
    AuthModule,
    EnterpriseModule,
  ],
  controllers: [ProjectsController],
  providers: [ProjectsService, ProjectProposalRepository],
  exports: [ProjectsService, ProjectProposalRepository],
})
export class ProjectsModule {}
