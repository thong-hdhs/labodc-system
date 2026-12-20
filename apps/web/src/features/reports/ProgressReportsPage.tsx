import React, { FormEvent, useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { UserRole } from '@labodc/shared-types';
import { useAuth } from '../../core/auth/AuthContext';
import { API_BASE } from '../../core/config/api';
import { FileAttachmentsPanel } from '../files/FileAttachmentsPanel';

type ReportStatus =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'IN_REVIEW'
  | 'CHANGES_REQUESTED'
  | 'APPROVED';

interface TeamMember {
  userId: string;
  fullName: string;
  role: 'MEMBER' | 'LEADER';
}

interface Team {
  id: string;
  members: TeamMember[];
}

interface ProjectTeamView {
  project: { id: string; code: string; title: string };
  team: Team | null;
}

interface MyTeamView {
  id: string;
  members: TeamMember[];
  project: ProjectTeamView['project'];
}

interface ProgressReport {
  id: string;
  projectId: string;
  teamId: string | null;
  authorUserId: string;
  authorRole: 'MENTOR' | 'TALENT_LEADER';
  periodType: 'MONTH' | 'PHASE';
  periodStart: string;
  periodEnd: string;
  summary: string;
  progress: string;
  blockers: string;
  nextSteps: string;
  status: ReportStatus;
  version: number;
  reviewerUserId: string | null;
  reviewNote: string | null;
}

interface ReportStateEvent {
  id: string;
  actorUserId: string;
  action: string;
  fromStatus: ReportStatus | null;
  toStatus: ReportStatus;
  note: string | null;
  createdAt: string;
}

interface Evaluation {
  id: string;
  projectId: string;
  subjectUserId: string;
  periodStart: string;
  periodEnd: string;
  criteria: Array<{ criterion: string; feedback: string }>;
  overallFeedback: string;
  status: 'EVALUATION_DRAFT' | 'EVALUATION_FINAL';
  subjectFullName?: string | null;
  candidateAcknowledgedAt?: string | null;
  candidateFeedback?: string | null;
  candidateFeedbackAt?: string | null;
}

interface Contribution {
  id: string;
  projectId: string;
  userId: string;
  memberFullName?: string | null;
  periodStart: string;
  periodEnd: string;
  description: string;
}

type AllocationProposalStatus = 'PENDING' | 'APPROVED' | 'CHANGES_REQUESTED';

interface AllocationProposal {
  id: string;
  teamId: string;
  proposerUserId: string;
  periodStart: string;
  periodEnd: string;
  allocations: Array<{ userId: string; shareBps: number }>;
  rationale: string;
  status: AllocationProposalStatus;
  reviewNote: string | null;
  events: Array<{
    actorUserId: string;
    action: string;
    createdAt: string;
    note: string | null;
  }>;
}

interface TeamPerformanceSummary {
  teamId: string;
  periodStart: string;
  periodEnd: string;
  totals: {
    contributionCount: number;
    finalizedEvaluationCount: number;
  };
  members: Array<{
    userId: string;
    contributionCount: number;
    contributions: Array<{
      periodStart: string;
      periodEnd: string;
      description: string;
    }>;
    finalizedEvaluationCount: number;
  }>;
}

interface ReportForm {
  periodType: 'MONTH' | 'PHASE';
  periodStart: string;
  periodEnd: string;
  summary: string;
  progress: string;
  blockers: string;
  nextSteps: string;
}

const emptyReportForm: ReportForm = {
  periodType: 'MONTH',
  periodStart: '',
  periodEnd: '',
  summary: '',
  progress: '',
  blockers: '',
  nextSteps: '',
};

function defaultAllocationShares(members: TeamMember[]): Record<string, string> {
  if (members.length === 0) return {};
  const baseShare = Math.floor(10000 / members.length);
  const remainder = 10000 - baseShare * members.length;
  return Object.fromEntries(
    members.map((member, index) => [
      member.userId,
      ((baseShare + (index < remainder ? 1 : 0)) / 100).toFixed(2),
    ]),
  );
}

async function apiRequest<T>(
  path: string,
  token: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...init?.headers,
    },
  });
  const body: unknown = await response.json();
  if (!response.ok) {
    const message =
      typeof body === 'object' &&
      body !== null &&
      'message' in body &&
      typeof body.message === 'string'
        ? body.message
        : `Yêu cầu thất bại (${response.status}).`;
    throw new Error(message);
  }
  return body as T;
}

