import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { JwtPayload, UserRole } from '@labodc/shared-types';
import { TeamEntity } from '../teams/team.types';
import { TeamsService } from '../teams/teams.service';
import { TaskRepository } from './task.repository';
import {
  AssignTaskDto,
  CreateMilestoneDto,
  CreateTaskDto,
  ReviewTaskDto,
  SubmitMilestoneDto,
  SubmitTaskDto,
  TaskEntity,
  TaskStatus,
} from './task.types';

@Injectable()
export class TasksService {
  constructor(
    private readonly taskRepository: TaskRepository,
    private readonly teamsService: TeamsService,
  ) {}

  async listTemplates(user: JwtPayload, projectId: string) {
    await this.teamsService.assertMentorProject(user, projectId);
    return this.taskRepository.listTemplates();
  }

  async listMentorTasks(user: JwtPayload, projectId: string) {
    const team = await this.teamsService.findMentorTeamForProject(
      user,
      projectId,
    );
    if (!team) return [];
    const tasks = await this.taskRepository.findByTeam(team.id);
    return Promise.all(tasks.map((task) => this.presentTask(task)));
  }

  async createTask(user: JwtPayload, projectId: string, input: CreateTaskDto) {
    const team = await this.teamsService.getMentorTeamForProject(
      user,
      projectId,
    );
    this.assertActiveTeam(team);
    if (!input || typeof input !== 'object') {
      throw new ConflictException({
        code: 'INVALID_TASK_INPUT',
        message: 'Thông tin công việc không hợp lệ.',
      });
    }
    this.validateText(input.title, 'Tiêu đề công việc');
    this.validateDescription(input.description);
    this.validateOptionalDate(input.dueAt);
    this.taskRepository.validateTemplate(
      input.templateId,
      input.templateVersion,
      'TASK',
    );
    return this.taskRepository.create(projectId, team.id, user.sub, input);
  }

  async addMilestone(
    user: JwtPayload,
    taskId: string,
    input: CreateMilestoneDto,
  ) {
    const task = await this.taskRepository.findById(taskId);
    if (!task) throw new NotFoundException('Không tìm thấy công việc.');
    const team = await this.teamsService.getMentorTeam(user, task.teamId);
    this.assertActiveTeam(team);
    if (!input || typeof input !== 'object') {
      throw new ConflictException({
        code: 'INVALID_TASK_INPUT',
        message: 'Thông tin cột mốc không hợp lệ.',
      });
    }
    this.validateText(input.title, 'Tiêu đề cột mốc');
    this.validateDescription(input.description);
    this.validateOptionalDate(input.dueAt);
    this.taskRepository.validateTemplate(
      input.templateId,
      input.templateVersion,
      'MILESTONE',
    );
    return this.taskRepository.addMilestone(task, user.sub, input);
  }

  async getMyTasks(user: JwtPayload) {
    const team = await this.teamsService.getMyTeamEntity(user.sub);
    const tasks = await this.taskRepository.findByTeam(team.id);
    const isLeader = team.members.some(
      (member) => member.userId === user.sub && member.role === 'LEADER',
    );
    const visibleTasks = isLeader
      ? tasks
      : tasks.filter(
          (task) =>
            !task.assignmentType ||
            task.status === 'PLANNED' ||
            task.assignmentType === 'TEAM' ||
            task.assignedUserId === user.sub,
        );
    return Promise.all(visibleTasks.map((task) => this.presentTask(task)));
  }

  async assertCanAccessTaskFiles(
    user: JwtPayload,
    taskId: string,
    action: 'READ' | 'UPLOAD',
  ): Promise<TaskEntity> {
    const task = await this.getTask(taskId);
    if (user.role === UserRole.LAB_ADMIN) return task;
    if (user.role === UserRole.MENTOR) {
      await this.teamsService.assertMentorProject(user, task.projectId);
      return task;
    }

    const team = await this.teamsService.getMyTeamEntity(user.sub);
    if (team.id !== task.teamId) {
      throw new ForbiddenException('Bạn không có quyền truy cập tệp của Team khác.');
    }
    if (action === 'UPLOAD') {
      if (
        task.assignmentType === 'INDIVIDUAL' &&
        task.assignedUserId !== user.sub
      ) {
        throw new ForbiddenException('Chỉ assignee cá nhân mới được tải tệp lên Task này.');
      }
      if (!task.assignmentType) {
        throw new ForbiddenException('Task chưa được giao; không thể tải tệp lên.');
      }
    }
    return task;
  }

