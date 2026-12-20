import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { JwtPayload, ProjectStatus, UserRole } from '@labodc/shared-types';
import { ApplicationRepository } from '../applications/application.repository';
import { ApplicationStatus } from '../applications/application.types';
import { MentorAssignmentRepository } from '../applications/mentor-assignment.repository';
import { AuthService } from '../auth/auth.service';
import { ProjectProposalRepository } from '../projects/project-proposal.repository';
import { TeamRepository } from './team.repository';
import {
  AddTeamMemberDto,
  AppointTeamLeaderDto,
  CreateTeamDto,
  TeamEntity,
  TeamMemberEntity,
} from './team.types';

@Injectable()
export class TeamsService {
  constructor(
    private readonly teamRepository: TeamRepository,
    private readonly applicationRepository: ApplicationRepository,
    private readonly mentorAssignmentRepository: MentorAssignmentRepository,
    private readonly projectRepository: ProjectProposalRepository,
    private readonly authService: AuthService,
  ) {}

  async listMentorProjects(user: JwtPayload) {
    const assignments = await this.mentorAssignmentRepository.findByMentor(
      user.sub,
    );
    return Promise.all(
      assignments.map(async (assignment) => {
        const project = await this.projectRepository.findById(
          assignment.projectId,
        );
        if (!project) {
          throw new NotFoundException('Không tìm thấy dự án được phân công.');
        }
        const team = await this.teamRepository.findByProject(project.id);
        const projectApplications =
          await this.applicationRepository.findByProject(project.id);
        const eligibleApplications = (
          await Promise.all(
            projectApplications
              .filter(
                (application) =>
                  application.status === ApplicationStatus.ACCEPTED,
              )
              .map(async (application) => {
                const inTeam = await this.teamRepository.findByMember(
                  application.applicantUserId,
                );
                if (inTeam) return null;
                return {
                  applicationId: application.id,
                  userId: application.applicantUserId,
                  fullName: await this.getUserFullName(
                    application.applicantUserId,
                  ),
                };
              }),
          )
        ).filter((item): item is NonNullable<typeof item> => item !== null);

        return {
          project: {
            id: project.id,
            code: project.code,
            title: project.title,
            minTeamSize: project.minTeamSize,
            maxTeamSize: project.maxTeamSize,
          },
          team: team ? await this.presentTeam(team) : null,
          eligibleApplications,
        };
      }),
    );
  }

  async createTeam(user: JwtPayload, projectId: string, input: CreateTeamDto) {
    const project = await this.assertMentorProject(user, projectId);
    if (
      ![
        ProjectStatus.PUBLISHED,
        ProjectStatus.RECRUITMENT_CLOSED,
        ProjectStatus.IN_PROGRESS,
      ].includes(project.status)
    ) {
      throw new ConflictException({
        code: 'PROJECT_NOT_READY_FOR_TEAM',
        message: 'Chỉ có thể lập Team cho dự án đã công bố hoặc đang triển khai.',
      });
    }
    if (
      !input ||
      !Array.isArray(input.applicationIds) ||
      input.applicationIds.length === 0
    ) {
      throw new ConflictException({
        code: 'TEAM_MEMBERS_REQUIRED',
        message: 'Chọn các đơn ACCEPTED để tạo Team.',
      });
    }
    if (new Set(input.applicationIds).size !== input.applicationIds.length) {
      throw new ConflictException({
        code: 'DUPLICATE_APPLICATION',
        message: 'Không thể thêm trùng đơn ứng tuyển.',
      });
    }
    if (
      input.applicationIds.length < project.minTeamSize ||
      input.applicationIds.length > project.maxTeamSize
    ) {
      throw new ConflictException({
        code: 'TEAM_SIZE_OUT_OF_RANGE',
        message: `Quy mô Team phải từ ${project.minTeamSize} đến ${project.maxTeamSize} thành viên.`,
      });
    }

    const members = await Promise.all(
      input.applicationIds.map((applicationId) =>
        this.createMemberFromAcceptedApplication(projectId, applicationId),
      ),
    );
    if (new Set(members.map((member) => member.userId)).size !== members.length) {
      throw new ConflictException({
        code: 'DUPLICATE_TEAM_MEMBER',
        message: 'Không thể thêm một thành viên nhiều lần vào cùng Team.',
      });
    }
    for (const member of members) {
      const existingTeam = await this.teamRepository.findByMember(
        member.userId,
      );
      if (existingTeam) {
        const existingProject = await this.projectRepository.findById(
          existingTeam.projectId,
        );
        const existingIsClosed =
          existingProject?.status === ProjectStatus.COMPLETED ||
          existingProject?.status === ProjectStatus.CANCELLED;
        if (!existingIsClosed) {
          throw new ConflictException({
            code: 'MEMBER_ALREADY_IN_ACTIVE_TEAM',
            message: 'Một thành viên chỉ được thuộc một Team đang hoạt động.',
          });
        }
      }
    }
    const created = await this.teamRepository.create(
      projectId,
      user.sub,
      members,
    );
    return this.presentTeam(created);
  }

