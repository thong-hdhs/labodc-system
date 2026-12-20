import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import { JwtPayload, UserRole } from '@labodc/shared-types';
import { AuthService } from '../auth/auth.service';
import { ProjectProposalRepository } from '../projects/project-proposal.repository';
import { TeamEntity } from '../teams/team.types';
import { TeamsService } from '../teams/teams.service';
import { ReportRepository } from './report.repository';
import {
  CreateContributionInput,
  CreateEvaluationInput,
  ProgressReport,
  ReportContentInput,
  ReportStatus,
  TeamAllocationProposal,
  TeamAllocationProposalInput,
  TeamPerformanceSummary,
} from './report.types';

const REPORT_TEXT_LIMIT = 5000;
const FEEDBACK_LIMIT = 2000;

@Injectable()
export class ReportsService {
  constructor(
    private readonly repository: ReportRepository,
    private readonly teams: TeamsService,
    private readonly projects: ProjectProposalRepository,
    @Optional()
    private readonly authService?: AuthService,
  ) {}

  async createMentorReport(
    user: JwtPayload,
    projectId: string,
    input: ReportContentInput,
  ): Promise<ProgressReport> {
    await this.assertMentorProject(user, projectId);
    this.validateReportInput(input);
    let teamId: string | null = null;
    if (input.teamId) {
      const team = await this.teams.getMentorTeam(user, input.teamId);
      if (team.projectId !== projectId) {
        throw new BadRequestException('Team không thuộc dự án báo cáo.');
      }
      teamId = team.id;
    }
    return this.repository.createReport(
      projectId,
      teamId,
      user.sub,
      'MENTOR',
      input,
    );
  }

  async createTeamReport(
    user: JwtPayload,
    input: ReportContentInput,
  ): Promise<ProgressReport> {
    if (
      (user.role !== UserRole.TALENT && user.role !== UserRole.TALENT_LEADER) ||
      input?.teamId
    ) {
      throw new ForbiddenException('Chỉ Leader hiện tại mới được tạo báo cáo nhóm.');
    }
    const team = await this.teams.getMyTeamEntity(user.sub);
    if ((await this.teams.getTeamMemberRole(team.id, user.sub)) !== 'LEADER') {
      throw new ForbiddenException('Bạn không phải Leader hiện tại của Team.');
    }
    this.validateReportInput(input);
    return this.repository.createReport(
      team.projectId,
      team.id,
      user.sub,
      'TALENT_LEADER',
      input,
    );
  }

  async updateReport(
    user: JwtPayload,
    reportId: string,
    input: ReportContentInput,
  ): Promise<ProgressReport> {
    const report = await this.getReport(reportId);
    await this.assertReportAuthor(user, report);
    this.validateReportInput(input);
    if (report.authorRole === 'TALENT_LEADER' && input.teamId !== undefined) {
      throw new BadRequestException('Leader không được chỉ định lại Team của báo cáo.');
    }
    if (report.teamId && input.teamId && report.teamId !== input.teamId) {
      throw new BadRequestException('Không thể đổi Team của báo cáo đã tạo.');
    }
    if (report.authorRole === 'MENTOR' && input.teamId) {
      const team = await this.teams.getMentorTeam(user, input.teamId);
      if (team.projectId !== report.projectId || team.id !== report.teamId) {
        throw new BadRequestException('Team không thuộc phạm vi báo cáo.');
      }
    }
    return this.repository.updateReport(reportId, user.sub, input);
  }

  async submitReport(
    user: JwtPayload,
    reportId: string,
  ): Promise<ProgressReport> {
    const report = await this.getReport(reportId);
    await this.assertReportAuthor(user, report);
    if (!['DRAFT', 'CHANGES_REQUESTED'].includes(report.status)) {
      throw new ConflictException('Chỉ báo cáo nháp hoặc được trả lại mới có thể gửi.');
    }
    const status: ReportStatus = 'SUBMITTED';
    const action = report.status === 'CHANGES_REQUESTED' ? 'RESUBMITTED' : 'SUBMITTED';
    return this.repository.transitionReport(
      reportId,
      user.sub,
      action,
      status,
      null,
    );
  }