  async assignTask(
    user: JwtPayload,
    taskId: string,
    input: AssignTaskDto,
    requireLeader: boolean,
  ) {
    const task = await this.getTask(taskId);
    const team = await this.getTaskTeamForActor(user, task);
    if (requireLeader) await this.assertTeamLeader(user, team.id);
    else await this.teamsService.getMentorTeam(user, team.id);
    this.assertStatus(
      task.status,
      ['PLANNED'],
      'Chỉ có thể giao công việc ở trạng thái PLANNED.',
    );
    this.validateAssignmentInput(input);
    if (input.assignmentType === 'INDIVIDUAL') {
      await this.assertTeamMember(team.id, input.userId!);
    }
    const updated = await this.taskRepository.assignTask(
      taskId,
      input,
      user.sub,
    );
    return this.presentTask(updated);
  }

  async assignMilestone(
    user: JwtPayload,
    taskId: string,
    milestoneId: string,
    input: AssignTaskDto,
    requireLeader: boolean,
  ) {
    const task = await this.getTask(taskId);
    const team = await this.getTaskTeamForActor(user, task);
    if (requireLeader) await this.assertTeamLeader(user, team.id);
    else await this.teamsService.getMentorTeam(user, team.id);
    const milestone = this.getMilestone(task, milestoneId);
    this.assertStatus(
      milestone.status,
      ['PLANNED'],
      'Chỉ có thể giao cột mốc ở trạng thái PLANNED.',
    );
    this.validateAssignmentInput(input);
    if (input.assignmentType === 'INDIVIDUAL') {
      await this.assertTeamMember(team.id, input.userId!);
    }
    const updated = await this.taskRepository.assignMilestone(
      taskId,
      milestoneId,
      input,
      user.sub,
    );
    return this.presentTask(updated);
  }

  async startTask(user: JwtPayload, taskId: string) {
    const task = await this.getTask(taskId);
    await this.assertAssignedMember(
      user,
      task.teamId,
      task.assignmentType,
      task.assignedUserId,
    );
    this.assertStatus(
      task.status,
      ['ASSIGNED', 'CHANGES_REQUESTED'],
      'Chỉ công việc đã giao hoặc yêu cầu chỉnh sửa mới có thể bắt đầu.',
    );
    const updated = await this.taskRepository.startTask(taskId, user.sub);
    return this.presentTask(updated);
  }

  async submitTask(user: JwtPayload, taskId: string, input: SubmitTaskDto) {
    const task = await this.getTask(taskId);
    await this.assertAssignedMember(
      user,
      task.teamId,
      task.assignmentType,
      task.assignedUserId,
    );
    this.assertStatus(
      task.status,
      ['IN_PROGRESS'],
      'Công việc phải ở IN_PROGRESS mới được nộp.',
    );
    this.validateSubmission(input, task.templateVersion);
    const updated = await this.taskRepository.submitTask(
      taskId,
      user.sub,
      input.content.trim(),
    );
    return this.presentTask(updated);
  }

  async reviewTask(user: JwtPayload, taskId: string, input: ReviewTaskDto) {
    const task = await this.getTask(taskId);
    await this.teamsService.getMentorTeam(user, task.teamId);
    this.validateReviewInput(input);
    if (input.decision === 'CANCEL') {
      this.assertStatus(
        task.status,
        ['PLANNED', 'ASSIGNED', 'IN_PROGRESS'],
        'Chỉ công việc chưa nộp để duyệt mới có thể bị hủy.',
      );
    } else {
      this.assertStatus(
        task.status,
        ['SUBMITTED_FOR_REVIEW'],
        'Chỉ có thể duyệt đầu ra đang chờ Mentor xem xét.',
      );
    }
    const updated = await this.taskRepository.reviewTask(
      taskId,
      user.sub,
      input.decision,
      input.note?.trim() || null,
    );
    return this.presentTask(updated);
  }

  async startMilestone(user: JwtPayload, taskId: string, milestoneId: string) {
    const task = await this.getTask(taskId);
    const milestone = this.getMilestone(task, milestoneId);
    await this.assertAssignedMember(
      user,
      task.teamId,
      milestone.assignmentType,
      milestone.assignedUserId,
    );
    this.assertStatus(
      milestone.status,
      ['ASSIGNED', 'CHANGES_REQUESTED'],
      'Chỉ cột mốc đã giao hoặc yêu cầu chỉnh sửa mới có thể bắt đầu.',
    );
    const updated = await this.taskRepository.startMilestone(
      taskId,
      milestoneId,
      user.sub,
    );
    return this.presentTask(updated);
  }

