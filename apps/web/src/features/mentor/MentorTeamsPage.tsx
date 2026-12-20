import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../../core/auth/AuthContext';
import { API_BASE } from '../../core/config/api';
import { FileAttachmentsPanel } from '../files/FileAttachmentsPanel';
import { MilestoneDeliverablesPanel } from '../finance/MilestoneDeliverablesPanel';
import { TaskProgressTimeline } from '../tasks/TaskProgressTimeline';
import {
  formatDeadline,
  formatTaskStatus,
  parseSubmissionContent,
} from '../tasks/taskUiHelpers';
import {
  ParsedTemplateTaskRow,
  parseTaskTemplateCsv,
} from '../tasks/csvTemplateParser';

interface TeamMember {
  userId: string;
  applicationId: string;
  fullName: string;
  role: 'MEMBER' | 'LEADER';
}

interface Team {
  id: string;
  status: 'FORMING' | 'ACTIVE';
  members: TeamMember[];
  leaderHistory: Array<{ subjectUserId: string; previousUserId: string | null }>;
}

interface EligibleApplication {
  applicationId: string;
  userId: string;
  fullName: string;
}

interface ProjectTeamView {
  project: {
    id: string;
    code: string;
    title: string;
    minTeamSize: number;
    maxTeamSize: number;
  };
  team: Team | null;
  eligibleApplications: EligibleApplication[];
}

interface TemplateMetadata {
  id: string;
  name: string;
  kind: 'TASK' | 'MILESTONE';
  version: string;
  approvalStatus: 'DEMO/NOT_APPROVED';
  documentName: string;
  fileReference: null;
}

interface Task {
  id: string;
  title: string;
  description: string;
  dueAt: string | null;
  status: string;
  assignmentType: 'INDIVIDUAL' | 'TEAM' | null;
  assignedUserId: string | null;
  templateId: string;
  templateVersion: string;
  submissions: Array<{
    id: string;
    version: number;
    content: string;
    templateVersion: string;
    submittedBy: string;
    submittedAt: string;
  }>;
  stateHistory: Array<{
    id: string;
    fromStatus: string;
    toStatus: string;
    action: string;
    actorUserId: string;
    note: string | null;
  }>;
  milestones: Array<{
    id: string;
    title: string;
    status: string;
    dueAt: string | null;
    assignmentType: 'INDIVIDUAL' | 'TEAM' | null;
    assignedUserId: string | null;
    templateId: string;
    templateVersion: string;
    submissions: Task['submissions'];
    stateHistory: Task['stateHistory'];
  }>;
}