  async startReportReview(
    user: JwtPayload,
    reportId: string,
  ): Promise<ProgressReport> {
    const report = await this.getReport(reportId);
    await this.assertReviewer(user, report.projectId);
    if (report.authorUserId === user.sub) {
      throw new ForbiddenException(
        'Tác giả báo cáo không được tự tiếp nhận và tự duyệt báo cáo của chính mình.',
      );
    }
    if (report.status !== 'SUBMITTED') {
      throw new ConflictException('Chỉ báo cáo đã gửi mới được tiếp nhận xét duyệt.');
    }
    return this.repository.transitionReport(
      reportId,
      user.sub,
      'REVIEW_STARTED',
      'IN_REVIEW',
      null,
      user.sub,
    );
  }

  async requestReportChanges(
    user: JwtPayload,
    reportId: string,
    note: unknown,
  ): Promise<ProgressReport> {
    const report = await this.getReport(reportId);
    await this.assertReviewer(user, report.projectId);
    if (report.authorUserId === user.sub) {
      throw new ForbiddenException(
        'Tác giả báo cáo không được tự xét duyệt báo cáo của chính mình.',
      );
    }
    if (report.status !== 'IN_REVIEW') {
      throw new ConflictException('Chỉ báo cáo đang được review mới có thể trả chỉnh sửa.');
    }
    if (report.reviewerUserId !== user.sub) {
      throw new ForbiddenException('Chỉ reviewer đã tiếp nhận mới được xử lý báo cáo.');
    }
    if (!this.isText(note, 3, FEEDBACK_LIMIT)) {
      throw new BadRequestException('Nhận xét yêu cầu chỉnh sửa phải từ 3 đến 2000 ký tự.');
    }
    return this.repository.transitionReport(
      reportId,
      user.sub,
      'CHANGES_REQUESTED',
      'CHANGES_REQUESTED',
      note.trim(),
    );
  }

  async approveReport(
    user: JwtPayload,
    reportId: string,
  ): Promise<ProgressReport> {
    const report = await this.getReport(reportId);
    await this.assertReviewer(user, report.projectId);
    if (report.authorUserId === user.sub) {
      throw new ForbiddenException(
        'Tác giả báo cáo không được tự phê duyệt báo cáo của chính mình. Báo cáo do Mentor lập phải do Lab Admin duyệt.',
      );
    }
    if (report.status !== 'IN_REVIEW') {
      throw new ConflictException('Chỉ báo cáo đang được review mới có thể duyệt.');
    }
    if (report.reviewerUserId !== user.sub) {
      throw new ForbiddenException('Chỉ reviewer đã tiếp nhận mới được xử lý báo cáo.');
    }
    return this.repository.transitionReport(
      reportId,
      user.sub,
      'APPROVED',
      'APPROVED',
      null,
    );
  }

  async listMentorReports(
    user: JwtPayload,
    projectId: string,
  ): Promise<ProgressReport[]> {
    await this.assertMentorProject(user, projectId);
    return this.repository.findReportsByProject(projectId);
  }

  async listLabReports(
    user: JwtPayload,
    projectId?: string,
  ): Promise<ProgressReport[]> {
    this.assertLabAdmin(user);
    if (projectId && !(await this.projects.findById(projectId))) {
      throw new NotFoundException('Không tìm thấy dự án.');
    }
    return projectId
      ? this.repository.findReportsByProject(projectId)
      : this.repository.findAllReports();
  }

  async listTalentReports(user: JwtPayload): Promise<ProgressReport[]> {
    const team = await this.teams.getMyTeamEntity(user.sub);
    const reports = await this.repository.findReportsByProject(team.projectId);
    return reports.filter((report) => report.teamId === team.id);
  }

  async listEnterpriseReports(user: JwtPayload): Promise<ProgressReport[]> {
    if (user.role !== UserRole.ENTERPRISE) {
      throw new ForbiddenException('Chỉ Doanh nghiệp mới xem được danh sách báo cáo dự án của mình.');
    }
    const myProjects = await this.projects.findByOwnerUserId(user.sub);
    const reportGroups = await Promise.all(
      myProjects.map((project) => this.repository.findReportsByProject(project.id)),
    );
    return reportGroups
      .flat()
      .filter((report) => report.status === 'APPROVED');
  }

