import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'crypto';
import { Repository } from 'typeorm';
import { JwtPayload, UserRole } from '@labodc/shared-types';
import {
  DisbursementPayoutOrderOrmEntity,
  TeamMemberPayoutAllocationOrmEntity,
} from '../database/entities/payments.entities';
import { ProjectProposalRepository } from '../projects/project-proposal.repository';
import { TeamRepository } from '../teams/team.repository';
import { FinanceEscrowService } from './finance-escrow.service';
import { MilestoneEscrowStatus } from './finance-escrow.types';
import {
  DisbursementPayoutOrderEntity,
  DistributeTeam70PoolDto,
  EnterpriseFinancialReceiptDto,
  ExecuteMilestonePayoutDto,
  MemberContributionInputDto,
  Team70DistributionResultDto,
  TeamMemberPayoutAllocationEntity,
} from './team-payout.types';

@Injectable()
export class TeamPayoutService {
  private readonly allocationsByMilestoneId = new Map<
    string,
    TeamMemberPayoutAllocationEntity[]
  >();
  private readonly payoutOrdersByMilestoneId = new Map<
    string,
    DisbursementPayoutOrderEntity[]
  >();
  private allocationSequence = 1;
  private payoutOrderSequence = 1;

  constructor(
    private readonly proposalRepository: ProjectProposalRepository,
    private readonly financeEscrowService: FinanceEscrowService,
    @Optional()
    @InjectRepository(TeamMemberPayoutAllocationOrmEntity)
    private readonly allocationRepo?: Repository<TeamMemberPayoutAllocationOrmEntity>,
    @Optional()
    @InjectRepository(DisbursementPayoutOrderOrmEntity)
    private readonly payoutOrderRepo?: Repository<DisbursementPayoutOrderOrmEntity>,
    @Optional()
    private readonly teamRepository?: TeamRepository,
  ) {}

  calculateTeam70MemberSplit(
    teamPool70AmountVnd: number,
    members: MemberContributionInputDto[],
  ): {
    totalAllocatedVnd: number;
    remainderAbsorbedByLeaderVnd: number;
    invariantHold: boolean;
    items: Array<{
      memberUserId: string;
      memberName: string;
      memberRole: 'TALENT_LEADER' | 'TALENT';
      contributionPercentage: number;
      allocatedAmount: number;
      remainderAbsorbed: number;
    }>;
  } {
    if (!Number.isInteger(teamPool70AmountVnd) || teamPool70AmountVnd <= 0) {
      throw new BadRequestException(
        'Quỹ thù lao 70% của nhóm (teamPool70AmountVnd) phải là số nguyên dương (VND).',
      );
    }

    if (!Array.isArray(members) || members.length === 0) {
      throw new BadRequestException(
        'Danh sách thành viên nhận phân bổ thù lao (members) không được để trống.',
      );
    }

    const leaderCount = members.filter(
      (m) => m.memberRole === 'TALENT_LEADER',
    ).length;
    if (leaderCount !== 1) {
      throw new BadRequestException(
        'Danh sách phân bổ thù lao phải có đúng 1 Nhóm trưởng (TALENT_LEADER) để nhận phần dư làm tròn.',
      );
    }

    let totalPercentage = 0;
    const seenMemberIds = new Set<string>();
    for (const m of members) {
      if (
        !m ||
        typeof m.memberUserId !== 'string' ||
        !m.memberUserId.trim() ||
        typeof m.memberName !== 'string' ||
        !m.memberName.trim()
      ) {
        throw new BadRequestException(
          'Mỗi thành viên nhận phân bổ phải có memberUserId và memberName hợp lệ.',
        );
      }
      const normalizedMemberId = m.memberUserId.trim();
      if (seenMemberIds.has(normalizedMemberId)) {
        throw new BadRequestException(
          `Thành viên ${normalizedMemberId} bị trùng lặp trong danh sách phân bổ thù lao.`,
        );
      }
      seenMemberIds.add(normalizedMemberId);

      if (
        !Number.isInteger(m.contributionPercentage) ||
        m.contributionPercentage < 0 ||
        m.contributionPercentage > 100
      ) {
        throw new BadRequestException(
          `Tỷ lệ đóng góp của thành viên ${m.memberName} phải là số nguyên từ 0 đến 100.`,
        );
      }
      totalPercentage += m.contributionPercentage;
    }

    if (totalPercentage !== 100) {
      throw new BadRequestException(
        `Tổng tỷ lệ đóng góp của các thành viên trong nhóm phải bằng đúng 100% (hiện tại: ${totalPercentage}%).`,
      );
    }

    const baseItems = members.map((m) => ({
      memberUserId: m.memberUserId.trim(),
      memberName: m.memberName.trim(),
      memberRole: m.memberRole,
      contributionPercentage: m.contributionPercentage,
      baseAmount: Math.floor(
        (teamPool70AmountVnd * m.contributionPercentage) / 100,
      ),
    }));

    const sumBase = baseItems.reduce((acc, item) => acc + item.baseAmount, 0);
    const remainderAbsorbedByLeaderVnd = teamPool70AmountVnd - sumBase;

    const items = baseItems.map((item) => {
      const isLeader = item.memberRole === 'TALENT_LEADER';
      const remainderAbsorbed = isLeader ? remainderAbsorbedByLeaderVnd : 0;
      return {
        memberUserId: item.memberUserId,
        memberName: item.memberName,
        memberRole: item.memberRole,
        contributionPercentage: item.contributionPercentage,
        allocatedAmount: item.baseAmount + remainderAbsorbed,
        remainderAbsorbed,
      };
    });

    const totalAllocatedVnd = items.reduce(
      (acc, item) => acc + item.allocatedAmount,
      0,
    );

    return {
      totalAllocatedVnd,
      remainderAbsorbedByLeaderVnd,
      invariantHold: totalAllocatedVnd === teamPool70AmountVnd,
      items,
    };
  }

