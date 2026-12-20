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
  BulkImportTasksFromTemplateDto,
  CreateMilestoneDto,
  CreateTaskDto,
  ReviewTaskDto,
  SubmitMilestoneDto,
  SubmitTaskDto,
  TaskEntity,
  TaskStatus,
  TemplateApprovalStatus,
  UpsertTemplateDto,
} from './task.types';

@Injectable()
export class TasksService {
  constructor(
    private readonly taskRepository: TaskRepository,
    private readonly teamsService: TeamsService,
  ) {}

  async listTemplates(user: JwtPayload, projectId: string) {
    await this.teamsService.assertMentorProject(user, projectId);
    return this.taskRepository.listTemplates(false);
  }

  async listAllTemplates(includeArchived = false) {
    return this.taskRepository.listTemplates(includeArchived);
  }

  async upsertTemplate(user: JwtPayload, dto: UpsertTemplateDto) {
    if (user.role !== UserRole.SYSTEM_ADMIN) {
      throw new ForbiddenException('Chỉ SYSTEM_ADMIN mới có quyền quản trị biểu mẫu chuẩn LabOdc.');
    }
    if (!dto || !dto.id?.trim() || !dto.name?.trim() || !dto.version?.trim()) {
      throw new ConflictException({
        code: 'INVALID_TEMPLATE_INPUT',
        message: 'Mã biểu mẫu (id), tên biểu mẫu (name) và phiên bản (version) là bắt buộc.',
      });
    }
    return this.taskRepository.upsertTemplate(dto);
  }

  async updateTemplateStatus(
    user: JwtPayload,
    id: string,
    status: TemplateApprovalStatus,
  ) {
    if (user.role !== UserRole.SYSTEM_ADMIN) {
      throw new ForbiddenException('Chỉ SYSTEM_ADMIN mới có quyền thay đổi trạng thái biểu mẫu.');
    }
    return this.taskRepository.updateTemplateStatus(id, status);
  }

  async buildTemplateCsvDownload(id: string): Promise<{
    fileName: string;
    content: string;
  }> {
    const tpl = await this.taskRepository.findTemplate(id);
    if (!tpl) {
      throw new NotFoundException(`Không tìm thấy biểu mẫu ${id}.`);
    }
    const headers =
      tpl.requiredFields.length > 0
        ? tpl.requiredFields
        : ['title', 'description', 'dueAt', 'deliverable'];

    const sampleRow = headers.map((field) => {
      switch (field) {
        case 'title':
          return 'Xây dựng API xác thực JWT & phân quyền';
        case 'description':
          return 'Hoàn thiện module đăng nhập, refresh token và unit test đạt >= 80%';
        case 'dueAt':
          return '2026-12-30T17:00:00Z';
        case 'deliverable':
          return 'Link Pull Request + Báo cáo kiểm thử';
        case 'acceptanceCriteria':
          return 'Chạy pass 100% test tự động và demo trực tiếp cho Doanh nghiệp';
        case 'periodStart':
          return '2026-12-01';
        case 'periodEnd':
          return '2026-12-31';
        case 'summary':
          return 'Hoàn thành giai đoạn 1 đúng tiến độ';
        case 'progress':
          return 'Đã hoàn tất 85% backlog sprint';
        case 'blockers':
          return 'Không có vướng mắc nghiêm trọng';
        case 'nextSteps':
          return 'Tối ưu hiệu năng và bàn giao cột mốc';
        default:
          return `Mẫu ${field}`;
      }
    });

    const escapeCsv = (val: string) => {
      const raw = String(val ?? '');
      const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
      return `"${neutralized.replace(/"/g, '""')}"`;
    };

    const csv =
      '\uFEFF' +
      `${headers.map(escapeCsv).join(',')}\r\n` +
      `${sampleRow.map(escapeCsv).join(',')}\r\n`;

    const fileName = tpl.documentName.endsWith('.csv')
      ? tpl.documentName
      : `${tpl.id.toLowerCase()}-template.csv`;

    return { fileName, content: csv };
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
    await this.taskRepository.validateTemplate(
      input.templateId,
      input.templateVersion,
      'TASK',
    );
    return this.taskRepository.create(projectId, team.id, user.sub, input);
  }