  async listEnterpriseEvaluations(user: JwtPayload) {
    if (user.role !== UserRole.ENTERPRISE) {
      throw new ForbiddenException('Chỉ Doanh nghiệp mới xem được đánh giá của dự án mình.');
    }
    const myProjects = await this.projects.findByOwnerUserId(user.sub);
    const evalGroups = await Promise.all(
      myProjects.map((project) => this.repository.findEvaluationsByProject(project.id)),
    );
    return evalGroups
      .flat()
      .filter((evaluation) => evaluation.status === 'EVALUATION_FINAL');
  }

  async assertCanAccessReportFiles(
    user: JwtPayload,
    reportId: string,
    action: 'READ' | 'UPLOAD',
  ): Promise<ProgressReport> {
    const report = await this.getReport(reportId);
    if (user.role === UserRole.LAB_ADMIN) return report;
    if (user.role === UserRole.ENTERPRISE) {
      if (action !== 'READ' || report.status !== 'APPROVED') {
        throw new ForbiddenException(
          'Doanh nghiệp chỉ được xem và tải tệp đính kèm của báo cáo đã được phê duyệt.',
        );
      }
      const project = await this.projects.findById(report.projectId);
      if (!project || project.ownerUserId !== user.sub) {
        throw new ForbiddenException(
          'Doanh nghiệp không có quyền truy cập báo cáo của dự án khác.',
        );
      }
      return report;
    }
    if (user.role === UserRole.MENTOR) {
      await this.assertMentorProject(user, report.projectId);
      return report;
    }

    const team = await this.teams.getMyTeamEntity(user.sub);
    if (!report.teamId || report.teamId !== team.id) {
      throw new ForbiddenException('Bạn không có quyền truy cập tệp báo cáo này.');
    }
    if (
      action === 'UPLOAD' &&
      (report.authorRole !== 'TALENT_LEADER' ||
        report.authorUserId !== user.sub ||
        (await this.teams.getTeamMemberRole(team.id, user.sub)) !== 'LEADER')
    ) {
      throw new ForbiddenException('Chỉ Leader là tác giả mới được đính kèm tệp báo cáo.');
    }
    return report;
  }

  async getReportHistory(user: JwtPayload, reportId: string) {
    const report = await this.getReport(reportId);
    if (user.role === UserRole.LAB_ADMIN) {
      return this.repository.getReportHistory(reportId);
    }
    if (user.role === UserRole.ENTERPRISE) {
      if (report.status !== 'APPROVED') {
        throw new ForbiddenException(
          'Doanh nghiệp chỉ được xem lịch sử của báo cáo đã phê duyệt.',
        );
      }
      const project = await this.projects.findById(report.projectId);
      if (!project || project.ownerUserId !== user.sub) {
        throw new ForbiddenException(
          'Doanh nghiệp không có quyền xem báo cáo của dự án khác.',
        );
      }
      return this.repository.getReportHistory(reportId);
    }
    if (user.role === UserRole.MENTOR) {
      await this.assertMentorProject(user, report.projectId);
      return this.repository.getReportHistory(reportId);
    }
    const team = await this.teams.getMyTeamEntity(user.sub);
    if (report.teamId !== team.id) {
      throw new ForbiddenException('Bạn không có quyền xem lịch sử báo cáo này.');
    }
    return this.repository.getReportHistory(reportId);
  }

  async createEvaluation(
    user: JwtPayload,
    projectId: string,
    input: CreateEvaluationInput,
  ) {
    const team = await this.getMentorTeam(user, projectId);
    this.validateEvaluationInput(input);
    this.assertTeamMember(team, input.subjectUserId);
    return this.repository.createEvaluation(
      projectId,
      team.id,
      user.sub,
      input,
    );
  }

  async finalizeEvaluation(user: JwtPayload, evaluationId: string) {
    const evaluation = await this.getEvaluation(evaluationId);
    await this.assertMentorProject(user, evaluation.projectId);
    if (evaluation.mentorUserId !== user.sub) {
      throw new ForbiddenException('Chỉ tác giả Mentor mới được chốt đánh giá.');
    }
    if (evaluation.criteria.length === 0 || !evaluation.overallFeedback.trim()) {
      throw new BadRequestException('Cần có rubric và phản hồi tổng quan trước khi chốt.');
    }
    return this.repository.finalizeEvaluation(evaluationId, user.sub);
  }