  async distributeMilestoneTeam70Pool(
    user: JwtPayload,
    milestoneId: string,
    dto: DistributeTeam70PoolDto,
  ): Promise<Team70DistributionResultDto> {
    if (
      user.role !== UserRole.MENTOR &&
      user.role !== UserRole.LAB_ADMIN &&
      user.role !== UserRole.SYSTEM_ADMIN &&
      user.role !== UserRole.TALENT_LEADER &&
      user.role !== UserRole.TALENT
    ) {
      throw new ForbiddenException(
        'Chỉ MENTOR, LAB_ADMIN, SYSTEM_ADMIN hoặc Leader của nhóm mới được phép phân bổ quỹ thù lao 70% của nhóm.',
      );
    }

    const found = await this.findMilestoneAcrossProjects(user, milestoneId);
    const { project, milestone } = found;

    if (user.role === UserRole.TALENT) {
      const team = await this.teamRepository?.findByProject(project.id);
      const member = team?.members.find((m) => m.userId === user.sub);
      if (!member || member.role !== 'LEADER') {
        throw new ForbiddenException(
          'Chỉ thành viên giữ vai trò Leader của nhóm mới được phép phân bổ quỹ thù lao 70%.',
        );
      }
    }

    if (milestone.status !== MilestoneEscrowStatus.DISBURSED) {
      throw new ConflictException({
        code: 'MILESTONE_NOT_DISBURSED_YET',
        message: `Chỉ có thể phân bổ quỹ 70% cho thành viên khi cột mốc đã được nghiệm thu và giải ngân 70/20/10 (trạng thái hiện tại: ${milestone.status}).`,
      });
    }

    const existingOrders = await this.findPayoutOrdersByMilestone(milestone.id);
    if (existingOrders.length > 0) {
      throw new ConflictException({
        code: 'PAYOUT_ALREADY_EXECUTED',
        message:
          'Không thể thay đổi tỷ lệ phân bổ thù lao sau khi cột mốc đã thực thi chi trả ngân hàng.',
      });
    }

    if (!dto || typeof dto !== 'object') {
      throw new BadRequestException('Dữ liệu phân bổ thành viên không hợp lệ.');
    }

    const split702010 = this.financeEscrowService.calculateRevenueSplit(
      milestone.amount,
    );
    const teamPool70AmountVnd = split702010.teamAmount70;

    const splitCalc = this.calculateTeam70MemberSplit(
      teamPool70AmountVnd,
      dto.members,
    );

    let allocations: TeamMemberPayoutAllocationEntity[];
    if (!this.allocationRepo) {
      const now = new Date().toISOString();
      allocations = splitCalc.items.map((item) => ({
        id: `tm-pay-${String(this.allocationSequence++).padStart(5, '0')}`,
        projectId: project.id,
        milestoneId: milestone.id,
        memberUserId: item.memberUserId,
        memberName: item.memberName,
        memberRole: item.memberRole,
        contributionPercentage: item.contributionPercentage,
        allocatedAmount: item.allocatedAmount,
        remainderAbsorbed: item.remainderAbsorbed,
        currency: 'VND',
        createdBy: user.sub,
        createdAt: now,
      }));
      this.allocationsByMilestoneId.set(milestone.id, allocations);
    } else {
      await this.allocationRepo.delete({ milestoneId: milestone.id });
      const saved = await this.allocationRepo.save(
        splitCalc.items.map((item) =>
          this.allocationRepo!.create({
            id: randomUUID(),
            projectId: project.id,
            milestoneId: milestone.id,
            memberUserId: item.memberUserId,
            memberName: item.memberName,
            memberRole: item.memberRole,
            contributionPercentage: item.contributionPercentage,
            allocatedAmount: item.allocatedAmount,
            remainderAbsorbed: item.remainderAbsorbed,
            currency: 'VND',
            createdBy: user.sub,
          }),
        ),
      );
      allocations = saved.map((row) => this.toAllocationEntity(row));
    }

    await this.proposalRepository.appendAuditLog({
      projectId: project.id,
      actorUserId: user.sub,
      actorRole: user.role,
      action: 'DISTRIBUTE_TEAM_70_POOL',
      fromStatus: project.status,
      toStatus: project.status,
      reasonNote:
        dto.note?.trim() ||
        `[${milestone.id}] Phân bổ quỹ 70% (${teamPool70AmountVnd} VND) cho ${allocations.length} thành viên nhóm.`,
    });

    return {
      projectId: project.id,
      milestoneId: milestone.id,
      teamPool70AmountVnd,
      totalAllocatedVnd: splitCalc.totalAllocatedVnd,
      remainderAbsorbedByLeaderVnd: splitCalc.remainderAbsorbedByLeaderVnd,
      invariantHold: splitCalc.invariantHold,
      allocations,
    };
  }