  async submitMilestone(
    user: JwtPayload,
    taskId: string,
    milestoneId: string,
    input: SubmitMilestoneDto,
  ) {
    const task = await this.getTask(taskId);
    const milestone = this.getMilestone(task, milestoneId);
    await this.assertAssignedMember(
      user,
      task.teamId,
      milestone.assignmentType,
      milestone.assignedUserId,
    );
    this.assertStatus(
      milestone.status,
      ['IN_PROGRESS'],
      'Cột mốc phải ở IN_PROGRESS mới được nộp.',
    );
    this.validateSubmission(input, milestone.templateVersion);
    const updated = await this.taskRepository.submitMilestone(
      taskId,
      milestoneId,
      user.sub,
      input.content.trim(),
    );
    return this.presentTask(updated);
  }

  async reviewMilestone(
    user: JwtPayload,
    taskId: string,
    milestoneId: string,
    input: ReviewTaskDto,
  ) {
    const task = await this.getTask(taskId);
    await this.teamsService.getMentorTeam(user, task.teamId);
    const milestone = this.getMilestone(task, milestoneId);
    this.validateReviewInput(input);
    if (input.decision === 'CANCEL') {
      this.assertStatus(
        milestone.status,
        ['PLANNED', 'ASSIGNED', 'IN_PROGRESS'],
        'Chỉ cột mốc chưa nộp để duyệt mới có thể bị hủy.',
      );
    } else {
      this.assertStatus(
        milestone.status,
        ['SUBMITTED_FOR_REVIEW'],
        'Chỉ có thể duyệt đầu ra đang chờ Mentor xem xét.',
      );
    }
    const updated = await this.taskRepository.reviewMilestone(
      taskId,
      milestoneId,
      user.sub,
      input.decision,
      input.note?.trim() || null,
    );
    return this.presentTask(updated);
  }

  private assertActiveTeam(team: TeamEntity): void {
    if (team.status !== 'ACTIVE') {
      throw new ConflictException({
        code: 'TEAM_NOT_ACTIVE',
        message: 'Cần được Mentor bổ nhiệm Leader trước khi lập kế hoạch công việc.',
      });
    }
  }

  private validateText(value: string, label: string): void {
    if (
      typeof value !== 'string' ||
      value.trim().length === 0 ||
      value.length > 200
    ) {
      throw new ConflictException({
        code: 'INVALID_TASK_INPUT',
        message: `${label} không được để trống và tối đa 200 ký tự.`,
      });
    }
  }

  private validateOptionalDate(value?: string | null): void {
    if (
      value !== undefined &&
      value !== null &&
      (typeof value !== 'string' || Number.isNaN(Date.parse(value)))
    ) {
      throw new ConflictException({
        code: 'INVALID_DUE_DATE',
        message: 'Ngày đến hạn không hợp lệ.',
      });
    }
  }

  private validateDescription(value?: string): void {
    if (value !== undefined && (typeof value !== 'string' || value.length > 5000)) {
      throw new ConflictException({
        code: 'INVALID_TASK_INPUT',
        message: 'Mô tả phải là văn bản không quá 5000 ký tự.',
      });
    }
  }

  private async getTask(taskId: string): Promise<TaskEntity> {
    const task = await this.taskRepository.findById(taskId);
    if (!task) throw new NotFoundException('Không tìm thấy công việc.');
    return task;
  }

  private getMilestone(task: TaskEntity, milestoneId: string) {
    const milestone = task.milestones.find((item) => item.id === milestoneId);
    if (!milestone) throw new NotFoundException('Không tìm thấy cột mốc.');
    return milestone;
  }

  private async getTaskTeamForActor(
    user: JwtPayload,
    task: TaskEntity,
  ): Promise<TeamEntity> {
    if (user.role === 'MENTOR') {
      return this.teamsService.getMentorTeam(user, task.teamId);
    }
    const team = await this.teamsService.getMyTeamEntity(user.sub);
    if (team.id !== task.teamId) {
      throw new ForbiddenException('Task không thuộc Team của bạn.');
    }
    return team;
  }

  private async assertTeamLeader(
    user: JwtPayload,
    teamId: string,
  ): Promise<void> {
    if ((await this.teamsService.getTeamMemberRole(teamId, user.sub)) !== 'LEADER') {
      throw new ForbiddenException('Chỉ Leader hiện tại của Team mới được phân công công việc.');
    }
  }