  async acknowledgeEvaluation(user: JwtPayload, evaluationId: string) {
    const evaluation = await this.getEvaluation(evaluationId);
    this.assertEvaluationSubject(user, evaluation.subjectUserId);
    if (evaluation.status !== 'EVALUATION_FINAL') {
      throw new ConflictException('Chỉ có thể xác nhận đánh giá đã được Mentor chốt.');
    }
    return this.repository.acknowledgeEvaluation(evaluationId, user.sub);
  }

  async submitEvaluationFeedback(
    user: JwtPayload,
    evaluationId: string,
    feedback: unknown,
  ) {
    const evaluation = await this.getEvaluation(evaluationId);
    this.assertEvaluationSubject(user, evaluation.subjectUserId);
    if (evaluation.status !== 'EVALUATION_FINAL') {
      throw new ConflictException('Chỉ có thể phản hồi đánh giá đã được Mentor chốt.');
    }
    if (!this.isText(feedback, 3, FEEDBACK_LIMIT)) {
      throw new BadRequestException('Phản hồi cần từ 3 đến 2000 ký tự.');
    }
    return this.repository.submitEvaluationFeedback(
      evaluationId,
      user.sub,
      feedback.trim(),
    );
  }

  async listMentorEvaluations(user: JwtPayload, projectId: string) {
    await this.assertMentorProject(user, projectId);
    return this.repository.findEvaluationsByProject(projectId);
  }

  async listLabEvaluations(user: JwtPayload, projectId?: string) {
    this.assertLabAdmin(user);
    if (projectId && !(await this.projects.findById(projectId))) {
      throw new NotFoundException('Không tìm thấy dự án.');
    }
    const evaluations = projectId
      ? await this.repository.findEvaluationsByProject(projectId)
      : await this.repository.findAllEvaluations();
    return Promise.all(
      evaluations.map(async (evaluation) => {
        const subjectUser = this.authService
          ? await this.authService.findUserById(evaluation.subjectUserId)
          : null;
        return {
          id: evaluation.id,
          projectId: evaluation.projectId,
          teamId: evaluation.teamId,
          subjectUserId: evaluation.subjectUserId,
          subjectFullName: subjectUser?.fullName ?? null,
          mentorUserId: evaluation.mentorUserId,
          periodStart: evaluation.periodStart,
          periodEnd: evaluation.periodEnd,
          criteria: evaluation.criteria,
          overallFeedback: evaluation.overallFeedback,
          status: evaluation.status,
          createdAt: evaluation.createdAt,
          finalizedAt: evaluation.finalizedAt,
        };
      }),
    );
  }

  async listTalentEvaluations(user: JwtPayload) {
    const evaluations = await this.repository.findAllEvaluations();
    return evaluations.filter(
      (evaluation) =>
        evaluation.subjectUserId === user.sub &&
        evaluation.status === 'EVALUATION_FINAL',
    );
  }

  async createContribution(
    user: JwtPayload,
    projectId: string,
    input: CreateContributionInput,
  ) {
    const team = await this.getMentorTeam(user, projectId);
    this.validateContributionInput(input);
    this.assertTeamMember(team, input.userId);
    return this.repository.createContribution(
      projectId,
      team.id,
      user.sub,
      input,
    );
  }

  async listMentorContributions(user: JwtPayload, projectId: string) {
    await this.assertMentorProject(user, projectId);
    const team = await this.getMentorTeam(user, projectId);
    const records = await this.repository.findContributionsByProject(projectId);
    return records.filter((record) => record.teamId === team.id);
  }

  async listLabContributions(user: JwtPayload, projectId?: string) {
    this.assertLabAdmin(user);
    if (projectId && !(await this.projects.findById(projectId))) {
      throw new NotFoundException('Không tìm thấy dự án.');
    }
    const records = projectId
      ? await this.repository.findContributionsByProject(projectId)
      : await this.repository.findAllContributions();
    return Promise.all(
      records.map(async (record) => {
        const memberUser = this.authService
          ? await this.authService.findUserById(record.userId)
          : null;
        return {
          ...record,
          memberFullName: memberUser?.fullName ?? null,
        };
      }),
    );
  }