  async executeMilestonePayoutOrders(
    user: JwtPayload,
    milestoneId: string,
    dto?: ExecuteMilestonePayoutDto,
  ): Promise<{
    milestoneId: string;
    projectId: string;
    totalPaidOutVnd: number;
    orders: DisbursementPayoutOrderEntity[];
  }> {
    if (
      user.role !== UserRole.LAB_ADMIN &&
      user.role !== UserRole.SYSTEM_ADMIN
    ) {
      throw new ForbiddenException(
        'Chỉ LAB_ADMIN hoặc SYSTEM_ADMIN mới có quyền phê duyệt và thực thi lệnh chi trả ngân hàng.',
      );
    }

    const existingOrders = await this.findPayoutOrdersByMilestone(milestoneId);
    if (existingOrders.length > 0) {
      throw new ConflictException({
        code: 'PAYOUT_ALREADY_EXECUTED',
        message: `Cột mốc ${milestoneId} đã được thực thi lệnh chi trả giải ngân trước đó.`,
      });
    }

    const { project, milestone } = await this.findMilestoneAcrossProjects(
      user,
      milestoneId,
    );

    if (milestone.status !== MilestoneEscrowStatus.DISBURSED) {
      throw new ConflictException({
        code: 'MILESTONE_NOT_READY_FOR_PAYOUT',
        message: `Cột mốc ${milestoneId} phải ở trạng thái DISBURSED trước khi thực thi lệnh chi trả ngân hàng (hiện tại: ${milestone.status}).`,
      });
    }

    const split = this.financeEscrowService.calculateRevenueSplit(
      milestone.amount,
    );
    const refPrefix =
      dto?.bankTransferRefPrefix?.trim() || `BNK-ODC-${milestone.orderCode}`;

    const rawOrders = [
      {
        recipientRole: 'TEAM_LEADER' as const,
        amount: split.teamAmount70,
        bankTransferRef: `${refPrefix}-TEAM70`,
        note:
          dto?.note?.trim() ||
          `Chi trả 70% thù lao Nhóm sinh viên cho cột mốc "${milestone.title}".`,
      },
      {
        recipientRole: 'MENTOR' as const,
        amount: split.mentorAmount20,
        bankTransferRef: `${refPrefix}-MENTOR20`,
        note:
          dto?.note?.trim() ||
          `Chi trả 20% thù lao Mentor hướng dẫn cho cột mốc "${milestone.title}".`,
      },
      {
        recipientRole: 'LAB_FUND' as const,
        amount: split.labAmount10,
        bankTransferRef: `${refPrefix}-LAB10`,
        note:
          dto?.note?.trim() ||
          `Kết chuyển 10% Quỹ vận hành LabOdc cho cột mốc "${milestone.title}".`,
      },
    ];

    let orders: DisbursementPayoutOrderEntity[];
    if (!this.payoutOrderRepo) {
      const now = new Date().toISOString();
      orders = rawOrders.map((item) => ({
        id: `payout-ord-${String(this.payoutOrderSequence++).padStart(5, '0')}`,
        projectId: project.id,
        milestoneId: milestone.id,
        recipientRole: item.recipientRole,
        amount: item.amount,
        currency: 'VND',
        status: 'PAID_OUT',
        bankTransferRef: item.bankTransferRef,
        note: item.note,
        executedBy: user.sub,
        executedAt: now,
      }));
      this.payoutOrdersByMilestoneId.set(milestone.id, orders);
    } else {
      const saved = await this.payoutOrderRepo.save(
        rawOrders.map((item) =>
          this.payoutOrderRepo!.create({
            id: randomUUID(),
            projectId: project.id,
            milestoneId: milestone.id,
            recipientRole: item.recipientRole,
            amount: item.amount,
            currency: 'VND',
            status: 'PAID_OUT',
            bankTransferRef: item.bankTransferRef,
            note: item.note,
            executedBy: user.sub,
          }),
        ),
      );
      orders = saved.map((row) => this.toPayoutOrderEntity(row));
    }

    await this.proposalRepository.appendAuditLog({
      projectId: project.id,
      actorUserId: user.sub,
      actorRole: user.role,
      action: 'EXECUTE_PAYOUT_ORDERS',
      fromStatus: project.status,
      toStatus: project.status,
      reasonNote: `[${milestone.id}] Đã thực thi 3 lệnh chi trả ngân hàng (${refPrefix}).`,
    });

    return {
      milestoneId: milestone.id,
      projectId: project.id,
      totalPaidOutVnd:
        split.teamAmount70 + split.mentorAmount20 + split.labAmount10,
      orders,
    };
  }