  private async assertAssignedMember(
    user: JwtPayload,
    teamId: string,
    assignmentType: 'INDIVIDUAL' | 'TEAM' | null,
    assignedUserId: string | null,
  ): Promise<void> {
    const memberRole = await this.teamsService.getTeamMemberRole(
      teamId,
      user.sub,
    );
    if (!memberRole) throw new ForbiddenException('Bạn không thuộc Team của công việc này.');
    if (assignmentType === 'TEAM') return;
    if (
      assignmentType !== 'INDIVIDUAL' ||
      !assignedUserId ||
      assignedUserId !== user.sub
    ) {
      throw new ForbiddenException('Chỉ người được giao công việc mới được cập nhật hoặc nộp.');
    }
  }

  private async assertTeamMember(
    teamId: string,
    userId: string,
  ): Promise<void> {
    if (!(await this.teamsService.getTeamMemberRole(teamId, userId))) {
      throw new ConflictException({
        code: 'ASSIGNEE_NOT_IN_TEAM',
        message: 'Người được giao phải là thành viên của Team.',
      });
    }
  }

  private validateAssignmentInput(input: AssignTaskDto): void {
    if (!input || !['INDIVIDUAL', 'TEAM'].includes(input.assignmentType)) {
      throw new ConflictException({
        code: 'INVALID_ASSIGNMENT',
        message: 'Phạm vi giao việc phải là INDIVIDUAL hoặc TEAM.',
      });
    }
    if (input.assignmentType === 'INDIVIDUAL') {
      if (typeof input.userId !== 'string' || input.userId.trim().length === 0) {
        throw new ConflictException({
          code: 'INVALID_ASSIGNEE',
          message: 'Cần chọn thành viên Team làm người thực hiện.',
        });
      }
      return;
    }
    if (input.userId !== undefined) {
      throw new ConflictException({
        code: 'INVALID_ASSIGNMENT',
        message: 'Giao cho TEAM không nhận userId cá nhân.',
      });
    }
  }

  private validateSubmission(
    input: SubmitTaskDto | SubmitMilestoneDto,
    expectedTemplateVersion: string,
  ): void {
    if (!input || typeof input !== 'object') {
      throw new ConflictException({
        code: 'INVALID_SUBMISSION',
        message: 'Nội dung nộp không hợp lệ.',
      });
    }
    if (
      typeof input.content !== 'string' ||
      input.content.trim().length === 0 ||
      input.content.length > 10000
    ) {
      throw new ConflictException({
        code: 'INVALID_SUBMISSION_CONTENT',
        message: 'Nội dung đầu ra bắt buộc và không được vượt quá 10000 ký tự.',
      });
    }
    if (input.templateVersion !== expectedTemplateVersion) {
      throw new ConflictException({
        code: 'SUBMISSION_TEMPLATE_VERSION_MISMATCH',
        message: 'Phiên bản template của bản nộp phải khớp với công việc được giao.',
      });
    }
  }

  private validateReviewInput(input: ReviewTaskDto): void {
    if (
      !input ||
      !['APPROVE', 'REQUEST_CHANGES', 'CANCEL'].includes(input.decision)
    ) {
      throw new ConflictException({
        code: 'INVALID_REVIEW_DECISION',
        message: 'Quyết định phải là APPROVE, REQUEST_CHANGES hoặc CANCEL.',
      });
    }
    if (
      (input.decision === 'REQUEST_CHANGES' || input.decision === 'CANCEL') &&
      (!input.note || input.note.trim().length === 0)
    ) {
      throw new ConflictException({
        code: 'REVIEW_NOTE_REQUIRED',
        message: 'Cần ghi lý do khi yêu cầu chỉnh sửa hoặc hủy.',
      });
    }
    if (input.note !== undefined && input.note.length > 5000) {
      throw new ConflictException({
        code: 'INVALID_REVIEW_NOTE',
        message: 'Ghi chú xem xét không được vượt quá 5000 ký tự.',
      });
    }
  }

  private assertStatus(
    current: TaskStatus,
    allowed: TaskStatus[],
    message: string,
  ): void {
    if (!allowed.includes(current)) {
      throw new ConflictException({
        code: 'INVALID_TASK_STATE',
        message,
      });
    }
  }

  private async presentTask(task: TaskEntity) {
    const stateHistory = await this.taskRepository.getStateHistory(
      'TASK',
      task.id,
    );
    const milestones = await Promise.all(
      task.milestones.map(async (milestone) => ({
        ...milestone,
        stateHistory: await this.taskRepository.getStateHistory(
          'MILESTONE',
          milestone.id,
        ),
      })),
    );
    return {
      ...task,
      stateHistory,
      milestones,
    };
  }
}