  async listTalentContributions(user: JwtPayload) {
    const records = await this.repository.findAllContributions();
    return records.filter((record) => record.userId === user.sub);
  }

  async listLeaderAllocationProposals(user: JwtPayload) {
    const team = await this.getLeaderTeam(user);
    return this.repository.findAllocationProposalsByTeam(team.id);
  }

  async createAllocationProposal(
    user: JwtPayload,
    input: TeamAllocationProposalInput,
  ): Promise<TeamAllocationProposal> {
    const team = await this.getLeaderTeam(user);
    this.validateAllocationProposalInput(
      input,
      team.members.map((member) => member.userId),
    );
    const reviewerUserId = await this.teams.getAssignedMentorUserId(
      team.projectId,
    );
    return this.repository.createAllocationProposal(
      team.projectId,
      team.id,
      user.sub,
      reviewerUserId,
      team.updatedAt,
      team.members.map((member) => member.userId),
      input,
    );
  }

  async updateAllocationProposal(
    user: JwtPayload,
    proposalId: string,
    input: TeamAllocationProposalInput,
  ): Promise<TeamAllocationProposal> {
    const proposal = await this.getAllocationProposal(proposalId);
    const team = await this.getLeaderTeam(user);
    if (proposal.teamId !== team.id) {
      throw new ForbiddenException('Đề xuất không thuộc Team hiện tại của Leader.');
    }
    this.validateAllocationProposalInput(
      input,
      team.members.map((member) => member.userId),
    );
    const reviewerUserId = await this.teams.getAssignedMentorUserId(
      team.projectId,
    );
    return this.repository.updateAllocationProposal(
      proposalId,
      user.sub,
      reviewerUserId,
      team.updatedAt,
      team.members.map((member) => member.userId),
      input,
    );
  }

  async listMentorAllocationProposals(user: JwtPayload, teamId: string) {
    const team = await this.teams.getMentorTeam(user, teamId);
    return this.repository.findAllocationProposalsByTeam(team.id);
  }

  async approveAllocationProposal(
    user: JwtPayload,
    proposalId: string,
  ): Promise<TeamAllocationProposal> {
    const proposal = await this.getAllocationProposal(proposalId);
    await this.assertAllocationProposalReviewer(user, proposal);
    await this.assertProposalTeamIsCurrent(user, proposal);
    return this.repository.transitionAllocationProposal(
      proposalId,
      user.sub,
      'APPROVED',
      'APPROVED',
      null,
    );
  }

  async requestAllocationProposalChanges(
    user: JwtPayload,
    proposalId: string,
    note: unknown,
  ): Promise<TeamAllocationProposal> {
    const proposal = await this.getAllocationProposal(proposalId);
    await this.assertAllocationProposalReviewer(user, proposal);
    await this.assertProposalTeamIsCurrent(user, proposal);
    if (!this.isText(note, 3, FEEDBACK_LIMIT)) {
      throw new BadRequestException('Ghi chú yêu cầu chỉnh sửa phải từ 3 đến 2000 ký tự.');
    }
    return this.repository.transitionAllocationProposal(
      proposalId,
      user.sub,
      'CHANGES_REQUESTED',
      'CHANGES_REQUESTED',
      note.trim(),
    );
  }

  async getLeaderTeamPerformance(
    user: JwtPayload,
    periodStart: unknown,
    periodEnd: unknown,
  ): Promise<TeamPerformanceSummary> {
    const team = await this.getLeaderTeam(user);
    return this.buildTeamPerformanceSummary(team, periodStart, periodEnd);
  }

  async getMentorTeamPerformance(
    user: JwtPayload,
    teamId: string,
    periodStart: unknown,
    periodEnd: unknown,
  ): Promise<TeamPerformanceSummary> {
    const team = await this.teams.getMentorTeam(user, teamId);
    return this.buildTeamPerformanceSummary(team, periodStart, periodEnd);
  }