interface ProjectWorkspace extends ProjectTeamView {
  templates: TemplateMetadata[];
  tasks: Task[];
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

export const MentorTeamsPage: React.FC = () => {
  const { accessToken } = useAuth();
  const [searchParams] = useSearchParams();
  const activeSection =
    searchParams.get('section') === 'tasks'
      ? 'tasks'
      : searchParams.get('section') === 'deliverables'
        ? 'deliverables'
        : 'overview';
  const [workspaces, setWorkspaces] = useState<ProjectWorkspace[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [selectedApplications, setSelectedApplications] = useState<
    Record<string, string[]>
  >({});
  const [newMemberApplications, setNewMemberApplications] = useState<
    Record<string, string>
  >({});
  const [pendingLeaders, setPendingLeaders] = useState<Record<string, string>>({});
  const [taskDrafts, setTaskDrafts] = useState<
    Record<string, { title: string; description: string; dueAt: string; assignee: string }>
  >({});
  const [loading, setLoading] = useState(true);
  const [busyKey, setBusyKey] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [importPreview, setImportPreview] = useState<ParsedTemplateTaskRow[]>([]);
  const [importFileName, setImportFileName] = useState('');

  const load = useCallback(async () => {
    if (!accessToken) {
      setLoading(false);
      setError('Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const projects = await apiRequest<ProjectTeamView[]>(
        '/mentor/me/teams',
        accessToken,
      );
      const fullWorkspaces = await Promise.all(
        projects.map(async (project) => {
          const [templates, tasks] = await Promise.all([
            apiRequest<TemplateMetadata[]>(
              `/mentor/projects/${project.project.id}/templates`,
              accessToken,
            ),
            apiRequest<Task[]>(
              `/mentor/projects/${project.project.id}/tasks`,
              accessToken,
            ),
          ]);
          return { ...project, templates, tasks };
        }),
      );
      setWorkspaces(fullWorkspaces);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : 'Không thể tải dữ liệu Team và công việc.',
      );
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    setError('');
    setNotice('');
  }, [selectedProjectId, activeSection]);

  const runAction = async (
    key: string,
    action: () => Promise<unknown>,
    successMessage: string,
  ) => {
    setBusyKey(key);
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
      setBusyKey('');
    }
  };

  const toggleApplication = (projectId: string, applicationId: string) => {
    setSelectedApplications((current) => {
      const selected = current[projectId] ?? [];
      return {
        ...current,
        [projectId]: selected.includes(applicationId)
          ? selected.filter((item) => item !== applicationId)
          : [...selected, applicationId],
      };
    });
  };

  const updateTaskDraft = (
    projectId: string,
    field: 'title' | 'description' | 'dueAt' | 'assignee',
    value: string,
  ) => {
    setTaskDrafts((current) => {
      const draft = current[projectId] ?? {
        title: '',
        description: '',
        dueAt: '',
        assignee: '',
      };
      return {
        ...current,
        [projectId]: { ...draft, [field]: value },
      };
    });
  };

  if (loading) return <main className="ops-page">Đang tải Team và kế hoạch công việc...</main>;

  const activeWorkspace =
    workspaces.find((w) => w.project.id === selectedProjectId) ??
    workspaces.find((w) => Boolean(w.team)) ??
    workspaces[0] ??
    null;

  const sectionHeading =
    activeSection === 'tasks'
      ? 'Giao việc & Duyệt Task'
      : activeSection === 'deliverables'
        ? 'Bàn giao cột mốc cho Doanh nghiệp (70/20/10)'
        : 'Đội hình nhóm & Bổ nhiệm Leader';

  return (
    <main className="ops-page" style={{ maxWidth: 1120, margin: '0 auto' }}>
      <header className="ops-header" style={{ marginBottom: 16 }}>
        <h1>{sectionHeading}</h1>
      </header>

      {error && <div className="alert alert-error" role="alert" style={{ marginBottom: 14 }}>{error}</div>}
      {notice && <div className="alert alert-success" role="status" style={{ marginBottom: 14 }}>{notice}</div>}

      {workspaces.length === 0 && !error && (
        <p className="compact-empty">Chưa có dự án được phân công cho bạn.</p>
      )}

      {workspaces.length > 0 && activeWorkspace && (() => {
        const { project, team, eligibleApplications, templates, tasks } = activeWorkspace;
        const selected = selectedApplications[project.id] ?? [];
        const taskTemplate = templates.find((item) => item.kind === 'TASK');
        const completedTaskCount = tasks.filter((t) => t.status === 'COMPLETED').length;
        const waitingReviewCount = tasks.filter((t) => t.status === 'SUBMITTED_FOR_REVIEW').length;

        return (
          <>
            <section className="section-card" style={{ marginBottom: 18 }}>
              <div className="form-field">
                <label htmlFor="mentor-team-project-select">Dự án đang thao tác</label>
                <select
                  id="mentor-team-project-select"
                  value={project.id}
                  onChange={(e) => setSelectedProjectId(e.target.value)}
                >
                  {workspaces.map((w) => (
                    <option key={w.project.id} value={w.project.id}>
                      {w.project.code} — {w.project.title} {w.team ? `(${w.team.members.length} thành viên)` : '(Chưa lập nhóm)'}
                    </option>
                  ))}
                </select>
              </div>
            </section>

            <div className="dash-kpi-grid">
              <div className="dash-kpi-card accent-blue">
                <span className="dash-kpi-label">Thành viên nhóm</span>
                <strong className="dash-kpi-value">{team?.members.length ?? 0}</strong>
                <span className="dash-kpi-sub">Quy mô: {project.minTeamSize}–{project.maxTeamSize} SV</span>
              </div>
              <div className="dash-kpi-card accent-green">
                <span className="dash-kpi-label">Công việc hoàn thành</span>
                <strong className="dash-kpi-value">{completedTaskCount} / {tasks.length}</strong>
                <span className="dash-kpi-sub">Đã duyệt hoàn tất</span>
              </div>
              <div className="dash-kpi-card accent-warn">
                <span className="dash-kpi-label">Chờ Mentor duyệt</span>
                <strong className="dash-kpi-value">{waitingReviewCount}</strong>
                <span className="dash-kpi-sub">Sinh viên vừa nộp kết quả</span>
              </div>
              <div className="dash-kpi-card accent-coral">
                <span className="dash-kpi-label">Ứng viên sẵn sàng</span>
                <strong className="dash-kpi-value">{eligibleApplications.length}</strong>
                <span className="dash-kpi-sub">Đã ACCEPTED chưa vào nhóm</span>
              </div>
            </div>

            {activeSection === 'overview' && (
              <section className="section-card">
                <div className="section-card-header">
                  <h2>{project.code} — {project.title}</h2>
                  <p className="field-helper" style={{ margin: '4px 0 0' }}>
                    Quy mô Team: {project.minTeamSize}–{project.maxTeamSize} thành viên
                  </p>
                </div>
                {!team ? (
                  <div>
                    <h3>Thành lập Team</h3>
                    {eligibleApplications.length === 0 ? (
                      <p className="compact-empty">Chưa có đủ đơn ACCEPTED chưa thuộc Team khác.</p>
                    ) : (
                      <fieldset>
                        <legend>Chọn thành viên có đơn ACCEPTED</legend>
                        {eligibleApplications.map((candidate) => (
                          <label className="ops-option" key={candidate.applicationId}>
                            <input
                              type="checkbox"
                              checked={selected.includes(candidate.applicationId)}
                              onChange={() =>
                                toggleApplication(project.id, candidate.applicationId)
                          }
                        />
                        {candidate.fullName}
                      </label>
                    ))}
                  </fieldset>
                )}
                <button
                  disabled={
                    busyKey === `team-${project.id}` ||
                    selected.length < project.minTeamSize ||
                    selected.length > project.maxTeamSize
                  }
                  onClick={() =>
                    void runAction(
                      `team-${project.id}`,
                      () =>
                        apiRequest(`/mentor/projects/${project.id}/team`, accessToken!, {
                          method: 'POST',
                          body: JSON.stringify({ applicationIds: selected }),
                        }),
                      'Đã thành lập Team.',
                    )
                  }
                >
                  Tạo Team
                </button>
              </div>
            ) : (
              <div>
                <div className="team-hero-top" style={{ marginBottom: 14 }}>
                  <div>
                    <span className="team-code-pill">{project.code}</span>
                    <h3 style={{ margin: '4px 0 0', fontSize: 16 }}>
                      Đội hình thành viên ({team.members.length}/{project.maxTeamSize})
                    </h3>
                  </div>
                  <span className={`badge ${team.status === 'ACTIVE' ? 'badge-success' : 'badge-warn'}`}>
                    {team.status === 'ACTIVE' ? 'Nhóm đang hoạt động' : 'Đang hình thành'}
                  </span>
                </div>
                <div className="team-members-row" style={{ marginBottom: 18 }}>
                  {team.members.map((member) => {
                    const initials = member.fullName
                      .trim()
                      .split(/\s+/)
                      .slice(-2)
                      .map((p) => p[0]?.toUpperCase() ?? '')
                      .join('');
                    const isLeaderRole = member.role === 'LEADER';
                    return (
                      <div className={`member-pill ${isLeaderRole ? 'is-leader' : ''}`} key={member.userId}>
                        <span className="member-avatar">
                          {initials || 'SV'}
                        </span>
                        <div className="member-meta">
                          <strong>{member.fullName}</strong>
                          <span>{isLeaderRole ? 'Trưởng nhóm' : 'Thành viên'}</span>
                        </div>
                        {team.status === 'FORMING' &&
                          team.members.length - 1 >= project.minTeamSize && (
                            <button
                              type="button"
                              className="button button-outline button-sm"
                              style={{ marginLeft: 8 }}
                              disabled={busyKey === `remove-${member.userId}`}
                              onClick={() =>
                                void runAction(
                                  `remove-${member.userId}`,
                                  () =>
                                    apiRequest(
                                      `/mentor/teams/${team.id}/members/${member.userId}`,
                                      accessToken!,
                                      { method: 'DELETE' },
                                    ),
                                  'Đã cập nhật thành viên Team.',
                                )
                              }
                            >
                              Xóa
                            </button>
                          )}
                      </div>
                    );
                  })}
                </div>
                {eligibleApplications.length > 0 && team.status === 'FORMING' && (
                  <div className="ops-inline">
                    <select
                      aria-label={`Thêm thành viên cho ${project.title}`}
                      value={newMemberApplications[project.id] ?? ''}
                      onChange={(event) =>
                        setNewMemberApplications((current) => ({
                          ...current,
                          [project.id]: event.target.value,
                        }))
                      }
                    >
                      <option value="">Chọn ứng viên ACCEPTED</option>
                      {eligibleApplications.map((candidate) => (
                        <option key={candidate.applicationId} value={candidate.applicationId}>
                          {candidate.fullName}
                        </option>
                      ))}
                    </select>
                    <button
                      disabled={
                        !newMemberApplications[project.id] ||
                        team.members.length >= project.maxTeamSize
                      }
                      onClick={() =>
                        void runAction(
                          `add-${project.id}`,
                          () =>
                            apiRequest(`/mentor/teams/${team.id}/members`, accessToken!, {
                              method: 'POST',
                              body: JSON.stringify({
                                applicationId: newMemberApplications[project.id],
                              }),
                            }),
                          'Đã thêm thành viên vào Team.',
                        )
                      }
                    >
                      Thêm thành viên
                    </button>
                  </div>
                )}
                {team.members.length > 0 && (
                  <div className="form-field" style={{ maxWidth: 460, paddingTop: 14, borderTop: '1px solid #f0ece3' }}>
                    <label htmlFor={`assign-leader-${project.id}`}>Bổ nhiệm / Thay đổi Trưởng nhóm</label>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                      <select
                        id={`assign-leader-${project.id}`}
                        aria-label={`Chọn Leader cho ${project.title}`}
                        style={{ flex: '1 1 240px' }}
                        value={pendingLeaders[project.id] ?? ''}
                        onChange={(event) =>
                          setPendingLeaders((current) => ({
                            ...current,
                            [project.id]: event.target.value,
                          }))
                        }
                      >
                        <option value="">Chọn thành viên làm Trưởng nhóm...</option>
                        {team.members.map((member) => (
                          <option key={member.userId} value={member.userId}>
                            {member.fullName} {member.role === 'LEADER' ? '(Đang là Trưởng nhóm)' : ''}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        className="button button-primary button-sm"
                        style={{ whiteSpace: 'nowrap' }}
                        disabled={!pendingLeaders[project.id] || busyKey === `leader-${project.id}`}
                        onClick={() => {
                          const userId = pendingLeaders[project.id];
                          if (!userId) return;
                          const chosen = team.members.find((m) => m.userId === userId);
                          const confirmed = window.confirm(
                            `Xác nhận bổ nhiệm "${chosen?.fullName ?? 'sinh viên này'}" làm Trưởng nhóm cho dự án ${project.code}?`,
                          );
                          if (!confirmed) return;
                          void runAction(
                            `leader-${project.id}`,
                            () =>
                              apiRequest(`/mentor/teams/${team.id}/leader`, accessToken!, {
                                method: 'POST',
                                body: JSON.stringify({ userId }),
                              }),
                            `Đã bổ nhiệm ${chosen?.fullName ?? 'Trưởng nhóm'} thành công.`,
                          ).then(() => {
                            setPendingLeaders((current) => ({ ...current, [project.id]: '' }));
                          });
                        }}
                      >
                        {busyKey === `leader-${project.id}` ? 'Đang lưu...' : 'Xác nhận bổ nhiệm'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
              </section>
            )}

            {activeSection === 'deliverables' && (
              team?.status === 'ACTIVE' && accessToken ? (
                <MilestoneDeliverablesPanel
                  projectId={project.id}
                  token={accessToken}
                  canSubmit={true}
                />
              ) : (
                <p className="compact-empty">Cần thành lập nhóm hoạt động (ACTIVE) trước khi bàn giao cột mốc cho Doanh nghiệp.</p>
              )
            )}

            {activeSection === 'tasks' && (
              <section className="section-card">
                <div className="lab-admin-card-header" style={{ marginBottom: 14 }}>
                  <h2>Lập kế hoạch &amp; Giao công việc</h2>
                  <div className="btn-group" style={{ marginTop: 0 }}>
                    {taskTemplate && (
                      <button
                        type="button"
                        className="button button-outline button-sm"
                        onClick={async () => {
                          if (!accessToken) return;
                          const res = await fetch(
                            `${API_BASE}/templates/${encodeURIComponent(taskTemplate.id)}/download`,
                            { headers: { Authorization: `Bearer ${accessToken}` } },
                          );
                          if (!res.ok) return;
                          const blob = await res.blob();
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = taskTemplate.documentName.endsWith('.csv')
                            ? taskTemplate.documentName
                            : `${taskTemplate.id.toLowerCase()}.csv`;
                          a.click();
                          URL.revokeObjectURL(url);
                        }}
                      >
                        Tải biểu mẫu Excel/CSV
                      </button>
                    )}
                    {team?.status === 'ACTIVE' && taskTemplate && (
                      <label
                        className="button button-secondary button-sm"
                        style={{ cursor: 'pointer', margin: 0 }}
                      >
                        Nhập phân rã từ CSV
                        <input
                          type="file"
                          accept=".csv,text/csv"
                          style={{ display: 'none' }}
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            setImportFileName(file.name);
                            const reader = new FileReader();
                            reader.onload = () => {
                              const parsed = parseTaskTemplateCsv(String(reader.result ?? ''));
                              if (parsed.length === 0) {
                                setError('File CSV không có dòng công việc hợp lệ (cần có cột title).');
                                setImportPreview([]);
                              } else {
                                setError('');
                                setImportPreview(parsed);
                              }
                            };
                            reader.readAsText(file, 'UTF-8');
                            e.target.value = '';
                          }}
                        />
                      </label>
                    )}
                    {team && tasks.length > 0 && (
                      <button
                        type="button"
                        className="button button-outline button-sm"
                        onClick={async () => {
                          if (!accessToken) return;
                          const res = await fetch(
                            `${API_BASE}/mentor/projects/${encodeURIComponent(project.id)}/tasks/export-csv`,
                            { headers: { Authorization: `Bearer ${accessToken}` } },
                          );
                          if (!res.ok) return;
                          const blob = await res.blob();
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = `labodc-tasks-${project.code}.csv`;
                          a.click();
                          URL.revokeObjectURL(url);
                        }}
                      >
                        Xuất bảng theo dõi CSV
                      </button>
                    )}
                  </div>
                </div>

                {importPreview.length > 0 && taskTemplate && (
                  <div
                    style={{
                      marginBottom: 18,
                      padding: 16,
                      borderRadius: 12,
                      background: '#fbfaf6',
                      border: '1px solid var(--line)',
                    }}
                  >
                    <div className="lab-admin-card-header" style={{ marginBottom: 10 }}>
                      <h3 style={{ margin: 0, fontSize: 15 }}>
                        Xem trước phân rã từ {importFileName} ({importPreview.length} công việc)
                      </h3>
                      <div className="btn-group" style={{ marginTop: 0 }}>
                        <button
                          type="button"
                          className="button button-primary button-sm"
                          disabled={busyKey === `import-${project.id}`}
                          onClick={() =>
                            void runAction(
                              `import-${project.id}`,
                              async () => {
                                await apiRequest(
                                  `/mentor/projects/${project.id}/tasks/import-template`,
                                  accessToken!,
                                  {
                                    method: 'POST',
                                    body: JSON.stringify({
                                      templateId: taskTemplate.id,
                                      templateVersion: taskTemplate.version,
                                      items: importPreview,
                                    }),
                                  },
                                );
                                setImportPreview([]);
                                setImportFileName('');
                              },
                              `Đã phân rã & tạo thành công ${importPreview.length} công việc từ biểu mẫu chuẩn LabOdc.`,
                            )
                          }
                        >
                          Xác nhận tạo {importPreview.length} công việc
                        </button>
                        <button
                          type="button"
                          className="button button-outline button-sm"
                          onClick={() => {
                            setImportPreview([]);
                            setImportFileName('');
                          }}
                        >
                          Hủy
                        </button>
                      </div>
                    </div>
                    <div className="table-wrap">
                      <table>
                        <thead>
                          <tr>
                            <th>#</th>
                            <th>Tiêu đề công việc</th>
                            <th>Mô tả &amp; Đầu ra</th>
                            <th>Hạn chót</th>
                          </tr>
                        </thead>
                        <tbody>
                          {importPreview.map((row, idx) => (
                            <tr key={`${row.title}-${idx}`}>
                              <td className="tnum">{idx + 1}</td>
                              <td><strong>{row.title}</strong></td>
                              <td>{row.description || row.deliverable || '—'}</td>
                              <td className="tnum">
                                {row.dueAt ? new Date(row.dueAt).toLocaleDateString('vi-VN') : '—'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
                {team?.status === 'ACTIVE' && taskTemplate ? (
              <form
                className="form-grid"
                style={{ border: 0, boxShadow: 'none', padding: 0, background: 'transparent' }}
                onSubmit={(event) => {
                  event.preventDefault();
                  const draft = taskDrafts[project.id] ?? {
                    title: '',
                    description: '',
                    dueAt: '',
                    assignee: '',
                  };
                  void runAction(
                    `task-${project.id}`,
                    async () => {
                      const created = await apiRequest<Task>(
                        `/mentor/projects/${project.id}/tasks`,
                        accessToken!,
                        {
                          method: 'POST',
                          body: JSON.stringify({
                            title: draft.title,
                            description: draft.description,
                            dueAt: draft.dueAt
                              ? new Date(draft.dueAt).toISOString()
                              : null,
                            templateId: taskTemplate.id,
                            templateVersion: taskTemplate.version,
                          }),
                        },
                      );
                      if (draft.assignee) {
                        await apiRequest(
                          `/mentor/tasks/${created.id}/assignment`,
                          accessToken!,
                          {
                            method: 'POST',
                            body: JSON.stringify(
                              draft.assignee === 'TEAM'
                                ? { assignmentType: 'TEAM' }
                                : {
                                    assignmentType: 'INDIVIDUAL',
                                    userId: draft.assignee.replace(/^USER:/, ''),
                                  },
                            ),
                          },
                        );
                      }
                      setTaskDrafts((prev) => ({
                        ...prev,
                        [project.id]: {
                          title: '',
                          description: '',
                          dueAt: '',
                          assignee: '',
                        },
                      }));
                    },
                    draft.assignee
                      ? 'Đã tạo và giao công việc thành công.'
                      : 'Đã tạo công việc ở trạng thái chờ phân công.',
                  );
                }}
              >
                <label className="form-field form-field-full">
                  Tên công việc
                  <input
                    required
                    placeholder="Ví dụ: Xây dựng API xác thực & quản lý hồ sơ"
                    value={taskDrafts[project.id]?.title ?? ''}
                    onChange={(event) => updateTaskDraft(project.id, 'title', event.target.value)}
                  />
                </label>
                <label className="form-field">
                  Hạn chót (Deadline)
                  <input
                    type="datetime-local"
                    value={taskDrafts[project.id]?.dueAt ?? ''}
                    onChange={(event) => updateTaskDraft(project.id, 'dueAt', event.target.value)}
                  />
                </label>
                <label className="form-field">
                  Giao ngay cho (tùy chọn)
                  <select
                    value={taskDrafts[project.id]?.assignee ?? ''}
                    onChange={(event) => updateTaskDraft(project.id, 'assignee', event.target.value)}
                  >
                    <option value="">Để trống (Trưởng nhóm tự phân công sau)</option>
                    <option value="TEAM">Giao cho Cả Team</option>
                    {team.members.map((member) => (
                      <option key={member.userId} value={`USER:${member.userId}`}>
                        {member.fullName} {member.role === 'LEADER' ? '(Leader)' : ''}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="form-field form-field-full">
                  Mô tả yêu cầu &amp; tiêu chí hoàn thành
                  <textarea
                    rows={3}
                    placeholder="Mô tả rõ đầu ra mong đợi, tiêu chí kiểm thử..."
                    value={taskDrafts[project.id]?.description ?? ''}
                    onChange={(event) =>
                      updateTaskDraft(project.id, 'description', event.target.value)
                    }
                  />
                </label>
                <div className="form-field-full action-bar" style={{ marginTop: 0 }}>
                  <button type="submit" className="button button-primary" disabled={busyKey === `task-${project.id}`}>
                    {taskDrafts[project.id]?.assignee ? 'Tạo & Giao công việc' : 'Tạo công việc'}
                  </button>
                </div>
              </form>
            ) : (
              <p className="compact-empty">Cần thành lập Team hoạt động trước khi tạo công việc.</p>
            )}
            <div style={{ marginTop: 20 }}>
              <h3>Danh sách công việc ({tasks.length})</h3>
              {tasks.length === 0 && <p className="compact-empty">Chưa có công việc nào trong dự án này.</p>}
              {tasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  members={team?.members ?? []}
                  templates={templates}
                  token={accessToken!}
                  onAction={runAction}
                />
              ))}
            </div>
          </section>
        )}
          </>
        );
      })()}
      <style>{`
        .ops-page{max-width:1000px;margin:32px auto;padding:0 20px;color:#1f2937}
        .ops-header,.ops-inline{display:flex;align-items:center;justify-content:space-between;gap:12px}
        .ops-card{border:1px solid #d1d5db;border-radius:10px;padding:20px;margin:20px 0;background:#fff}
        .ops-option{display:block;margin:8px 0}
        .ops-form{display:grid;gap:12px;max-width:600px;margin:16px 0}
        .ops-form label{display:grid;gap:5px}
        .ops-form input,.ops-form textarea,.ops-inline select{padding:8px}
        .ops-form textarea{min-height:64px}
        .ops-warning{padding:10px;background:#fff7ed;border-left:4px solid #f59e0b}
        .ops-alert{color:#991b1b;background:#fee2e2;padding:10px}
        .ops-notice{color:#166534;background:#dcfce7;padding:10px}
        .ops-page button{margin:4px;padding:7px 10px;cursor:pointer}
      `}</style>
    </main>
  );
};

interface TaskCardProps {
  task: Task;
  members: TeamMember[];
  templates: TemplateMetadata[];
  token: string;
  onAction: (
    key: string,
    action: () => Promise<unknown>,
    successMessage: string,
  ) => Promise<void>;
}

const TaskCard: React.FC<TaskCardProps> = ({
  task,
  members,
  templates,
  token,
  onAction,
}) => {
  const [milestoneTitle, setMilestoneTitle] = useState('');
  const [selectedAssignee, setSelectedAssignee] = useState('');
  const [milestoneAssignees, setMilestoneAssignees] = useState<Record<string, string>>({});
  const [reviewNote, setReviewNote] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const milestoneTemplate = templates.find((template) => template.kind === 'MILESTONE');
  const taskAssignee = members.find((member) => member.userId === task.assignedUserId);

  const st = formatTaskStatus(task.status);
  const deadline = formatDeadline(task.dueAt, task.status);

  return (
    <article className="compact-row-card" style={{ margin: '10px 0' }}>
      <div
        className="compact-row-header"
        role="button"
        tabIndex={0}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setIsOpen((prev) => !prev);
          }
        }}
      >
        <div className="compact-row-main">
          <h4 className="compact-row-title">{task.title}</h4>
          <p className="compact-row-meta">
            Người thực hiện:{' '}
            <strong>
              {task.assignmentType === 'TEAM'
                ? 'Cả Team'
                : taskAssignee?.fullName ?? 'Chưa giao'}
            </strong>
            {' · '}Hạn chót:{' '}
            <span style={deadline.overdue ? { color: 'var(--danger)', fontWeight: 700 } : undefined}>
              {deadline.text}
              {deadline.overdue ? ' (Quá hạn)' : ''}
            </span>
          </p>
        </div>
        <div className="compact-row-actions">
          <span className={`status-badge ${st.badgeClass}`}>{st.label}</span>
          <span className={`row-chevron ${isOpen ? 'open' : ''}`} aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </span>
        </div>
      </div>

      {isOpen && (
        <div className="compact-row-detail">
          <p>{task.description}</p>
      {task.status === 'PLANNED' && (
        <form
          className="ops-inline"
          onSubmit={(event) => {
            event.preventDefault();
            void onAction(
              `assign-${task.id}`,
              () =>
                apiRequest(`/mentor/tasks/${task.id}/assignment`, token, {
                  method: 'POST',
                  body: JSON.stringify(
                    selectedAssignee === 'TEAM'
                      ? { assignmentType: 'TEAM' }
                      : {
                          assignmentType: 'INDIVIDUAL',
                          userId: selectedAssignee.replace(/^USER:/, ''),
                        },
                  ),
                }),
              'Đã giao công việc thành công.',
            );
          }}
        >
          <select
            required
            aria-label={`Giao công việc ${task.title}`}
            value={selectedAssignee}
            onChange={(event) => setSelectedAssignee(event.target.value)}
          >
            <option value="">Chọn thành viên thực hiện</option>
            <option value="TEAM">Cả Team</option>
            {members.map((member) => (
              <option key={member.userId} value={`USER:${member.userId}`}>{member.fullName}</option>
            ))}
          </select>
          <button className="button button-primary" disabled={!selectedAssignee}>Giao việc</button>
        </form>
      )}
      {task.submissions.map((submission) => {
        const parsed = parseSubmissionContent(submission.content);
        return (
          <section className="ops-submission" key={submission.id}>
            <h5>Bản nộp v{submission.version} · {new Date(submission.submittedAt).toLocaleString('vi-VN')}</h5>
            {parsed.deliverableUrl && (
              <p style={{ margin: '6px 0' }}>
                <strong>Link sản phẩm / PR:</strong>{' '}
                <a href={parsed.deliverableUrl} target="_blank" rel="noreferrer">
                  {parsed.deliverableUrl}
                </a>
              </p>
            )}
            {parsed.description && (
              <p style={{ whiteSpace: 'pre-wrap', margin: '6px 0 0', lineHeight: 1.55 }}>
                {parsed.description}
              </p>
            )}
          </section>
        );
      })}
      <FileAttachmentsPanel category="TASK_DOCUMENT" taskId={task.id} />
      {(task.status === 'SUBMITTED_FOR_REVIEW' ||
        task.milestones.some((m) => m.status === 'SUBMITTED_FOR_REVIEW')) && (
        <div className="ops-inline">
          <input
            aria-label={`Ghi chú phản hồi ${task.title}`}
            value={reviewNote}
            onChange={(event) => setReviewNote(event.target.value)}
            placeholder="Ghi chú bắt buộc nếu yêu cầu sửa"
          />
          {task.status === 'SUBMITTED_FOR_REVIEW' && (
            <>
              <button
                type="button"
                className="button button-success button-sm"
                onClick={() =>
                  void onAction(
                    `review-${task.id}`,
                    () =>
                      apiRequest(`/mentor/tasks/${task.id}/review`, token, {
                        method: 'POST',
                        body: JSON.stringify({ decision: 'APPROVE' }),
                      }),
                    'Đã duyệt đầu ra; task hoàn tất.',
                  )
                }
              >
                Duyệt hoàn thành
              </button>
              <button
                type="button"
                className="button button-outline button-sm"
                disabled={!reviewNote.trim()}
                onClick={() =>
                  void onAction(
                    `review-${task.id}`,
                    () =>
                      apiRequest(`/mentor/tasks/${task.id}/review`, token, {
                        method: 'POST',
                        body: JSON.stringify({
                          decision: 'REQUEST_CHANGES',
                          note: reviewNote,
                        }),
                      }),
                    'Đã yêu cầu chỉnh sửa.',
                  )
                }
              >
                Yêu cầu chỉnh sửa
              </button>
            </>
          )}
        </div>
      )}
      <TaskProgressTimeline
        status={task.status}
        stateHistory={task.stateHistory}
      />
      <ul>
        {task.milestones.map((milestone) => (
          <li key={milestone.id} className="ops-milestone">
            {milestone.title} · {milestone.status} · {milestone.templateId} v{milestone.templateVersion}
            {' · Người thực hiện: '}
            {milestone.assignmentType === 'TEAM'
              ? 'Cả Team'
              : members.find((member) => member.userId === milestone.assignedUserId)?.fullName ??
                'Chưa giao'}
            {milestone.status === 'PLANNED' && (
              <form
                className="ops-inline"
                onSubmit={(event) => {
                  event.preventDefault();
                  void onAction(
                    `assign-milestone-${milestone.id}`,
                    () =>
                      apiRequest(
                        `/mentor/tasks/${task.id}/milestones/${milestone.id}/assignment`,
                        token,
                        {
                          method: 'POST',
                          body: JSON.stringify(
                            milestoneAssignees[milestone.id] === 'TEAM'
                              ? { assignmentType: 'TEAM' }
                              : {
                                  assignmentType: 'INDIVIDUAL',
                                  userId: milestoneAssignees[milestone.id]?.replace(
                                    /^USER:/,
                                    '',
                                  ),
                                },
                          ),
                        },
                      ),
                    'Đã giao cột mốc.',
                  );
                }}
              >
                <select
                  required
                  aria-label={`Giao cột mốc ${milestone.title}`}
                  value={milestoneAssignees[milestone.id] ?? ''}
                  onChange={(event) =>
                    setMilestoneAssignees((current) => ({
                      ...current,
                      [milestone.id]: event.target.value,
                    }))
                  }
                >
                  <option value="">Chọn thành viên thực hiện</option>
                  <option value="TEAM">Cả Team</option>
                  {members.map((member) => (
                    <option key={member.userId} value={`USER:${member.userId}`}>{member.fullName}</option>
                  ))}
                </select>
                <button>Giao milestone</button>
              </form>
            )}
            {milestone.submissions.map((submission) => (
              <div className="ops-submission" key={submission.id}>
                <strong>Bản nộp v{submission.version}</strong>
                <p>{submission.content}</p>
              </div>
            ))}
            {milestone.status === 'SUBMITTED_FOR_REVIEW' && (
              <div className="ops-inline">
                <button
                  onClick={() =>
                    void onAction(
                      `review-milestone-${milestone.id}`,
                      () =>
                        apiRequest(
                          `/mentor/tasks/${task.id}/milestones/${milestone.id}/review`,
                          token,
                          {
                            method: 'POST',
                            body: JSON.stringify({ decision: 'APPROVE' }),
                          },
                        ),
                      'Đã duyệt cột mốc.',
                    )
                  }
                >
                  Duyệt milestone
                </button>
                <button
                  disabled={!reviewNote.trim()}
                  onClick={() =>
                    void onAction(
                      `review-milestone-${milestone.id}`,
                      () =>
                        apiRequest(
                          `/mentor/tasks/${task.id}/milestones/${milestone.id}/review`,
                          token,
                          {
                            method: 'POST',
                            body: JSON.stringify({
                              decision: 'REQUEST_CHANGES',
                              note: reviewNote,
                            }),
                          },
                        ),
                      'Đã yêu cầu chỉnh sửa milestone.',
                    )
                  }
                >
                  Yêu cầu sửa
                </button>
              </div>
            )}
            <details>
              <summary>Lịch sử trạng thái milestone</summary>
              <ul>
                {milestone.stateHistory.map((event) => (
                  <li key={event.id}>
                    {event.fromStatus} → {event.toStatus} · {event.action}
                    {event.note ? ` · ${event.note}` : ''}
                  </li>
                ))}
              </ul>
            </details>
          </li>
        ))}
      </ul>
      {milestoneTemplate && (
        <form
          className="ops-inline"
          onSubmit={(event) => {
            event.preventDefault();
            void onAction(
              `milestone-${task.id}`,
              () =>
                apiRequest(`/mentor/tasks/${task.id}/milestones`, token, {
                  method: 'POST',
                  body: JSON.stringify({
                    title: milestoneTitle,
                    templateId: milestoneTemplate.id,
                    templateVersion: milestoneTemplate.version,
                  }),
                }),
              'Đã thêm cột mốc PLANNED.',
            );
            setMilestoneTitle('');
          }}
        >
          <input
            required
            aria-label={`Tên cột mốc cho ${task.title}`}
            value={milestoneTitle}
            onChange={(event) => setMilestoneTitle(event.target.value)}
            placeholder="Tên cột mốc"
          />
          <button className="button button-outline button-sm">Thêm cột mốc</button>
        </form>
      )}
        </div>
      )}
      <style>{`.ops-milestone{margin:12px 0}.ops-submission{background:#f9fafb;padding:10px;margin:8px 0;white-space:pre-wrap}.ops-submission pre{white-space:pre-wrap;overflow-wrap:anywhere}`}</style>
    </article>
  );
};
