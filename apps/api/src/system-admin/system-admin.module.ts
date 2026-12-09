import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { optionalTypeOrmFeature } from '../database/database.module';
import {
  SystemAdminRecordOrmEntity,
  SystemGovernanceAccountOrmEntity,
  SystemGovernanceLogOrmEntity,
  SystemRuntimeConfigOrmEntity,
} from '../database/entities/system-admin.entities';
import { EnterpriseModule } from '../enterprise/enterprise.module';
import { PaymentsModule } from '../payments/payments.module';
import { ProjectsModule } from '../projects/projects.module';
import { AcademicDefenseController } from './academic-defense.controller';
import { AcademicDefenseService } from './academic-defense.service';
import { CodeFreezeD27Controller } from './code-freeze-d27.controller';
import { CodeFreezeD27Service } from './code-freeze-d27.service';
import { FinalArchivalController } from './final-archival.controller';
import { FinalArchivalService } from './final-archival.service';
import { MobileEvaluationBridgeController } from './mobile-evaluation-bridge.controller';
import { MobileEvaluationBridgeService } from './mobile-evaluation-bridge.service';
import { MobilePhase2SyncController } from './mobile-phase2-sync.controller';
import { MobilePhase2SyncService } from './mobile-phase2-sync.service';
import { PostGoliveHypercareController } from './post-golive-hypercare.controller';
import { PostGoliveHypercareService } from './post-golive-hypercare.service';
import { ProductionGoliveController } from './production-golive.controller';
import { ProductionGoliveService } from './production-golive.service';
import { ProductionReadinessController } from './production-readiness.controller';
import { ProductionReadinessService } from './production-readiness.service';
import { ReleaseHandoverController } from './release-handover.controller';
import { ReleaseHandoverService } from './release-handover.service';
import { SystemAdminRecordStore } from './system-admin-record.store';
import { SystemAdminController } from './system-admin.controller';
import { SystemAdminService } from './system-admin.service';
import { SystemGovernanceController } from './system-governance.controller';
import { SystemGovernanceService } from './system-governance.service';

@Module({
  imports: [
    ...optionalTypeOrmFeature([
      SystemRuntimeConfigOrmEntity,
      SystemGovernanceAccountOrmEntity,
      SystemGovernanceLogOrmEntity,
      SystemAdminRecordOrmEntity,
    ]),
    AuthModule,
    EnterpriseModule,
    ProjectsModule,
    PaymentsModule,
  ],
  controllers: [
    SystemAdminController,
    SystemGovernanceController,
    ProductionReadinessController,
    ReleaseHandoverController,
    ProductionGoliveController,
    FinalArchivalController,
    PostGoliveHypercareController,
    AcademicDefenseController,
    MobilePhase2SyncController,
    MobileEvaluationBridgeController,
    CodeFreezeD27Controller,
  ],
  providers: [
    SystemAdminRecordStore,
    SystemAdminService,
    SystemGovernanceService,
    ProductionReadinessService,
    ReleaseHandoverService,
    ProductionGoliveService,
    FinalArchivalService,
    PostGoliveHypercareService,
    AcademicDefenseService,
    MobilePhase2SyncService,
    MobileEvaluationBridgeService,
    CodeFreezeD27Service,
  ],
  exports: [
    SystemAdminService,
    SystemGovernanceService,
    ProductionReadinessService,
    ReleaseHandoverService,
    ProductionGoliveService,
    FinalArchivalService,
    PostGoliveHypercareService,
    AcademicDefenseService,
    MobilePhase2SyncService,
    MobileEvaluationBridgeService,
    CodeFreezeD27Service,
  ],
})
export class SystemAdminModule {}