  private async getReport(reportId: string): Promise<ProgressReport> {
    const report = await this.repository.findReportById(reportId);
    if (!report) throw new NotFoundException('Không tìm thấy báo cáo.');
    return report;
  }

  private async getEvaluation(evaluationId: string) {
    const evaluation = await this.repository.findEvaluationById(evaluationId);
    if (!evaluation) throw new NotFoundException('Không tìm thấy đánh giá.');
    return evaluation;
  }

  private async getAllocationProposal(
    proposalId: string,
  ): Promise<TeamAllocationProposal> {
    const proposal = await this.repository.findAllocationProposalById(
      proposalId,
    );
    if (!proposal) throw new NotFoundException('Không tìm thấy đề xuất phân bổ.');
    return proposal;
  }

  private async getLeaderTeam(user: JwtPayload): Promise<TeamEntity> {
    if (user.role !== UserRole.TALENT && user.role !== UserRole.TALENT_LEADER) {
      throw new ForbiddenException('Chỉ Leader hiện tại mới được truy cập chức năng này.');
    }
    const team = await this.teams.getMyTeamEntity(user.sub);
    if (
      team.status !== 'ACTIVE' ||
      (await this.teams.getTeamMemberRole(team.id, user.sub)) !== 'LEADER'
    ) {
      throw new ForbiddenException('Chỉ Leader hiện tại của Team đang hoạt động mới được phép.');
    }
    return team;
  }

  private async assertAllocationProposalReviewer(
    user: JwtPayload,
    proposal: TeamAllocationProposal,
  ): Promise<void> {
    if (user.role !== UserRole.MENTOR) {
      throw new ForbiddenException('Chỉ Mentor được phân công mới được duyệt đề xuất.');
    }
    await this.teams.assertMentorProject(user, proposal.projectId);
    if (proposal.reviewerUserId !== user.sub) {
      throw new ForbiddenException('Chỉ Mentor được ghi nhận trên đề xuất mới được xử lý.');
    }
  }

  private async assertProposalTeamIsCurrent(
    user: JwtPayload,
    proposal: TeamAllocationProposal,
  ): Promise<void> {
    const team = await this.teams.getMentorTeamForProject(
      user,
      proposal.projectId,
    );
    const currentMemberIds = team.members.map((member) => member.userId).sort();
    if (
      team.status !== 'ACTIVE' ||
      team.id !== proposal.teamId ||
      team.updatedAt !== proposal.teamUpdatedAt ||
      (await this.teams.getTeamMemberRole(team.id, proposal.proposerUserId)) !==
        'LEADER' ||
      currentMemberIds.length !== proposal.memberUserIds.length ||
      currentMemberIds.some(
        (userId, index) => userId !== proposal.memberUserIds[index],
      )
    ) {
      throw new ConflictException(
        'Đề xuất đã cũ do thay đổi thành viên hoặc Leader; yêu cầu cập nhật lại.',
      );
    }
  }

  private validateAllocationProposalInput(
    input: TeamAllocationProposalInput,
    currentMemberIds: string[],
  ): void {
    const allocationIds = Array.isArray(input?.allocations)
      ? input.allocations.map((allocation) => allocation?.userId)
      : [];
    if (
      !input ||
      !this.isValidPeriod(input.periodStart, input.periodEnd) ||
      !Array.isArray(input.allocations) ||
      input.allocations.length !== currentMemberIds.length ||
      allocationIds.some((id) => typeof id !== 'string') ||
      new Set(allocationIds).size !== allocationIds.length ||
      allocationIds.some(
        (id) => typeof id !== 'string' || !currentMemberIds.includes(id),
      ) ||
      input.allocations.some(
        (allocation) =>
          !allocation ||
          Object.keys(allocation).some(
            (key) => key !== 'userId' && key !== 'shareBps',
          ) ||
          typeof allocation.userId !== 'string' ||
          !Number.isInteger(allocation.shareBps) ||
          allocation.shareBps < 0 ||
          allocation.shareBps > 10000,
      ) ||
      input.allocations.reduce(
        (total, allocation) =>
          total +
          (Number.isInteger(allocation?.shareBps) ? allocation.shareBps : 0),
        0,
      ) !== 10000 ||
      !this.isText(input.rationale, 3, FEEDBACK_LIMIT)
    ) {
      throw new BadRequestException(
        'Đề xuất cần kỳ hợp lệ, đủ mỗi thành viên đúng một lần, tổng tỷ lệ đúng 10000 điểm cơ bản và lý do từ 3 đến 2000 ký tự.',
      );
    }
  }