  async bulkImportTasksFromTemplate(
    user: JwtPayload,
    projectId: string,
    input: BulkImportTasksFromTemplateDto,
  ): Promise<{ createdCount: number; tasks: TaskEntity[] }> {
    const team = await this.teamsService.getMentorTeamForProject(
      user,
      projectId,
    );
    this.assertActiveTeam(team);
    if (
      !input ||
      typeof input !== 'object' ||
      !Array.isArray(input.items) ||
      input.items.length === 0
    ) {
      throw new ConflictException({
        code: 'EMPTY_IMPORT_ITEMS',
        message: 'Danh sách công việc nhập từ biểu mẫu không được để trống.',
      });
    }
    if (input.items.length > 50) {
      throw new ConflictException({
        code: 'IMPORT_LIMIT_EXCEEDED',
        message: 'Mỗi lần nhập tối đa 50 công việc từ biểu mẫu.',
      });
    }
    await this.taskRepository.validateTemplate(
      input.templateId,
      input.templateVersion,
      'TASK',
    );

    const createdTasks: TaskEntity[] = [];
    for (const item of input.items) {
      this.validateText(item.title, 'Tiêu đề công việc');
      const fullDescription = [
        item.description?.trim() || '',
        item.deliverable?.trim()
          ? `Đầu ra kỳ vọng: ${item.deliverable.trim()}`
          : '',
      ]
        .filter(Boolean)
        .join('\n');
      this.validateDescription(fullDescription);
      this.validateOptionalDate(item.dueAt ?? undefined);

      let task = await this.taskRepository.create(projectId, team.id, user.sub, {
        title: item.title.trim(),
        description: fullDescription,
        dueAt: item.dueAt || null,
        templateId: input.templateId,
        templateVersion: input.templateVersion,
      });

      if (item.assignmentType === 'TEAM') {
        task = await this.taskRepository.assignTask(
          task.id,
          { assignmentType: 'TEAM' },
          user.sub,
        );
      } else if (
        item.assignmentType === 'INDIVIDUAL' &&
        item.assignedUserId &&
        team.members.some((m) => m.userId === item.assignedUserId)
      ) {
        task = await this.taskRepository.assignTask(
          task.id,
          {
            assignmentType: 'INDIVIDUAL',
            userId: item.assignedUserId,
          },
          user.sub,
        );
      }
      createdTasks.push(task);
    }

    return {
      createdCount: createdTasks.length,
      tasks: createdTasks,
    };
  }

  async exportProjectTasksCsv(
    user: JwtPayload,
    projectId: string,
  ): Promise<{ fileName: string; content: string }> {
    const team = await this.teamsService.getMentorTeamForProject(
      user,
      projectId,
    );
    const tasks = await this.taskRepository.findByTeam(team.id);
    const escapeCsv = (val: string) => {
      const raw = String(val ?? '');
      const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
      return `"${neutralized.replace(/"/g, '""')}"`;
    };

    const headers = [
      'STT',
      'Tiêu đề công việc',
      'Mô tả & Tiêu chí',
      'Trạng thái',
      'Hình thức giao',
      'Hạn chót',
      'Số bản nộp',
      'Nội dung bản nộp mới nhất',
      'Biểu mẫu áp dụng',
    ];

    const rows = tasks.map((task, idx) => {
      const latest = task.submissions[task.submissions.length - 1];
      return [
        String(idx + 1),
        task.title,
        task.description,
        task.status,
        task.assignmentType === 'TEAM'
          ? 'Cả Team'
          : task.assignedUserId
            ? `Cá nhân (${task.assignedUserId.slice(0, 8)})`
            : 'Chưa giao',
        task.dueAt ? new Date(task.dueAt).toLocaleString('vi-VN') : '',
        String(task.submissions.length),
        latest ? `v${latest.version}: ${latest.content}` : '',
        `${task.templateId} v${task.templateVersion}`,
      ];
    });

    const csv =
      '\uFEFF' +
      [headers, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\r\n') +
      '\r\n';

    return {
      fileName: `labodc-tasks-tracking-${projectId.slice(0, 8)}.csv`,
      content: csv,
    };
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
    await this.taskRepository.validateTemplate(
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