export const ProgressReportsPage: React.FC = () => {
  const { accessToken, user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeSection =
    searchParams.get('section') === 'evaluations'
      ? 'evaluations'
      : searchParams.get('section') === 'contributions'
        ? 'contributions'
        : 'reports';
  const [projects, setProjects] = useState<ProjectTeamView[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState(
    () => searchParams.get('projectId') ?? '',
  );
  const [reportPage, setReportPage] = useState(1);
  const [evalPage, setEvalPage] = useState(1);
  const [contribPage, setContribPage] = useState(1);
  const [expandedReportId, setExpandedReportId] = useState<string | null>(null);
  const [expandedEvalId, setExpandedEvalId] = useState<string | null>(null);
  const PAGE_SIZE = 6;
  const [reports, setReports] = useState<ProgressReport[]>([]);
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
  const [contributions, setContributions] = useState<Contribution[]>([]);
  const [allocationProposals, setAllocationProposals] = useState<AllocationProposal[]>([]);
  const [allocationShares, setAllocationShares] = useState<Record<string, string>>({});
  const [allocationPeriodStart, setAllocationPeriodStart] = useState('');
  const [allocationPeriodEnd, setAllocationPeriodEnd] = useState('');
  const [allocationRationale, setAllocationRationale] = useState('');
  const [editingAllocationProposalId, setEditingAllocationProposalId] = useState('');
  const [allocationReviewNote, setAllocationReviewNote] = useState('');
  const [performancePeriodStart, setPerformancePeriodStart] = useState('');
  const [performancePeriodEnd, setPerformancePeriodEnd] = useState('');
  const [performanceSummary, setPerformanceSummary] = useState<TeamPerformanceSummary | null>(null);
  const [reportForm, setReportForm] = useState<ReportForm>(emptyReportForm);
  const [editReportId, setEditReportId] = useState('');
  const [mentorReportScope, setMentorReportScope] = useState<'TEAM' | 'PROJECT'>('TEAM');
  const [criterion, setCriterion] = useState('');
  const [criterionFeedback, setCriterionFeedback] = useState('');
  const [overallFeedback, setOverallFeedback] = useState('');
  const [subjectUserId, setSubjectUserId] = useState('');
  const [contributionUserId, setContributionUserId] = useState('');
  const [contributionDescription, setContributionDescription] = useState('');
  const [periodStart, setPeriodStart] = useState('');
  const [periodEnd, setPeriodEnd] = useState('');
  const [contributionPeriodStart, setContributionPeriodStart] = useState('');
  const [contributionPeriodEnd, setContributionPeriodEnd] = useState('');
  const [reviewNote, setReviewNote] = useState('');
  const [historyReportId, setHistoryReportId] = useState('');
  const [reportHistory, setReportHistory] = useState<ReportStateEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const role = user?.role;
  const isMentor = role === UserRole.MENTOR;
  const isLabAdmin = role === UserRole.LAB_ADMIN;
  const isEnterprise = role === UserRole.ENTERPRISE;
  const isLeader = role === UserRole.TALENT_LEADER;

  const load = useCallback(async () => {
    if (!accessToken || !role) {
      setLoading(false);
      setError('Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      if (isMentor) {
        const assignedProjects = await apiRequest<ProjectTeamView[]>(
          '/mentor/me/teams',
          accessToken,
        );
        setProjects(assignedProjects);
        const selected = assignedProjects.find(
          (item) => item.project.id === selectedProjectId,
        );
        const defaultProject =
          assignedProjects.find((item) => Boolean(item.team)) ??
          assignedProjects[0];
        const projectId = selected?.project.id ?? defaultProject?.project.id;
        if (projectId !== selectedProjectId) {
          setSelectedProjectId(projectId ?? '');
        }
        const data = await Promise.all(
          assignedProjects.map(async ({ project, team: projectTeam }) => {
            if (!projectTeam) {
              return {
                team: null,
                reports: [] as ProgressReport[],
                evaluations: [] as Evaluation[],
                contributions: [] as Contribution[],
              };
            }
            const [projectReports, projectEvaluations, projectContributions] =
              await Promise.all([
                apiRequest<ProgressReport[]>(
                  `/mentor/projects/${project.id}/reports`,
                  accessToken,
                ).catch(() => [] as ProgressReport[]),
                apiRequest<Evaluation[]>(
                  `/mentor/projects/${project.id}/evaluations`,
                  accessToken,
                ).catch(() => [] as Evaluation[]),
                apiRequest<Contribution[]>(
                  `/mentor/projects/${project.id}/contributions`,
                  accessToken,
                ).catch(() => [] as Contribution[]),
              ]);
            return {
              team: projectTeam,
              reports: projectReports,
              evaluations: projectEvaluations,
              contributions: projectContributions,
            };
          }),
        );
        setReports(data.flatMap((item) => item.reports));
        setEvaluations(data.flatMap((item) => item.evaluations));
        setContributions(data.flatMap((item) => item.contributions));
        const teamForRequests =
          assignedProjects.find((item) => item.project.id === projectId)?.team;
        const proposalLists = await Promise.all(
          data.map((item) =>
            item.team
              ? apiRequest<AllocationProposal[]>(
                  `/mentor/teams/${item.team.id}/allocation-proposals`,
                  accessToken,
                )
              : Promise.resolve([]),
          ),
        );
        setAllocationProposals(proposalLists.flat());
        if (teamForRequests) {
          setAllocationShares(defaultAllocationShares(teamForRequests.members));
        }
      } else if (isLabAdmin) {
        const [allReports, allEvaluations, allContributions, allProposals] = await Promise.all([
          apiRequest<ProgressReport[]>('/lab-admin/reports', accessToken),
          apiRequest<Evaluation[]>('/lab-admin/evaluations', accessToken),
          apiRequest<Contribution[]>('/lab-admin/contributions', accessToken),
          apiRequest<Array<{ id: string; code: string; title: string }>>(
            '/lab-admin/proposals',
            accessToken,
          ).catch(() => []),
        ]);
        setProjects(
          allProposals.map((p) => ({
            project: { id: p.id, code: p.code, title: p.title },
            team: null,
          })),
        );
        setReports(allReports);
        setEvaluations(allEvaluations);
        setContributions(allContributions);
        setAllocationProposals([]);
      } else if (isEnterprise) {
        const [entReports, entEvaluations, myProposals] = await Promise.all([
          apiRequest<ProgressReport[]>('/enterprise/reports', accessToken),
          apiRequest<Evaluation[]>('/enterprise/evaluations', accessToken).catch(() => [] as Evaluation[]),
          apiRequest<Array<{ id: string; code: string; title: string }>>(
            '/projects/proposals/me',
            accessToken,
          ).catch(() => []),
        ]);
        setProjects(
          myProposals.map((p) => ({
            project: { id: p.id, code: p.code, title: p.title },
            team: null,
          })),
        );
        setReports(entReports);
        setEvaluations(entEvaluations);
        setContributions([]);
        setAllocationProposals([]);
      } else {
        const myTeam = await apiRequest<MyTeamView>('/talent/me/team', accessToken).catch(
          () => null,
        );
        const [myReports, myEvaluations, myContributions, proposals] =
          await Promise.all([
            apiRequest<ProgressReport[]>('/talent/me/reports', accessToken).catch(() => []),
            apiRequest<Evaluation[]>('/talent/me/evaluations', accessToken).catch(() => []),
            apiRequest<Contribution[]>('/talent/me/contributions', accessToken).catch(() => []),
            isLeader && myTeam
              ? apiRequest<AllocationProposal[]>(
                  '/talent/me/team/allocation-proposals',
                  accessToken,
                ).catch(() => [])
              : Promise.resolve([]),
          ]);
        if (myTeam) {
          setProjects([
            {
              project: myTeam.project,
              team: { id: myTeam.id, members: myTeam.members },
            },
          ]);
          setAllocationShares(defaultAllocationShares(myTeam.members));
          setSelectedProjectId(myTeam.project.id);
        } else {
          setProjects([]);
          setSelectedProjectId('');
        }
        setReports(myReports);
        setEvaluations(myEvaluations);
        setContributions(myContributions);
        setAllocationProposals(proposals);
      }
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : 'Không thể tải báo cáo và đánh giá.',
      );
    } finally {
      setLoading(false);
    }
  }, [accessToken, isLabAdmin, isLeader, isMentor, role, selectedProjectId]);

  useEffect(() => {
    void load();
  }, [load]);

  const runAction = async (
    key: string,
    action: () => Promise<unknown>,
    successMessage: string,
  ) => {
    setBusy(key);
    setError('');
    setNotice('');
    try {
      await action();
      await load();
      setNotice(successMessage);
    } catch (actionError) {
      setError(
        actionError instanceof Error
          ? actionError.message
          : 'Thao tác không thành công.',
      );
    } finally {
      setBusy('');
    }
  };

  const saveReport = async (event: FormEvent) => {
    event.preventDefault();
    if (!accessToken || !selectedProjectId) return;
    const selected = projects.find(
      (item) => item.project.id === selectedProjectId,
    );
    const editingReport = reports.find((report) => report.id === editReportId);
    const reportTeamId = editReportId
      ? editingReport?.teamId
      : mentorReportScope === 'TEAM'
        ? selected?.team?.id
        : undefined;
    const body = {
      ...reportForm,
      ...(isMentor && reportTeamId ? { teamId: reportTeamId } : {}),
    };
    await runAction(
      'save-report',
      async () => {
        const report = editReportId
          ? await apiRequest<ProgressReport>(
              `/reports/${editReportId}`,
              accessToken,
              { method: 'PATCH', body: JSON.stringify(body) },
            )
          : await apiRequest<ProgressReport>(
              isMentor
                ? `/mentor/projects/${selectedProjectId}/reports`
                : '/talent/me/reports',
              accessToken,
              { method: 'POST', body: JSON.stringify(body) },
            );
        if (report.status === 'DRAFT' || report.status === 'CHANGES_REQUESTED') {
          await apiRequest(`/reports/${report.id}/submit`, accessToken, {
            method: 'POST',
          });
        }
      },
      'Đã lưu và gửi báo cáo.',
    );
    setReportForm(emptyReportForm);
    setEditReportId('');
  };

  const startEditing = (report: ProgressReport) => {
    setEditReportId(report.id);
    setReportForm({
      periodType: report.periodType,
      periodStart: report.periodStart,
      periodEnd: report.periodEnd,
      summary: report.summary,
      progress: report.progress,
      blockers: report.blockers,
      nextSteps: report.nextSteps,
    });
  };

  const saveEvaluation = async (event: FormEvent) => {
    event.preventDefault();
    if (!accessToken || !selectedProjectId) return;
    await runAction(
      'save-evaluation',
      async () => {
        const draft = await apiRequest<Evaluation>(
          `/mentor/projects/${selectedProjectId}/evaluations`,
          accessToken,
          {
            method: 'POST',
            body: JSON.stringify({
              subjectUserId,
              periodStart,
              periodEnd,
              criteria: [{ criterion, feedback: criterionFeedback }],
              overallFeedback,
            }),
          },
        );
        await apiRequest(
          `/mentor/evaluations/${draft.id}/finalize`,
          accessToken,
          { method: 'POST' },
        );
      },
      'Đã chốt đánh giá và phản hồi.',
    );
    setCriterion('');
    setCriterionFeedback('');
    setOverallFeedback('');
    setSubjectUserId('');
  };

  const saveContribution = async (event: FormEvent) => {
    event.preventDefault();
    if (!accessToken || !selectedProjectId) return;
    await runAction(
      'save-contribution',
      () =>
        apiRequest(
          `/mentor/projects/${selectedProjectId}/contributions`,
          accessToken,
          {
            method: 'POST',
            body: JSON.stringify({
              userId: contributionUserId,
              periodStart: contributionPeriodStart,
              periodEnd: contributionPeriodEnd,
              description: contributionDescription,
            }),
          },
        ),
      'Đã ghi nhận đóng góp.',
    );
    setContributionDescription('');
    setContributionUserId('');
  };

  const selectedProject = projects.find(
    (item) => item.project.id === selectedProjectId,
  );
  const parsePercentToBps = (raw: string | undefined): number | null => {
    const trimmed = String(raw ?? '').trim().replace(',', '.');
    if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) return null;
    const bps = Math.round(Number(trimmed) * 100);
    return Number.isInteger(bps) && bps >= 0 && bps <= 10000 ? bps : null;
  };

  const enteredAllocationBps =
    selectedProject?.team?.members.reduce((total, member) => {
      const bps = parsePercentToBps(allocationShares[member.userId]);
      return total + (bps ?? 0);
    }, 0) ?? 0;

  const saveAllocationProposal = async (event: FormEvent) => {
    event.preventDefault();
    if (!accessToken || !selectedProject?.team) return;
    const allocations = selectedProject.team.members.map((member) => {
      const bps = parsePercentToBps(allocationShares[member.userId]);
      return {
        userId: member.userId,
        shareBps: bps ?? Number.NaN,
      };
    });
    if (
      allocations.some((allocation) => !Number.isInteger(allocation.shareBps)) ||
      allocations.reduce((total, allocation) => total + allocation.shareBps, 0) !==
        10000
    ) {
      setError('Tổng tỷ lệ phân bổ phải đúng 100.00%.');
      return;
    }
    const input = {
      periodStart: allocationPeriodStart,
      periodEnd: allocationPeriodEnd,
      allocations,
      rationale: allocationRationale,
    };
    await runAction(
      'save-allocation',
      () =>
        apiRequest(
          editingAllocationProposalId
            ? `/talent/me/team/allocation-proposals/${editingAllocationProposalId}`
            : '/talent/me/team/allocation-proposals',
          accessToken,
          {
            method: editingAllocationProposalId ? 'PATCH' : 'POST',
            body: JSON.stringify(input),
          },
        ),
      'Đã lưu đề xuất phân bổ để Mentor xem xét. Chưa có giao dịch tài chính nào được thực hiện.',
    );
    setEditingAllocationProposalId('');
    setAllocationRationale('');
  };

  const editAllocationProposal = (proposal: AllocationProposal) => {
    setEditingAllocationProposalId(proposal.id);
    setAllocationPeriodStart(proposal.periodStart);
    setAllocationPeriodEnd(proposal.periodEnd);
    setAllocationRationale(proposal.rationale);
    setAllocationShares(
      Object.fromEntries(
        proposal.allocations.map((allocation) => [
          allocation.userId,
          (allocation.shareBps / 100).toFixed(2),
        ]),
      ),
    );
  };

  const reviewAllocationProposal = (
    proposal: AllocationProposal,
    action: 'approve' | 'request-changes',
  ) =>
    runAction(
      `${action}-${proposal.id}`,
      () =>
        apiRequest(
          `/mentor/allocation-proposals/${proposal.id}/${action}`,
          accessToken ?? '',
          {
            method: 'POST',
            ...(action === 'request-changes'
              ? { body: JSON.stringify({ note: allocationReviewNote }) }
              : {}),
          },
        ),
      action === 'approve'
        ? 'Đã duyệt đề xuất nội bộ; không có giao dịch tài chính nào được thực hiện.'
        : 'Đã yêu cầu Leader chỉnh sửa đề xuất.',
    );

  const loadPerformanceSummary = () => {
    if (!accessToken || !selectedProject) return;
    const teamId = selectedProject.team?.id;
    if (isMentor && !teamId) {
      setError('Dự án chưa có Team để tổng hợp hiệu suất.');
      return;
    }
    void runAction(
      'team-performance',
      async () => {
        const query = new URLSearchParams({
          periodStart: performancePeriodStart,
          periodEnd: performancePeriodEnd,
        });
        const endpoint = isMentor
          ? `/mentor/teams/${teamId}/performance?${query}`
          : `/talent/me/team/performance?${query}`;
        const summary = await apiRequest<TeamPerformanceSummary>(
          endpoint,
          accessToken,
        );
        setPerformanceSummary(summary);
      },
      'Đã tổng hợp đóng góp và số đánh giá đã chốt.',
    );
  };

  const reviewAction = (
    report: ProgressReport,
    endpoint: string,
    body?: unknown,
  ) =>
    runAction(
      `${report.id}-${endpoint}`,
      () =>
        apiRequest(`/reports/${report.id}/${endpoint}`, accessToken ?? '', {
          method: 'POST',
          ...(body ? { body: JSON.stringify(body) } : {}),
        }),
      endpoint === 'approve' ? 'Đã duyệt báo cáo.' : 'Đã cập nhật trạng thái báo cáo.',
    );

  const finalizeEvaluation = (evaluation: Evaluation) =>
    runAction(
      `finalize-${evaluation.id}`,
      () =>
        apiRequest(
          `/mentor/evaluations/${evaluation.id}/finalize`,
          accessToken ?? '',
          { method: 'POST' },
        ),
      'Đã chốt đánh giá.',
    );

  const viewReportHistory = (reportId: string) =>
    runAction(
      `history-${reportId}`,
      async () => {
        const history = await apiRequest<ReportStateEvent[]>(
          `/reports/${reportId}/history`,
          accessToken ?? '',
        );
        setHistoryReportId(reportId);
        setReportHistory(history);
      },
      'Đã tải lịch sử báo cáo.',
    );

  if (loading) return <main><p>Đang tải báo cáo...</p></main>;

  const resolveMemberName = (memberId: string): string => {
    for (const item of projects) {
      const found = item.team?.members.find((m) => m.userId === memberId);
      if (found) return found.fullName;
    }
    return `Thành viên #${memberId.slice(0, 6)}`;
  };

  const resolveProjectLabel = (projectId: string): string => {
    const found = projects.find((item) => item.project.id === projectId);
    if (found) return `${found.project.code} — ${found.project.title}`;
    return `Dự án #${projectId.slice(0, 8)}`;
  };

  const formatReportStatusBadge = (status: ReportStatus) => {
    if (status === 'APPROVED') return { label: 'Đã phê duyệt', cls: 'badge-success' };
    if (status === 'SUBMITTED') return { label: 'Chờ tiếp nhận', cls: 'badge-info' };
    if (status === 'IN_REVIEW') return { label: 'Đang xem xét', cls: 'badge-warn' };
    if (status === 'CHANGES_REQUESTED') return { label: 'Cần chỉnh sửa', cls: 'badge-danger' };
    return { label: 'Bản nháp', cls: 'badge-neutral' };
  };

  const scopedReports =
    isMentor && selectedProjectId
      ? reports.filter((r) => r.projectId === selectedProjectId)
      : reports;
  const scopedEvaluations =
    isMentor && selectedProjectId
      ? evaluations.filter((e) => e.projectId === selectedProjectId)
      : evaluations;
  const scopedContributions =
    isMentor && selectedProjectId
      ? contributions.filter((c) => c.projectId === selectedProjectId)
      : contributions;

  const approvedReportCount = scopedReports.filter((r) => r.status === 'APPROVED').length;
  const pendingReportCount = scopedReports.filter((r) => ['SUBMITTED', 'IN_REVIEW'].includes(r.status)).length;
  const finalEvalCount = scopedEvaluations.filter((e) => e.status === 'EVALUATION_FINAL').length;

  const totalReportPages = Math.max(1, Math.ceil(scopedReports.length / PAGE_SIZE));
  const safeReportPage = Math.min(reportPage, totalReportPages);
  const pagedReports = scopedReports.slice((safeReportPage - 1) * PAGE_SIZE, safeReportPage * PAGE_SIZE);
  const totalEvalPages = Math.max(1, Math.ceil(scopedEvaluations.length / PAGE_SIZE));
  const safeEvalPage = Math.min(evalPage, totalEvalPages);
  const pagedEvaluations = scopedEvaluations.slice((safeEvalPage - 1) * PAGE_SIZE, safeEvalPage * PAGE_SIZE);
  const totalContribPages = Math.max(1, Math.ceil(scopedContributions.length / PAGE_SIZE));
  const safeContribPage = Math.min(contribPage, totalContribPages);
  const pagedContributions = scopedContributions.slice((safeContribPage - 1) * PAGE_SIZE, safeContribPage * PAGE_SIZE);

  const pageHeading =
    activeSection === 'evaluations'
      ? 'Đánh giá sinh viên'
      : activeSection === 'contributions'
        ? 'Ghi nhận đóng góp & Quỹ 70%'
        : 'Báo cáo tiến độ dự án';

  return (
    <main className="talent-page" style={{ maxWidth: 1120, margin: '0 auto' }}>
      <header className="page-header" style={{ marginBottom: 16 }}>
        <div>
          <h1>{pageHeading}</h1>
        </div>
      </header>

      <div className="dash-kpi-grid">
        <div className="dash-kpi-card accent-blue">
          <span className="dash-kpi-label">Tổng báo cáo</span>
          <strong className="dash-kpi-value">{scopedReports.length}</strong>
          <span className="dash-kpi-sub">Đã duyệt: {approvedReportCount}</span>
        </div>
        <div className="dash-kpi-card accent-warn">
          <span className="dash-kpi-label">Báo cáo chờ duyệt</span>
          <strong className="dash-kpi-value">{pendingReportCount}</strong>
          <span className="dash-kpi-sub">Cần tiếp nhận / review</span>
        </div>
        <div className="dash-kpi-card accent-green">
          <span className="dash-kpi-label">Đánh giá đã chốt</span>
          <strong className="dash-kpi-value">{finalEvalCount}</strong>
          <span className="dash-kpi-sub">Tổng phiếu đánh giá: {scopedEvaluations.length}</span>
        </div>
        <div className="dash-kpi-card accent-coral">
          <span className="dash-kpi-label">Ghi nhận đóng góp</span>
          <strong className="dash-kpi-value">{scopedContributions.length}</strong>
          <span className="dash-kpi-sub">Minh chứng chia quỹ 70%</span>
        </div>
      </div>

      {error && <div className="alert alert-error" role="alert" style={{ marginBottom: 14 }}>{error}</div>}
      {notice && <div className="alert alert-success" role="status" style={{ marginBottom: 14 }}>{notice}</div>}

      {isMentor && projects.length > 0 && (
        <section className="section-card" style={{ marginBottom: 20 }}>
          <div className="form-field">
            <label htmlFor="mentor-report-project">Dự án đang thao tác</label>
            <select
              id="mentor-report-project"
              value={selectedProjectId}
              onChange={(event) => {
                const nextId = event.target.value;
                setSelectedProjectId(nextId);
                setError('');
                setNotice('');
                const nextParams = new URLSearchParams(searchParams);
                if (nextId) nextParams.set('projectId', nextId);
                else nextParams.delete('projectId');
                setSearchParams(nextParams, { replace: true });
              }}
            >
              {projects.map(({ project }) => (
                <option key={project.id} value={project.id}>
                  {project.code} — {project.title}
                </option>
              ))}
            </select>
          </div>
        </section>
      )}

      {isMentor && projects.length === 0 && (
        <p className="compact-empty">Chưa có dự án được phân công cho Mentor.</p>
      )}

      {activeSection === 'reports' && (isLeader || (isMentor && Boolean(selectedProject))) && (
        <section className="section-card" style={{ marginBottom: 20 }}>
          <div className="section-card-header">
            <h2>{editReportId ? 'Cập nhật báo cáo' : 'Tạo báo cáo tháng / giai đoạn'}</h2>
          </div>
          <form onSubmit={saveReport} className="form-grid">
            {isMentor && (
              <label>
                Phạm vi báo cáo
                <select
                  value={mentorReportScope}
                  disabled={Boolean(editReportId)}
                  onChange={(event) =>
                    setMentorReportScope(
                      event.target.value === 'PROJECT' ? 'PROJECT' : 'TEAM',
                    )
                  }
                >
                  <option value="TEAM" disabled={!selectedProject?.team}>
                    Team
                  </option>
                  <option value="PROJECT">Project</option>
                </select>
              </label>
            )}
            <label>
              Loại kỳ
              <select
                value={reportForm.periodType}
                onChange={(event) =>
                  setReportForm({
                    ...reportForm,
                    periodType: event.target.value as ReportForm['periodType'],
                  })
                }
              >
                <option value="MONTH">Tháng</option>
                <option value="PHASE">Giai đoạn</option>
              </select>
            </label>
            <label>
              Từ ngày
              <input
                type="date"
                required
                value={reportForm.periodStart}
                onChange={(event) =>
                  setReportForm({ ...reportForm, periodStart: event.target.value })
                }
              />
            </label>
            <label>
              Đến ngày
              <input
                type="date"
                required
                value={reportForm.periodEnd}
                onChange={(event) =>
                  setReportForm({ ...reportForm, periodEnd: event.target.value })
                }
              />
            </label>
            {([
              ['summary', 'Tóm tắt'],
              ['progress', 'Tiến độ'],
              ['blockers', 'Vướng mắc'],
              ['nextSteps', 'Bước tiếp theo'],
            ] as const).map(([field, label]) => (
              <label key={field} style={{ display: 'block', marginTop: 8 }}>
                {label}
                <textarea
                  required={field !== 'blockers'}
                  maxLength={5000}
                  value={reportForm[field]}
                  onChange={(event) =>
                    setReportForm({ ...reportForm, [field]: event.target.value })
                  }
                />
              </label>
            ))}
            <div className="form-field-full btn-group">
              <button className="button button-primary" type="submit" disabled={busy === 'save-report'}>
                {busy === 'save-report' ? 'Đang lưu...' : 'Lưu và gửi báo cáo'}
              </button>
              {editReportId && (
                <button
                  className="button button-secondary"
                  type="button"
                  onClick={() => {
                    setEditReportId('');
                    setReportForm(emptyReportForm);
                  }}
                >
                  Hủy sửa
                </button>
              )}
            </div>
          </form>
        </section>
      )}

      {activeSection === 'evaluations' && isMentor && selectedProject?.team && (
        <section className="section-card" style={{ marginBottom: 20 }}>
          <div className="section-card-header">
            <h2>Tạo phiếu đánh giá sinh viên</h2>
          </div>
          <form onSubmit={saveEvaluation} className="form-grid">
            <label>
              Thành viên
              <select
                required
                value={subjectUserId}
                onChange={(event) => setSubjectUserId(event.target.value)}
              >
                <option value="">Chọn thành viên</option>
                {selectedProject.team.members.map((member) => (
                  <option key={member.userId} value={member.userId}>
                    {member.fullName} ({member.role})
                  </option>
                ))}
              </select>
            </label>
            <label>
              Từ ngày
              <input type="date" required value={periodStart} onChange={(event) => setPeriodStart(event.target.value)} />
            </label>
            <label>
              Đến ngày
              <input type="date" required value={periodEnd} onChange={(event) => setPeriodEnd(event.target.value)} />
            </label>
            <label>
              Tiêu chí rubric
              <input required value={criterion} onChange={(event) => setCriterion(event.target.value)} />
            </label>
            <label>
              Feedback tiêu chí
              <textarea required value={criterionFeedback} onChange={(event) => setCriterionFeedback(event.target.value)} />
            </label>
            <label>
              Feedback tổng quan
              <textarea required value={overallFeedback} onChange={(event) => setOverallFeedback(event.target.value)} />
            </label>
            <div className="form-field-full btn-group">
              <button className="button button-primary" type="submit" disabled={busy === 'save-evaluation'}>
                {busy === 'save-evaluation' ? 'Đang lưu...' : 'Chốt đánh giá'}
              </button>
            </div>
          </form>
        </section>
      )}

      {activeSection === 'contributions' && isMentor && selectedProject?.team && (
        <section className="section-card" style={{ marginBottom: 20 }}>
          <div className="section-card-header">
            <h2>Ghi nhận đóng góp thành viên</h2>
          </div>
          <form onSubmit={saveContribution} className="form-grid">
            <label>
              Thành viên
              <select
                required
                value={contributionUserId}
                onChange={(event) => setContributionUserId(event.target.value)}
              >
                <option value="">Chọn thành viên</option>
                {selectedProject.team.members.map((member) => (
                  <option key={member.userId} value={member.userId}>
                    {member.fullName}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Từ ngày
              <input
                type="date"
                required
                value={contributionPeriodStart}
                onChange={(event) => setContributionPeriodStart(event.target.value)}
              />
            </label>
            <label>
              Đến ngày
              <input
                type="date"
                required
                value={contributionPeriodEnd}
                onChange={(event) => setContributionPeriodEnd(event.target.value)}
              />
            </label>
            <label>
              Mô tả đóng góp
              <textarea
                required
                maxLength={2000}
                value={contributionDescription}
                onChange={(event) => setContributionDescription(event.target.value)}
              />
            </label>
            <div className="form-field-full action-bar" style={{ marginTop: 0 }}>
              <button type="submit" className="button button-primary" disabled={busy === 'save-contribution'}>
                Ghi nhận đóng góp
              </button>
            </div>
          </form>
        </section>
      )}

      {activeSection === 'contributions' && isLeader && selectedProject?.team && (
        <section className="section-card" style={{ marginBottom: 20 }}>
          <div className="section-card-header">
            <h2>Đề xuất phân bổ quỹ 70% nội bộ</h2>
          </div>
          <form
            onSubmit={saveAllocationProposal}
            className="form-grid"
            style={{ border: 0, boxShadow: 'none', padding: 0, background: 'transparent' }}
          >
            <label className="form-field">
              Từ ngày
              <input
                type="date"
                required
                value={allocationPeriodStart}
                onChange={(event) => setAllocationPeriodStart(event.target.value)}
              />
            </label>
            <label className="form-field">
              Đến ngày
              <input
                type="date"
                required
                value={allocationPeriodEnd}
                onChange={(event) => setAllocationPeriodEnd(event.target.value)}
              />
            </label>
            {selectedProject.team.members.map((member) => (
              <label className="form-field" key={member.userId}>
                {member.fullName} — tỷ lệ (%)
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  required
                  value={allocationShares[member.userId] ?? ''}
                  onChange={(event) =>
                    setAllocationShares({
                      ...allocationShares,
                      [member.userId]: event.target.value,
                    })
                  }
                />
              </label>
            ))}
            <div className="form-field-full" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span
                className={`status-badge ${
                  enteredAllocationBps === 10000 ? 'badge-success' : 'badge-danger'
                }`}
              >
                Tổng tỷ lệ: {(enteredAllocationBps / 100).toFixed(2)}% / 100.00%
              </span>
            </div>
            <label className="form-field form-field-full">
              Lý do đề xuất
              <textarea
                rows={3}
                required
                minLength={3}
                maxLength={2000}
                value={allocationRationale}
                onChange={(event) => setAllocationRationale(event.target.value)}
              />
            </label>
            <div className="form-field-full action-bar" style={{ marginTop: 0 }}>
              <button type="submit" className="button button-primary" disabled={Boolean(busy)}>
                {editingAllocationProposalId
                  ? 'Cập nhật đề xuất'
                  : 'Gửi đề xuất'}
              </button>
              {editingAllocationProposalId && (
                <button
                  type="button"
                  className="button button-outline"
                  onClick={() => {
                    setEditingAllocationProposalId('');
                    setAllocationRationale('');
                    setAllocationShares(
                      defaultAllocationShares(selectedProject.team!.members),
                    );
                  }}
                >
                  Hủy chỉnh sửa
                </button>
              )}
            </div>
          </form>
          <h3>Lịch sử đề xuất</h3>
          {allocationProposals.length === 0 && <p>Chưa có đề xuất phân bổ.</p>}
          {allocationProposals.map((proposal) => (
            <article
              key={proposal.id}
              style={{ border: '1px solid #ddd', padding: 12, margin: '12px 0' }}
            >
              <p>
                Kỳ: {proposal.periodStart} — {proposal.periodEnd} ·{' '}
                <strong>{proposal.status}</strong>
              </p>
              <p>{proposal.rationale}</p>
              <ul>
                {proposal.allocations.map((allocation) => (
                  <li key={allocation.userId}>
                    {selectedProject.team!.members.find(
                      (member) => member.userId === allocation.userId,
                    )?.fullName ?? allocation.userId}
                    : {(allocation.shareBps / 100).toFixed(2)}%
                  </li>
                ))}
              </ul>
              {proposal.reviewNote && <p>Phản hồi Mentor: {proposal.reviewNote}</p>}
              {proposal.events.map((event) => (
                <p key={`${proposal.id}-${event.createdAt}-${event.action}`}>
                  {event.createdAt} — {event.action}
                  {event.note ? `: ${event.note}` : ''}
                </p>
              ))}
              {proposal.status !== 'APPROVED' && (
                <button
                  type="button"
                  disabled={Boolean(busy)}
                  onClick={() => editAllocationProposal(proposal)}
                >
                  Chỉnh sửa đề xuất
                </button>
              )}
            </article>
          ))}
        </section>
      )}

      {activeSection === 'contributions' && isMentor && selectedProject?.team && (
        <section className="section-card" style={{ marginBottom: 20 }}>
          <h2>Duyệt đề xuất phân bổ nội bộ</h2>
          {allocationProposals
            .filter((proposal) => proposal.teamId === selectedProject.team?.id)
            .map((proposal) => (
              <article
                key={proposal.id}
                style={{ border: '1px solid #ddd', padding: 12, margin: '12px 0' }}
              >
                <p>
                  Kỳ: {proposal.periodStart} — {proposal.periodEnd} ·{' '}
                  <strong>{proposal.status}</strong>
                </p>
                <p>Leader: {proposal.proposerUserId}</p>
                <p>{proposal.rationale}</p>
                <ul>
                  {proposal.allocations.map((allocation) => (
                    <li key={allocation.userId}>
                      {selectedProject.team!.members.find(
                        (member) => member.userId === allocation.userId,
                      )?.fullName ?? allocation.userId}
                      : {(allocation.shareBps / 100).toFixed(2)}%
                    </li>
                  ))}
                </ul>
                {proposal.reviewNote && <p>Ghi chú: {proposal.reviewNote}</p>}
                {proposal.status === 'PENDING' && (
                  <>
                    <button
                      type="button"
                      disabled={Boolean(busy)}
                      onClick={() => void reviewAllocationProposal(proposal, 'approve')}
                    >
                      Duyệt đề xuất
                    </button>
                    <label>
                      Yêu cầu chỉnh sửa
                      <input
                        value={allocationReviewNote}
                        onChange={(event) =>
                          setAllocationReviewNote(event.target.value)
                        }
                      />
                    </label>
                    <button
                      type="button"
                      disabled={Boolean(busy) || allocationReviewNote.trim().length < 3}
                      onClick={() =>
                        void reviewAllocationProposal(proposal, 'request-changes')
                      }
                    >
                      Trả yêu cầu chỉnh sửa
                    </button>
                  </>
                )}
              </article>
            ))}
          {allocationProposals.filter(
            (proposal) =>
              proposal.teamId === selectedProject.team?.id &&
              proposal.status === 'PENDING',
          ).length === 0 && <p>Không có đề xuất đang chờ duyệt.</p>}
        </section>
      )}

      {activeSection === 'contributions' && (isLeader || (isMentor && Boolean(selectedProject?.team))) && (
        <section className="section-card" style={{ marginBottom: 20 }}>
          <div className="section-card-header">
            <h2>Báo cáo hiệu suất nhóm</h2>
          </div>
          <div className="form-grid">
            <label className="form-field">
              Từ ngày
              <input
                type="date"
                required
                value={performancePeriodStart}
                onChange={(event) => {
                  setPerformancePeriodStart(event.target.value);
                  setPerformanceSummary(null);
                }}
              />
            </label>
            <label className="form-field">
              Đến ngày
              <input
                type="date"
                required
                value={performancePeriodEnd}
                onChange={(event) => {
                  setPerformancePeriodEnd(event.target.value);
                  setPerformanceSummary(null);
                }}
              />
            </label>
            <div className="form-field-full action-bar" style={{ marginTop: 0 }}>
              <button
                type="button"
                className="button button-primary"
                disabled={Boolean(busy) || !performancePeriodStart || !performancePeriodEnd}
                onClick={loadPerformanceSummary}
              >
                Tổng hợp hiệu suất
              </button>
            </div>
          </div>
          {performanceSummary && (
            <div>
              <p>
                Kỳ: {performanceSummary.periodStart} — {performanceSummary.periodEnd}
              </p>
              <p>
                Tổng: {performanceSummary.totals.contributionCount} đóng góp ·{' '}
                {performanceSummary.totals.finalizedEvaluationCount} đánh giá đã chốt
              </p>
              {performanceSummary.members.map((member) => (
                <article key={member.userId}>
                  <h3>
                    {selectedProject?.team?.members.find(
                      (item) => item.userId === member.userId,
                    )?.fullName ?? member.userId}
                  </h3>
                  <p>
                    {member.contributionCount} đóng góp ·{' '}
                    {member.finalizedEvaluationCount} đánh giá đã chốt
                  </p>
                  <ul>
                    {member.contributions.map((item, index) => (
                      <li key={`${member.userId}-${item.periodStart}-${index}`}>
                        {item.periodStart} — {item.periodEnd}: {item.description}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {activeSection === 'reports' && (
        <section>
          <h2 style={{ marginBottom: 12 }}>Danh sách báo cáo ({scopedReports.length})</h2>
          {scopedReports.length === 0 && <p className="compact-empty">Chưa có báo cáo nào.</p>}
          <div style={{ display: 'grid', gap: 10 }}>
            {pagedReports.map((report) => {
              const st = formatReportStatusBadge(report.status);
              const isOpen = expandedReportId === report.id;
              return (
                <article key={report.id} className="compact-row-card">
                  <div
                    className="compact-row-header"
                    role="button"
                    tabIndex={0}
                    aria-expanded={isOpen}
                    onClick={() => setExpandedReportId(isOpen ? null : report.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setExpandedReportId(isOpen ? null : report.id);
                      }
                    }}
                  >
                    <div className="compact-row-main">
                      <h3 className="compact-row-title">
                        {report.periodType === 'MONTH' ? 'Báo cáo tháng' : 'Báo cáo giai đoạn'} · {report.periodStart} → {report.periodEnd}
                      </h3>
                      <p className="compact-row-meta">
                        {(isLabAdmin || isMentor) ? `${resolveProjectLabel(report.projectId)} · ` : ''}
                        Phiên bản {report.version}
                      </p>
                    </div>
                    <div className="compact-row-actions">
                      <span className={`status-badge ${st.cls}`}>{st.label}</span>
                      <span className={`row-chevron ${isOpen ? 'open' : ''}`} aria-hidden="true">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M9 18l6-6-6-6" />
                        </svg>
                      </span>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="compact-row-detail">
                      <p><strong>Tóm tắt:</strong> {report.summary}</p>
                      <p><strong>Tiến độ:</strong> {report.progress}</p>
                      {report.blockers && <p><strong>Vướng mắc:</strong> {report.blockers}</p>}
                      <p><strong>Bước tiếp theo:</strong> {report.nextSteps}</p>
                      {report.reviewNote && (
                        <div className="alert alert-success" style={{ margin: '10px 0' }}>
                          <strong>Nhận xét phê duyệt:</strong> {report.reviewNote}
                        </div>
                      )}
                      <FileAttachmentsPanel
                        category="REPORT_DOCUMENT"
                        reportId={report.id}
                        canUpload={
                          isMentor || isLabAdmin || report.authorUserId === user?.id
                        }
                      />
                      <div className="btn-group">
                        <button
                          className="button button-outline button-sm"
                          disabled={Boolean(busy)}
                          onClick={() => void viewReportHistory(report.id)}
                        >
                          Xem lịch sử
                        </button>
                        {(isMentor || isLabAdmin) && report.status === 'SUBMITTED' && (
                          <button
                            className="button button-primary button-sm"
                            disabled={Boolean(busy)}
                            onClick={() => void reviewAction(report, 'start-review')}
                          >
                            Tiếp nhận review
                          </button>
                        )}
                        {(isMentor || isLabAdmin) && report.status === 'IN_REVIEW' && (
                          <>
                            <button
                              className="button button-success button-sm"
                              disabled={Boolean(busy)}
                              onClick={() => void reviewAction(report, 'approve')}
                            >
                              Phê duyệt báo cáo
                            </button>
                            <input
                              aria-label="Nhận xét yêu cầu chỉnh sửa"
                              placeholder="Ghi chú bắt buộc khi trả chỉnh sửa"
                              style={{ minWidth: 220, flex: '1 1 220px' }}
                              value={reviewNote}
                              onChange={(event) => setReviewNote(event.target.value)}
                            />
                            <button
                              className="button button-outline button-sm"
                              disabled={Boolean(busy) || !reviewNote.trim()}
                              onClick={() =>
                                void reviewAction(report, 'request-changes', { note: reviewNote })
                              }
                            >
                              Yêu cầu chỉnh sửa
                            </button>
                          </>
                        )}
                        {(isLeader || isMentor) &&
                          report.authorUserId === user?.id &&
                          ['DRAFT', 'CHANGES_REQUESTED'].includes(report.status) && (
                            <button className="button button-outline button-sm" onClick={() => startEditing(report)}>
                              Sửa và gửi lại
                            </button>
                          )}
                      </div>
                      {historyReportId === report.id && (
                        <ol style={{ marginTop: 12, paddingLeft: 20 }}>
                          {reportHistory.map((event) => (
                            <li key={event.id}>
                              {new Date(event.createdAt).toLocaleString('vi-VN')} — {event.action} ({event.fromStatus ?? '—'} → {event.toStatus})
                              {event.note && `: ${event.note}`}
                            </li>
                          ))}
                        </ol>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
          {scopedReports.length > PAGE_SIZE && (
            <div className="pagination-bar">
              <span>Trang {safeReportPage} / {totalReportPages} ({scopedReports.length} báo cáo)</span>
              <div className="btn-group">
                <button
                  type="button"
                  className="button button-secondary"
                  disabled={reportPage <= 1}
                  onClick={() => setReportPage((p) => Math.max(1, p - 1))}
                >
                  Trang trước
                </button>
                <button
                  type="button"
                  className="button button-secondary"
                  disabled={reportPage >= totalReportPages}
                  onClick={() => setReportPage((p) => Math.min(totalReportPages, p + 1))}
                >
                  Trang sau
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {activeSection === 'evaluations' && (
        <section>
          <h2 style={{ marginBottom: 12 }}>Danh sách đánh giá ({scopedEvaluations.length})</h2>
          <div style={{ display: 'grid', gap: 10 }}>
            {pagedEvaluations.map((evaluation) => {
              const isOpen = expandedEvalId === evaluation.id;
              return (
                <article key={evaluation.id} className="compact-row-card">
                  <div
                    className="compact-row-header"
                    role="button"
                    tabIndex={0}
                    aria-expanded={isOpen}
                    onClick={() => setExpandedEvalId(isOpen ? null : evaluation.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setExpandedEvalId(isOpen ? null : evaluation.id);
                      }
                    }}
                  >
                    <div className="compact-row-main">
                      <h3 className="compact-row-title">
                        {(isLabAdmin || isMentor)
                          ? evaluation.subjectFullName ||
                            resolveMemberName(evaluation.subjectUserId)
                          : `Đánh giá kỳ ${evaluation.periodStart} → ${evaluation.periodEnd}`}
                      </h3>
                      <p className="compact-row-meta">
                        Kỳ: {evaluation.periodStart} → {evaluation.periodEnd} · {evaluation.criteria.length} tiêu chí
                      </p>
                    </div>
                    <div className="compact-row-actions">
                      <span
                        className={`status-badge ${
                          evaluation.status === 'EVALUATION_FINAL' ? 'badge-success' : 'badge-warn'
                        }`}
                      >
                        {evaluation.status === 'EVALUATION_FINAL' ? 'Đã chốt' : 'Bản nháp'}
                      </span>
                      <span className={`row-chevron ${isOpen ? 'open' : ''}`} aria-hidden="true">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M9 18l6-6-6-6" />
                        </svg>
                      </span>
                    </div>
                  </div>
                  {isOpen && (
                    <div className="compact-row-detail">
                      {evaluation.criteria.map((item, index) => (
                        <p key={`${evaluation.id}-${index}`}>
                          <strong>{item.criterion}:</strong> {item.feedback}
                        </p>
                      ))}
                      <p><strong>Nhận xét chung:</strong> {evaluation.overallFeedback}</p>
                      {isMentor && (
                        <div className="field-helper" style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--line)' }}>
                          <p style={{ margin: '2px 0' }}>
                            <strong>Sinh viên xác nhận:</strong>{' '}
                            {evaluation.candidateAcknowledgedAt
                              ? new Date(evaluation.candidateAcknowledgedAt).toLocaleString('vi-VN')
                              : 'Chưa xác nhận'}
                          </p>
                          <p style={{ margin: '2px 0' }}>
                            <strong>Phản hồi từ sinh viên:</strong>{' '}
                            {evaluation.candidateFeedback ?? 'Chưa có phản hồi'}
                          </p>
                        </div>
                      )}
                      {!isMentor && !isLabAdmin && !isEnterprise && evaluation.status === 'EVALUATION_FINAL' && (
                        <div className="field-helper" style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--line)' }}>
                          <p style={{ margin: '2px 0' }}>
                            <strong>Trạng thái xác nhận của bạn:</strong>{' '}
                            {evaluation.candidateAcknowledgedAt
                              ? `Đã xác nhận lúc ${new Date(evaluation.candidateAcknowledgedAt).toLocaleString('vi-VN')}`
                              : 'Chưa xác nhận'}
                          </p>
                          {evaluation.candidateFeedback && (
                            <p style={{ margin: '4px 0' }}>
                              <strong>Phản hồi đã gửi:</strong> {evaluation.candidateFeedback}
                            </p>
                          )}
                          <div className="btn-group" style={{ marginTop: 8 }}>
                            {!evaluation.candidateAcknowledgedAt && (
                              <button
                                type="button"
                                className="button button-primary button-sm"
                                disabled={Boolean(busy)}
                                onClick={() =>
                                  void runAction(
                                    `ack-eval-${evaluation.id}`,
                                    () =>
                                      apiRequest(
                                        `/talent/evaluations/${evaluation.id}/acknowledge`,
                                        accessToken!,
                                        { method: 'POST' },
                                      ),
                                    'Đã xác nhận đã đọc phiếu đánh giá từ Mentor.',
                                  )
                                }
                              >
                                Xác nhận phiếu đánh giá
                              </button>
                            )}
                            <button
                              type="button"
                              className="button button-secondary button-sm"
                              disabled={Boolean(busy)}
                              onClick={() => {
                                const feedbackText = window.prompt(
                                  'Nhập phản hồi của bạn về phiếu đánh giá này (tối thiểu 3 ký tự):',
                                  evaluation.candidateFeedback || '',
                                );
                                if (feedbackText && feedbackText.trim().length >= 3) {
                                  void runAction(
                                    `fb-eval-${evaluation.id}`,
                                    () =>
                                      apiRequest(
                                        `/talent/evaluations/${evaluation.id}/feedback`,
                                        accessToken!,
                                        {
                                          method: 'POST',
                                          body: JSON.stringify({ feedback: feedbackText.trim() }),
                                        },
                                      ),
                                    'Đã gửi phản hồi phiếu đánh giá tới Mentor.',
                                  );
                                }
                              }}
                            >
                              {evaluation.candidateFeedback ? 'Cập nhật phản hồi' : 'Gửi phản hồi'}
                            </button>
                          </div>
                        </div>
                      )}
                      {isMentor && evaluation.status === 'EVALUATION_DRAFT' && (
                        <div className="btn-group">
                          <button
                            className="button button-primary button-sm"
                            disabled={Boolean(busy)}
                            onClick={() => void finalizeEvaluation(evaluation)}
                          >
                            Chốt đánh giá chính thức
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
          {scopedEvaluations.length === 0 && (
            <p className="compact-empty">Chưa có phiếu đánh giá nào được phép hiển thị.</p>
          )}
          {scopedEvaluations.length > PAGE_SIZE && (
            <div className="pagination-bar">
              <span>Trang {safeEvalPage} / {totalEvalPages} ({scopedEvaluations.length} đánh giá)</span>
              <div className="btn-group">
                <button
                  type="button"
                  className="button button-secondary"
                  disabled={evalPage <= 1}
                  onClick={() => setEvalPage((p) => Math.max(1, p - 1))}
                >
                  Trang trước
                </button>
                <button
                  type="button"
                  className="button button-secondary"
                  disabled={evalPage >= totalEvalPages}
                  onClick={() => setEvalPage((p) => Math.min(totalEvalPages, p + 1))}
                >
                  Trang sau
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {activeSection === 'contributions' && (
        <section>
          <h2>Danh sách ghi nhận đóng góp ({scopedContributions.length})</h2>
          {pagedContributions.map((record) => (
            <article key={record.id} className="report-card">
              <div className="lab-admin-card-header">
                <strong>
                  Kỳ {record.periodStart} → {record.periodEnd}
                  {(isLabAdmin || isMentor) &&
                    ` · ${record.memberFullName || resolveMemberName(record.userId)}`}
                </strong>
                <span className="status-badge badge-info">Đã ghi nhận</span>
              </div>
              <p style={{ marginTop: 8 }}>{record.description}</p>
            </article>
          ))}
          {scopedContributions.length === 0 && (
            <p className="compact-empty">Chưa có ghi nhận đóng góp nào.</p>
          )}
          {scopedContributions.length > PAGE_SIZE && (
            <div className="pagination-bar">
              <span>Trang {safeContribPage} / {totalContribPages} ({scopedContributions.length} ghi nhận)</span>
              <div className="btn-group">
                <button
                  type="button"
                  className="button button-secondary"
                  disabled={contribPage <= 1}
                  onClick={() => setContribPage((p) => Math.max(1, p - 1))}
                >
                  Trang trước
                </button>
                <button
                  type="button"
                  className="button button-secondary"
                  disabled={contribPage >= totalContribPages}
                  onClick={() => setContribPage((p) => Math.min(totalContribPages, p + 1))}
                >
                  Trang sau
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </main>
  );
};