  async getEnterpriseFinancialReceipt(
    user: JwtPayload,
    milestoneId: string,
  ): Promise<EnterpriseFinancialReceiptDto> {
    const { project, milestone } = await this.findMilestoneAcrossProjects(
      user,
      milestoneId,
    );

    if (
      user.role === UserRole.ENTERPRISE &&
      project.ownerUserId !== user.sub
    ) {
      throw new ForbiddenException(
        'Doanh nghiệp không được phép xem chứng từ biên lai tài chính của doanh nghiệp khác.',
      );
    }

    if (milestone.status !== MilestoneEscrowStatus.DISBURSED) {
      throw new ConflictException({
        code: 'RECEIPT_AVAILABLE_AFTER_DISBURSEMENT',
        message: `Chứng từ biên lai quyết toán cột mốc chỉ được cấp sau khi cột mốc đã DISBURSED (hiện tại: ${milestone.status}).`,
      });
    }

    const split = this.financeEscrowService.calculateRevenueSplit(
      milestone.amount,
    );
    const payoutOrders = await this.findPayoutOrdersByMilestone(milestone.id);
    const teamAllocations = await this.findAllocationsByMilestone(milestone.id);

    return {
      id: `rcpt-${milestone.id}`,
      receiptNumber: `RCPT-2026-${String(milestone.orderCode)}`,
      projectId: project.id,
      projectCode: project.code,
      projectTitle: project.title,
      milestoneId: milestone.id,
      milestoneTitle: milestone.title,
      companyName: project.companyName,
      enterpriseUserId: project.ownerUserId,
      grossAmountVnd: milestone.amount,
      splitBreakdown: {
        team70AmountVnd: split.teamAmount70,
        mentor20AmountVnd: split.mentorAmount20,
        lab10AmountVnd: split.labAmount10,
        remainderAbsorbedByLabVnd: split.remainderAbsorbedByLab,
      },
      payoutExecutionStatus:
        payoutOrders.length === 3
          ? 'PAID_OUT_COMPLETED'
          : 'PENDING_BANK_TRANSFER',
      teamMemberAllocations: teamAllocations,
      issuedAt: milestone.acceptedAt || new Date().toISOString(),
    };
  }

