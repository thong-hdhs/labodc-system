import {
  Injectable,
  Optional,
  ServiceUnavailableException,
} from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { ProjectStatus, UserRole, UserStatus } from '@labodc/shared-types';
import { AuditLogEntry, AuthService } from '../auth/auth.service';
import { EnterpriseProfileRepository } from '../enterprise/enterprise-profile.repository';
import { EnterpriseVerificationStatus } from '../enterprise/enterprise-profile.types';
import { PaymentsSpikeService } from '../payments/payments-spike.service';
import { PaymentOrderStatus } from '../payments/payos-spike.types';
import { ProjectProposalRepository } from '../projects/project-proposal.repository';

export interface SystemHealthStatusDto {
  status: 'UP';
  service: 'labodc-api';
  database: 'CONNECTED' | 'NOT_CONFIGURED';
  sprintGate: 'D10_MVP_GATE_1';
  paymentMode: 'SANDBOX' | 'PRODUCTION';
  uptimeSeconds: number;
  timestamp: string;
}

export interface MvpGateSummaryDto {
  gateCode: 'GATE_D10_SPRINT_1';
  health: SystemHealthStatusDto;
  enterprises: {
    total: number;
    verified: number;
    pendingVerification: number;
    rejected: number;
  };
  projects: {
    total: number;
    draft: number;
    submitted: number;
    changesRequested: number;
    approved: number;
    published: number;
    unpublished: number;
    recruitmentClosed: number;
    rejected: number;
  };
  paymentsSandbox: {
    totalOrders: number;
    paidOrders: number;
    pendingOrders: number;
    totalPaidAmountVnd: number;
  };
  securityAudit: {
    totalAuthAuditEvents: number;
  };
}

@Injectable()
export class SystemAdminService {
  constructor(
    private readonly authService: AuthService,
    private readonly enterpriseRepository: EnterpriseProfileRepository,
    private readonly projectRepository: ProjectProposalRepository,
    private readonly paymentsSpikeService: PaymentsSpikeService,
    @Optional()
    @InjectDataSource()
    private readonly dataSource?: DataSource,
  ) {}

  async getHealthStatus(): Promise<SystemHealthStatusDto> {
    let database: 'CONNECTED' | 'NOT_CONFIGURED' = 'NOT_CONFIGURED';
    if (this.dataSource) {
      try {
        await this.dataSource.query('SELECT 1');
        database = 'CONNECTED';
      } catch {
        throw new ServiceUnavailableException({
          status: 'DOWN',
          service: 'labodc-api',
          database: 'DISCONNECTED',
          timestamp: new Date().toISOString(),
        });
      }
    }

    return {
      status: 'UP',
      service: 'labodc-api',
      database,
      sprintGate: 'D10_MVP_GATE_1',
      paymentMode: this.paymentsSpikeService.getPaymentMode(),
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    };
  }

  async getMvpGateSummary(actorUserId: string): Promise<MvpGateSummaryDto> {
    const [enterprises, projects, orders, auditLogs] = await Promise.all([
      this.enterpriseRepository.findAll(),
      this.projectRepository.findAll(),
      this.paymentsSpikeService.listOrdersForProject({
        sub: actorUserId,
        email: 'sysadmin@labodc.uth.edu.vn',
        role: UserRole.SYSTEM_ADMIN,
        status: UserStatus.ACTIVE,
      }),
      this.authService.getAuditLogs(),
    ]);

    const paidOrders = orders.filter(
      (o) => o.status === PaymentOrderStatus.PAID,
    );
    const pendingOrders = orders.filter(
      (o) => o.status === PaymentOrderStatus.PENDING_PAYMENT,
    );

    return {
      gateCode: 'GATE_D10_SPRINT_1',
      health: await this.getHealthStatus(),
      enterprises: {
        total: enterprises.length,
        verified: enterprises.filter(
          (e) => e.verificationStatus === EnterpriseVerificationStatus.VERIFIED,
        ).length,
        pendingVerification: enterprises.filter(
          (e) =>
            e.verificationStatus ===
            EnterpriseVerificationStatus.PENDING_VERIFICATION,
        ).length,
        rejected: enterprises.filter(
          (e) => e.verificationStatus === EnterpriseVerificationStatus.REJECTED,
        ).length,
      },
      projects: {
        total: projects.length,
        draft: projects.filter((p) => p.status === ProjectStatus.DRAFT).length,
        submitted: projects.filter((p) => p.status === ProjectStatus.SUBMITTED)
          .length,
        changesRequested: projects.filter(
          (p) => p.status === ProjectStatus.CHANGES_REQUESTED,
        ).length,
        approved: projects.filter((p) => p.status === ProjectStatus.APPROVED)
          .length,
        published: projects.filter((p) => p.status === ProjectStatus.PUBLISHED)
          .length,
        unpublished: projects.filter(
          (p) => p.status === ProjectStatus.UNPUBLISHED,
        ).length,
        recruitmentClosed: projects.filter(
          (p) => p.status === ProjectStatus.RECRUITMENT_CLOSED,
        ).length,
        rejected: projects.filter((p) => p.status === ProjectStatus.REJECTED)
          .length,
      },
      paymentsSandbox: {
        totalOrders: orders.length,
        paidOrders: paidOrders.length,
        pendingOrders: pendingOrders.length,
        totalPaidAmountVnd: paidOrders.reduce((sum, o) => sum + o.amount, 0),
      },
      securityAudit: {
        totalAuthAuditEvents: auditLogs.length,
      },
    };
  }

  async getSystemAuditLogs(): Promise<AuditLogEntry[]> {
    return this.authService.getAuditLogs();
  }
}
