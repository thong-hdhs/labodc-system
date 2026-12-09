import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { ApplicationsModule } from './applications/applications.module';
import { AuthModule } from './auth/auth.module';
import { PostgresExceptionFilter } from './common/filters/postgres-exception.filter';
import { DatabaseModule } from './database/database.module';
import { EnterpriseModule } from './enterprise/enterprise.module';
import { FilesModule } from './files/files.module';
import { LabAdminModule } from './lab-admin/lab-admin.module';
import { PaymentsModule } from './payments/payments.module';
import { ProjectsModule } from './projects/projects.module';
import { ReportsModule } from './reports/reports.module';
import { SystemAdminModule } from './system-admin/system-admin.module';
import { TalentModule } from './talent/talent.module';
import { TasksModule } from './tasks/tasks.module';
import { TeamsModule } from './teams/teams.module';

@Module({
  imports: [
    DatabaseModule.forRoot(),
    AuthModule,
    TalentModule,
    EnterpriseModule,
    ProjectsModule,
    LabAdminModule,
    PaymentsModule,
    ApplicationsModule,
    SystemAdminModule,
    TeamsModule,
    TasksModule,
    ReportsModule,
    FilesModule,
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: PostgresExceptionFilter,
    },
  ],
})
export class AppModule {}