  private async buildTeamPerformanceSummary(
    team: TeamEntity,
    periodStart: unknown,
    periodEnd: unknown,
  ): Promise<TeamPerformanceSummary> {
    if (
      typeof periodStart !== 'string' ||
      typeof periodEnd !== 'string' ||
      !this.isValidPeriod(periodStart, periodEnd)
    ) {
      throw new BadRequestException('Khoảng ngày báo cáo không hợp lệ.');
    }
    const start = periodStart;
    const end = periodEnd;
    const memberUserIds = new Set(team.members.map((member) => member.userId));
    const contributions = (
      await this.repository.findContributionsByProject(team.projectId)
    ).filter(
      (record) =>
        record.teamId === team.id &&
        memberUserIds.has(record.userId) &&
        record.periodStart <= end &&
        record.periodEnd >= start,
    );
    const evaluations = (
      await this.repository.findEvaluationsByProject(team.projectId)
    ).filter(
      (evaluation) =>
        evaluation.teamId === team.id &&
        memberUserIds.has(evaluation.subjectUserId) &&
        evaluation.status === 'EVALUATION_FINAL' &&
        evaluation.periodStart <= end &&
        evaluation.periodEnd >= start,
    );
    const members = team.members.map((member) => {
      const memberContributions = contributions
        .filter((record) => record.userId === member.userId)
        .map((record) => ({
          periodStart: record.periodStart,
          periodEnd: record.periodEnd,
          description: record.description,
        }));
      return {
        userId: member.userId,
        contributionCount: memberContributions.length,
        contributions: memberContributions,
        finalizedEvaluationCount: evaluations.filter(
          (evaluation) => evaluation.subjectUserId === member.userId,
        ).length,
      };
    });
    return {
      teamId: team.id,
      periodStart: start,
      periodEnd: end,
      totals: {
        contributionCount: contributions.length,
        finalizedEvaluationCount: evaluations.length,
      },
      members,
    };
  }

  private async getMentorTeam(
    user: JwtPayload,
    projectId: string,
  ): Promise<TeamEntity> {
    await this.assertMentorProject(user, projectId);
    return this.teams.getMentorTeamForProject(user, projectId);
  }

  private async assertMentorProject(
    user: JwtPayload,
    projectId: string,
  ): Promise<void> {
    if (user.role !== UserRole.MENTOR) {
      throw new ForbiddenException('Chỉ Mentor được phân công mới có quyền.');
    }
    await this.teams.assertMentorProject(user, projectId);
  }

  private async assertReviewer(
    user: JwtPayload,
    projectId: string,
  ): Promise<void> {
    if (user.role === UserRole.MENTOR) {
      await this.assertMentorProject(user, projectId);
      return;
    }
    if (user.role === UserRole.LAB_ADMIN) {
      this.assertLabAdmin(user);
      if (!(await this.projects.findById(projectId))) {
        throw new NotFoundException('Không tìm thấy dự án.');
      }
      return;
    }
    throw new ForbiddenException('Chỉ Mentor phụ trách hoặc Lab Admin mới được review.');
  }

  private assertLabAdmin(user: JwtPayload): void {
    if (user.role !== UserRole.LAB_ADMIN) {
      throw new ForbiddenException('Chỉ Lab Admin mới có quyền truy cập.');
    }
  }