  async addMember(
    user: JwtPayload,
    teamId: string,
    input: AddTeamMemberDto,
  ) {
    const team = await this.getMentorTeam(user, teamId);
    const project = await this.projectRepository.findById(team.projectId);
    if (!project) throw new NotFoundException('Không tìm thấy dự án của Team.');
    if (team.status !== 'FORMING') {
      throw new ConflictException({
        code: 'TEAM_ALREADY_ACTIVE',
        message: 'Không thể thêm thành viên sau khi Team đã được kích hoạt.',
      });
    }
    if (!input || typeof input.applicationId !== 'string') {
      throw new ConflictException({
        code: 'INVALID_APPLICATION_ID',
        message: 'Cần cung cấp applicationId hợp lệ.',
      });
    }
    if (team.members.length >= project.maxTeamSize) {
      throw new ConflictException({
        code: 'TEAM_MAX_SIZE_REACHED',
        message: 'Team đã đạt quy mô tối đa của dự án.',
      });
    }
    const member = await this.createMemberFromAcceptedApplication(
      team.projectId,
      input.applicationId,
    );
    const existingTeam = await this.teamRepository.findByMember(member.userId);
    if (existingTeam) {
      const existingProject = await this.projectRepository.findById(
        existingTeam.projectId,
      );
      const existingIsClosed =
        existingProject?.status === ProjectStatus.COMPLETED ||
        existingProject?.status === ProjectStatus.CANCELLED;
      if (!existingIsClosed) {
        throw new ConflictException({
          code: 'MEMBER_ALREADY_IN_ACTIVE_TEAM',
          message: 'Một thành viên chỉ được thuộc một Team đang hoạt động.',
        });
      }
    }
    const updated = await this.teamRepository.addMember(team, member, user.sub);
    return this.presentTeam(updated);
  }

  async removeMember(
    user: JwtPayload,
    teamId: string,
    memberUserId: string,
  ) {
    const team = await this.getMentorTeam(user, teamId);
    const project = await this.projectRepository.findById(team.projectId);
    if (!project) throw new NotFoundException('Không tìm thấy dự án của Team.');
    if (team.status !== 'FORMING') {
      throw new ConflictException({
        code: 'TEAM_ALREADY_ACTIVE',
        message: 'Không thể thay đổi thành viên sau khi Team đã được kích hoạt.',
      });
    }
    if (team.members.length - 1 < project.minTeamSize) {
      throw new ConflictException({
        code: 'TEAM_MIN_SIZE_REQUIRED',
        message: 'Không thể giảm Team dưới quy mô tối thiểu của dự án.',
      });
    }
    const updated = await this.teamRepository.removeMember(
      team,
      memberUserId,
      user.sub,
    );
    return this.presentTeam(updated);
  }

  async appointLeader(
    user: JwtPayload,
    teamId: string,
    input: AppointTeamLeaderDto,
  ) {
    const team = await this.getMentorTeam(user, teamId);
    if (!input || typeof input.userId !== 'string' || input.userId.length === 0) {
      throw new ConflictException({
        code: 'INVALID_TEAM_LEADER',
        message: 'Cần cung cấp userId của thành viên được bổ nhiệm.',
      });
    }
    const previousLeader = team.members.find((m) => m.role === 'LEADER');
    const updated = await this.teamRepository.appointLeader(
      team,
      input.userId,
      user.sub,
    );
    if (previousLeader && previousLeader.userId !== input.userId) {
      await this.authService.syncUserRole(previousLeader.userId, UserRole.TALENT);
    }
    await this.authService.syncUserRole(input.userId, UserRole.TALENT_LEADER);
    return this.presentTeam(updated);
  }

