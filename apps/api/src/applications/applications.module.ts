import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { optionalTypeOrmFeature } from '../database/database.module';
import {
  ApplicationOrmEntity,
  ApplicationReviewEventOrmEntity,
  ApplicationStateHistoryOrmEntity,
  MentorAssignmentHistoryOrmEntity,
  MentorAssignmentOrmEntity,
  MentorInvitationOrmEntity,
} from '../database/entities/applications.entities';
import { ProjectsModule } from '../projects/projects.module';
import { TalentModule } from '../talent/talent.module';
import { ApplicationRepository } from './application.repository';
import { ApplicationsController } from './applications.controller';
import { ApplicationsService } from './applications.service';
import { MentorAssignmentRepository } from './mentor-assignment.repository';
import { MentorInvitationRepository } from './mentor-invitation.repository';

@Module({
  imports: [
    ...optionalTypeOrmFeature([
      ApplicationOrmEntity,
      ApplicationStateHistoryOrmEntity,
      ApplicationReviewEventOrmEntity,
      MentorAssignmentOrmEntity,
      MentorAssignmentHistoryOrmEntity,
      MentorInvitationOrmEntity,
    ]),
    AuthModule,
    ProjectsModule,
    TalentModule,
  ],
  controllers: [ApplicationsController],
  providers: [
    ApplicationRepository,
    MentorAssignmentRepository,
    MentorInvitationRepository,
    ApplicationsService,
  ],
  exports: [ApplicationRepository, MentorAssignmentRepository],
})
export class ApplicationsModule {}