  private async assertReportAuthor(
    user: JwtPayload,
    report: ProgressReport,
  ): Promise<void> {
    if (user.sub !== report.authorUserId) {
      throw new ForbiddenException('Chỉ tác giả báo cáo mới được chỉnh sửa hoặc gửi.');
    }
    if (report.authorRole === 'MENTOR') {
      if (user.role !== UserRole.MENTOR) {
        throw new ForbiddenException('Chỉ tác giả báo cáo mới được chỉnh sửa hoặc gửi.');
      }
      await this.assertMentorProject(user, report.projectId);
      return;
    }
    if (user.role !== UserRole.TALENT && user.role !== UserRole.TALENT_LEADER) {
      throw new ForbiddenException('Chỉ Leader hiện tại của Team mới được gửi báo cáo.');
    }
    const team = await this.teams.getMyTeamEntity(user.sub);
    if (
      team.id !== report.teamId ||
      (await this.teams.getTeamMemberRole(team.id, user.sub)) !== 'LEADER'
    ) {
      throw new ForbiddenException('Chỉ Leader hiện tại của Team mới được gửi báo cáo.');
    }
  }

  private assertTeamMember(team: TeamEntity, userId: string): void {
    if (!team.members.some((member) => member.userId === userId)) {
      throw new BadRequestException('Thành viên phải thuộc Team của dự án.');
    }
  }

  private assertEvaluationSubject(
    user: JwtPayload,
    subjectUserId: string,
  ): void {
    if (
      (user.role !== UserRole.TALENT &&
        user.role !== UserRole.TALENT_LEADER) ||
      user.sub !== subjectUserId
    ) {
      throw new ForbiddenException(
        'Chỉ Talent được đánh giá mới có thể xác nhận hoặc gửi phản hồi.',
      );
    }
  }

  private validateReportInput(input: ReportContentInput): void {
    if (
      !input ||
      !['MONTH', 'PHASE'].includes(input.periodType) ||
      !this.isValidPeriod(input.periodStart, input.periodEnd) ||
      !this.isText(input.summary, 1, REPORT_TEXT_LIMIT) ||
      !this.isText(input.progress, 1, REPORT_TEXT_LIMIT) ||
      !this.isText(input.blockers, 0, REPORT_TEXT_LIMIT) ||
      !this.isText(input.nextSteps, 1, REPORT_TEXT_LIMIT)
    ) {
      throw new BadRequestException(
        'Báo cáo cần kỳ hợp lệ, ngày bắt đầu/kết thúc đúng thứ tự và đủ tóm tắt, tiến độ, bước tiếp theo.',
      );
    }
  }

  private validateEvaluationInput(input: CreateEvaluationInput): void {
    if (
      !input ||
      !this.isValidPeriod(input.periodStart, input.periodEnd) ||
      !Array.isArray(input.criteria) ||
      input.criteria.length === 0 ||
      input.criteria.length > 30 ||
      input.criteria.some(
        (item) =>
          !item ||
          Object.keys(item).some(
            (key) => key !== 'criterion' && key !== 'feedback',
          ) ||
          !this.isText(item.criterion, 1, 200) ||
          !this.isText(item.feedback, 1, FEEDBACK_LIMIT),
      ) ||
      !this.isText(input.overallFeedback, 1, FEEDBACK_LIMIT)
    ) {
      throw new BadRequestException(
        'Đánh giá cần kỳ hợp lệ, ít nhất một tiêu chí rubric có feedback và phản hồi tổng quan.',
      );
    }
  }

  private validateContributionInput(input: CreateContributionInput): void {
    if (
      !input ||
      !this.isValidPeriod(input.periodStart, input.periodEnd) ||
      !this.isText(input.description, 1, FEEDBACK_LIMIT)
    ) {
      throw new BadRequestException(
        'Ghi nhận đóng góp cần kỳ hợp lệ và mô tả từ 1 đến 2000 ký tự.',
      );
    }
  }

  private isValidPeriod(start: unknown, end: unknown): boolean {
    if (
      typeof start !== 'string' ||
      typeof end !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(start) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(end)
    ) {
      return false;
    }
    const startDate = new Date(`${start}T00:00:00.000Z`);
    const endDate = new Date(`${end}T00:00:00.000Z`);
    return (
      !Number.isNaN(startDate.getTime()) &&
      !Number.isNaN(endDate.getTime()) &&
      startDate.toISOString().slice(0, 10) === start &&
      endDate.toISOString().slice(0, 10) === end &&
      start <= end
    );
  }

  private isText(
    value: unknown,
    minLength: number,
    maxLength: number,
  ): value is string {
    return (
      typeof value === 'string' &&
      value.trim().length >= minLength &&
      value.trim().length <= maxLength
    );
  }
}