  async getMyTeam(user: JwtPayload) {
    const team = await this.teamRepository.findByMember(user.sub);
    if (!team) throw new NotFoundException('Bạn chưa thuộc Team nào.');
    const project = await this.projectRepository.findById(team.projectId);
    if (!project) throw new NotFoundException('Không tìm thấy dự án của Team.');
    return {
      ...(await this.presentTeam(team)),
      project: {
        id: project.id,
        code: project.code,
        title: project.title,
      },
    };
  }

  async getMentorTeamForProject(
    user: JwtPayload,
    projectId: string,
  ): Promise<TeamEntity> {
    await this.assertMentorProject(user, projectId);
    const team = await this.teamRepository.findByProject(projectId);
    if (!team) throw new NotFoundException('Dự án chưa có Team.');
    return team;
  }

  async findMentorTeamForProject(
    user: JwtPayload,
    projectId: string,
  ): Promise<TeamEntity | null> {
    await this.assertMentorProject(user, projectId);
    return this.teamRepository.findByProject(projectId);
  }

  async getMentorTeam(user: JwtPayload, teamId: string): Promise<TeamEntity> {
    const team = await this.teamRepository.findById(teamId);
    if (!team) throw new NotFoundException('Không tìm thấy Team.');
    await this.assertMentorProject(user, team.projectId);
    return team;
  }

  async getMyTeamEntity(userId: string): Promise<TeamEntity> {
    const team = await this.teamRepository.findByMember(userId);
    if (!team) throw new NotFoundException('Bạn chưa thuộc Team nào.');
    return team;
  }

  async getAssignedMentorUserId(projectId: string): Promise<string> {
    const assignment =
      await this.mentorAssignmentRepository.findByProject(projectId);
    if (!assignment) throw new NotFoundException('Dự án chưa được phân công Mentor.');
    if (!(await this.projectRepository.findById(projectId))) {
      throw new NotFoundException('Không tìm thấy dự án.');
    }
    return assignment.mentorUserId;
  }

  async findTeamForMember(userId: string): Promise<TeamEntity | null> {
    return this.teamRepository.findByMember(userId);
  }

  async getTeamMemberRole(
    teamId: string,
    userId: string,
  ): Promise<'MEMBER' | 'LEADER' | null> {
    const team = await this.teamRepository.findById(teamId);
    return team?.members.find((member) => member.userId === userId)?.role ?? null;
  }

  async assertMentorProject(user: JwtPayload, projectId: string) {
    const assignment =
      await this.mentorAssignmentRepository.findByProject(projectId);
    if (!assignment) throw new NotFoundException('Dự án chưa được phân công Mentor.');
    if (assignment.mentorUserId !== user.sub) {
      throw new ForbiddenException('Chỉ Mentor được phân công mới được quản lý Team.');
    }
    const project = await this.projectRepository.findById(projectId);
    if (!project) throw new NotFoundException('Không tìm thấy dự án.');
    return project;
  }

  private async createMemberFromAcceptedApplication(
    projectId: string,
    applicationId: string,
  ): Promise<TeamMemberEntity> {
    const application = await this.applicationRepository.findById(applicationId);
    if (
      !application ||
      application.projectId !== projectId ||
      application.status !== ApplicationStatus.ACCEPTED
    ) {
      throw new ConflictException({
        code: 'APPLICATION_NOT_ACCEPTED_FOR_PROJECT',
        message: 'Chỉ có thể thêm đơn ACCEPTED thuộc đúng dự án.',
      });
    }
    await this.getUserFullName(application.applicantUserId);
    return {
      userId: application.applicantUserId,
      applicationId: application.id,
      role: 'MEMBER',
      joinedAt: new Date().toISOString(),
    };
  }

  private async presentTeam(team: TeamEntity) {
    const membersWithNames = await Promise.all(
      team.members.map(async (member) => ({
        ...member,
        fullName: await this.getUserFullName(member.userId),
      })),
    );
    const history = await this.teamRepository.getHistory(team.id);
    return {
      ...team,
      members: membersWithNames,
      leaderHistory: history.filter(
        (event) => event.action === 'LEADER_APPOINTED',
      ),
    };
  }

  private async getUserFullName(userId: string): Promise<string> {
    const user = await this.authService.findUserById(userId);
    if (!user) throw new NotFoundException('Không tìm thấy tài khoản thành viên.');
    return user.fullName;
  }
}