  private async findMilestoneAcrossProjects(
    user: JwtPayload,
    milestoneId: string,
  ) {
    const allProjects = await this.proposalRepository.findAll();
    const sysReader: JwtPayload = {
      sub: user.sub,
      email: user.email,
      role: UserRole.SYSTEM_ADMIN,
      status: user.status,
    };

    for (const proj of allProjects) {
      const ledger = await this.financeEscrowService.getProjectFinanceLedger(
        sysReader,
        proj.id,
      );
      const foundMs = ledger.milestones.find((m) => m.id === milestoneId);
      if (foundMs) {
        return { project: proj, milestone: foundMs };
      }
    }

    throw new NotFoundException(`Không tìm thấy cột mốc ${milestoneId}.`);
  }

  private async findAllocationsByMilestone(
    milestoneId: string,
  ): Promise<TeamMemberPayoutAllocationEntity[]> {
    if (!this.allocationRepo) {
      return this.allocationsByMilestoneId.get(milestoneId) ?? [];
    }
    const rows = await this.allocationRepo.find({
      where: { milestoneId },
      order: { createdAt: 'ASC' },
    });
    return rows.map((row) => this.toAllocationEntity(row));
  }

  private async findPayoutOrdersByMilestone(
    milestoneId: string,
  ): Promise<DisbursementPayoutOrderEntity[]> {
    if (!this.payoutOrderRepo) {
      return this.payoutOrdersByMilestoneId.get(milestoneId) ?? [];
    }
    const rows = await this.payoutOrderRepo.find({
      where: { milestoneId },
      order: { executedAt: 'ASC' },
    });
    return rows.map((row) => this.toPayoutOrderEntity(row));
  }

  private toAllocationEntity(
    row: TeamMemberPayoutAllocationOrmEntity,
  ): TeamMemberPayoutAllocationEntity {
    return {
      id: row.id,
      projectId: row.projectId,
      milestoneId: row.milestoneId,
      memberUserId: row.memberUserId,
      memberName: row.memberName,
      memberRole: row.memberRole,
      contributionPercentage: row.contributionPercentage,
      allocatedAmount: Number(row.allocatedAmount),
      remainderAbsorbed: Number(row.remainderAbsorbed),
      currency: row.currency,
      createdBy: row.createdBy,
      createdAt: row.createdAt.toISOString(),
    };
  }

  private toPayoutOrderEntity(
    row: DisbursementPayoutOrderOrmEntity,
  ): DisbursementPayoutOrderEntity {
    return {
      id: row.id,
      projectId: row.projectId,
      milestoneId: row.milestoneId,
      recipientRole: row.recipientRole,
      amount: Number(row.amount),
      currency: row.currency,
      status: row.status,
      bankTransferRef: row.bankTransferRef,
      note: row.note,
      executedBy: row.executedBy,
      executedAt: row.executedAt.toISOString(),
    };
  }
}
