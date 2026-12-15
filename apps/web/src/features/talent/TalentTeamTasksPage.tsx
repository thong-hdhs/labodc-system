import React, { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../core/auth/AuthContext';
import { API_BASE } from '../../core/config/api';
import { FileAttachmentsPanel } from '../files/FileAttachmentsPanel';
import { MilestoneDeliverablesPanel } from '../finance/MilestoneDeliverablesPanel';
import { TaskProgressTimeline } from '../tasks/TaskProgressTimeline';
import {
  composeSubmissionContent,
  formatDeadline,
  formatTaskStatus,
  getLatestChangeRequestNote,
  parseSubmissionContent,
} from '../tasks/taskUiHelpers';

interface TeamView {
  id: string;
  status: string;
  project: { id: string; code: string; title: string };
  members: Array<{ userId: string; fullName: string; role: 'MEMBER' | 'LEADER' }>;
}

interface TaskView {
  id: string;
  title: string;
  description: string;
  status: string;
  dueAt: string | null;
  assignmentType: 'INDIVIDUAL' | 'TEAM' | null;
  assignedUserId: string | null;
  templateId: string;
  templateVersion: string;
  submissions: Array<{
    id: string;
    version: number;
    content: string;
    templateVersion: string;
    submittedAt: string;
  }>;
  stateHistory: Array<{
    id: string;
    fromStatus: string;
    toStatus: string;
    action: string;
    note: string | null;
  }>;
  milestones: Array<{
    id: string;
    title: string;
    status: string;
    dueAt: string | null;
    assignmentType: 'INDIVIDUAL' | 'TEAM' | null;
    assignedUserId: string | null;
    templateVersion: string;
    submissions: TaskView['submissions'];
    stateHistory: TaskView['stateHistory'];
  }>;
}

async function requestJson<T>(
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
    throw new Error(`${response.status}: ${message}`);
  }
  return body as T;
}

export const TalentTeamTasksPage: React.FC = () => {
  const { accessToken, user } = useAuth();
  const [team, setTeam] = useState<TeamView | null>(null);
  const [tasks, setTasks] = useState<TaskView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState('');
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);
  const [taskScope, setTaskScope] = useState<'MINE' | 'ALL'>('MINE');

  const load = useCallback(async () => {
    if (!accessToken) {
      setError('Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.');
      setLoading(false);
      return;
    }
    try {
      const [myTeam, myTasks] = await Promise.all([
        requestJson<TeamView>('/talent/me/team', accessToken),
        requestJson<TaskView[]>('/talent/me/tasks', accessToken),
      ]);
      setTeam(myTeam);
      setTasks(myTasks);
      setError('');
    } catch (loadError) {
      const message = loadError instanceof Error ? loadError.message : '';
      if (!message.includes('404') && !message.toLowerCase().includes('chưa thuộc team')) {
        setError('Không thể tải dữ liệu Team và công việc lúc này. Vui lòng kiểm tra kết nối dịch vụ hoặc thử lại.');
      }
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    void load();
  }, [load]);

  const runAction = async (
    key: string,
    action: () => Promise<unknown>,
    message: string,
  ) => {
    setBusy(key);
    setError('');
    setNotice('');
    try {
      await action();
      await load();
      setNotice(message);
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

  return (
    <main className="talent-workspace">
      <header>
        <h1>Team và công việc của tôi</h1>
      </header>
      {loading && <p>Đang tải dữ liệu...</p>}
      {error && <div className="alert alert-error" role="alert"><strong>{error}</strong><button type="button" className="alert-retry" onClick={() => void load()}>Thử lại</button></div>}
      {notice && <p role="status">{notice}</p>}
      {!loading && !team && !error && (
        <div className="empty-state">
          <span className="empty-state-icon" aria-hidden="true">◎</span>
          <h2>Bạn chưa tham gia nhóm dự án nào</h2>
          <p>Khám phá các dự án đang tuyển để tìm Team phù hợp và bắt đầu quá trình thực hành.</p>
          <a className="button button-primary" href="/talent/projects">Khám phá dự án</a>
        </div>
      )}
      {team && (
        <section className="team-hero-card">
          <div className="team-hero-top">
            <div>
              <span className="team-code-pill">{team.project.code}</span>
              <h2 style={{ margin: 0, fontSize: 20, lineHeight: 1.35 }}>
                {team.project.title}
              </h2>
            </div>
            <span
              className={`status-badge ${
                team.status === 'ACTIVE' ? 'badge-success' : 'badge-warn'
              }`}
            >
              {team.status === 'ACTIVE' ? 'Nhóm đang hoạt động' : 'Đang thành lập'}
            </span>
          </div>
          <div className="team-members-row">
            {team.members.map((member) => {
              const initials = member.fullName
                .split(/\s+/)
                .filter(Boolean)
                .slice(-2)
                .map((p) => p[0]?.toUpperCase())
                .join('');
              const isLeaderMember = member.role === 'LEADER';
              return (
                <div
                  key={member.userId}
                  className={`member-pill ${isLeaderMember ? 'is-leader' : ''}`}
                >
                  <span className="member-avatar" aria-hidden="true">
                    {initials || 'SV'}
                  </span>
                  <span className="member-meta">
                    <strong>{member.fullName}</strong>
                    <small>{isLeaderMember ? 'Trưởng nhóm' : 'Thành viên'}</small>
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}
      {team &&
        accessToken &&
        team.members.find((member) => member.userId === user?.id)?.role === 'LEADER' && (
          <MilestoneDeliverablesPanel
            projectId={team.project.id}
            token={accessToken}
            canSubmit={true}
          />
        )}
      {team && (() => {
        const isTeamLeader =
          team.members.find((member) => member.userId === user?.id)?.role === 'LEADER';
        // Row-level access control ở cả giao diện:
        // Thành viên chỉ thấy việc chưa giao, việc của cả team, hoặc việc giao cho mình.
        const myVisibleTasks = tasks.filter(
          (task) =>
            !task.assignmentType ||
            task.status === 'PLANNED' ||
            task.assignmentType === 'TEAM' ||
            task.assignedUserId === user?.id,
        );
        const displayedTasks =
          isTeamLeader && taskScope === 'ALL' ? tasks : myVisibleTasks;

        return (
        <section className="section-card" style={{ marginTop: 20 }}>
          <div className="lab-admin-card-header" style={{ marginBottom: 14 }}>
            <h2 style={{ margin: 0 }}>
              {isTeamLeader && taskScope === 'ALL'
                ? `Toàn bộ công việc nhóm (${displayedTasks.length})`
                : `Công việc của tôi & chưa giao (${displayedTasks.length})`}
            </h2>
            {isTeamLeader && (
              <div className="segmented-control" role="tablist" aria-label="Phạm vi công việc">
                <button
                  type="button"
                  role="tab"
                  aria-selected={taskScope === 'MINE'}
                  className={`segmented-item ${taskScope === 'MINE' ? 'active' : ''}`}
                  onClick={() => setTaskScope('MINE')}
                >
                  Của tôi &amp; Chưa giao ({myVisibleTasks.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={taskScope === 'ALL'}
                  className={`segmented-item ${taskScope === 'ALL' ? 'active' : ''}`}
                  onClick={() => setTaskScope('ALL')}
                >
                  Toàn bộ nhóm ({tasks.length})
                </button>
              </div>
            )}
          </div>
          {displayedTasks.length === 0 && (
            <p className="compact-empty">Hiện chưa có công việc nào được giao cho bạn hoặc đang chờ phân công.</p>
          )}
          <div style={{ display: 'grid', gap: 10 }}>
          {displayedTasks.map((task) => {
            const st = formatTaskStatus(task.status);
            const deadline = formatDeadline(task.dueAt, task.status);
            const changeNote =
              task.status === 'CHANGES_REQUESTED'
                ? getLatestChangeRequestNote(task.stateHistory)
                : null;
            const isAssignedToMe =
              task.assignmentType === 'TEAM' || task.assignedUserId === user?.id;
            const isOpen = expandedTaskId === task.id;

            return (
            <article key={task.id} className="compact-row-card">
              <div
                className="compact-row-header"
                role="button"
                tabIndex={0}
                aria-expanded={isOpen}
                onClick={() => setExpandedTaskId(isOpen ? null : task.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setExpandedTaskId(isOpen ? null : task.id);
                  }
                }}
              >
                <div className="compact-row-main">
                  <h3 className="compact-row-title">{task.title}</h3>
                  <p className="compact-row-meta">
                    Người thực hiện:{' '}
                    <strong>
                      {task.assignmentType === 'TEAM'
                        ? 'Cả Team'
                        : team.members.find((member) => member.userId === task.assignedUserId)?.fullName ??
                          'Chưa giao'}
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

                  {changeNote && (
                    <div className="alert alert-error" role="alert" style={{ margin: '10px 0' }}>
                      <strong>Mentor yêu cầu chỉnh sửa:</strong> {changeNote}
                    </div>
                  )}

              {team.members.find((member) => member.userId === user?.id)?.role ===
                'LEADER' &&
                task.status === 'PLANNED' && (
                  <LeaderAssignment
                    members={team.members}
                    busy={busy === `assign-${task.id}`}
                    onAssign={(assignment) =>
                      runAction(
                        `assign-${task.id}`,
                        () =>
                          requestJson(
                            `/talent/me/team/tasks/${task.id}/assignment`,
                            accessToken!,
                            {
                              method: 'POST',
                              body: JSON.stringify(assignment),
                            },
                          ),
                        'Leader đã phân công công việc.',
                      )
                    }
                  />
                )}
              {isAssignedToMe &&
                (task.status === 'ASSIGNED' || task.status === 'CHANGES_REQUESTED') && (
                  <div className="action-bar" style={{ marginTop: 10 }}>
                    <button
                      className="button button-primary"
                      disabled={busy === `start-${task.id}`}
                      onClick={() =>
                        void runAction(
                          `start-${task.id}`,
                          () =>
                            requestJson(`/talent/tasks/${task.id}/start`, accessToken!, {
                              method: 'POST',
                            }),
                          'Đã bắt đầu công việc.',
                        )
                      }
                    >
                      {task.status === 'CHANGES_REQUESTED' ? 'Bắt đầu chỉnh sửa lại' : 'Bắt đầu thực hiện'}
                    </button>
                  </div>
                )}
              {isAssignedToMe && task.status === 'IN_PROGRESS' && (
                <SubmissionForm
                  key={`${task.id}-${task.submissions.length}-${task.status}`}
                  busy={busy === `submit-${task.id}`}
                  templateVersion={task.templateVersion}
                  onSubmit={(content, templateVersion) =>
                    runAction(
                      `submit-${task.id}`,
                      () =>
                        requestJson(`/talent/tasks/${task.id}/submissions`, accessToken!, {
                          method: 'POST',
                          body: JSON.stringify({ content, templateVersion }),
                        }),
                      'Đã nộp kết quả, đang chờ Mentor xem xét.',
                    )
                  }
                />
              )}

              <FileAttachmentsPanel
                category="TASK_DOCUMENT"
                taskId={task.id}
                canUpload={isAssignedToMe && task.status !== 'COMPLETED'}
              />

              {task.submissions.map((submission) => {
                const parsed = parseSubmissionContent(submission.content);
                return (
                  <section key={submission.id} className="submission">
                    <h4>Bản nộp v{submission.version}</h4>
                    <small>
                      Nộp lúc {new Date(submission.submittedAt).toLocaleString('vi-VN')}
                    </small>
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
              <TaskProgressTimeline
                status={task.status}
                stateHistory={task.stateHistory}
              />
              <ul>
                {task.milestones.map((milestone) => (
                  <li key={milestone.id} className="milestone">
                    <strong>{milestone.title} · {milestone.status}</strong>
                    <p>
                      Người thực hiện:{' '}
                      {milestone.assignmentType === 'TEAM'
                        ? 'Cả Team'
                        : team.members.find((member) => member.userId === milestone.assignedUserId)?.fullName ??
                          'Chưa giao'}
                    </p>
                    {team.members.find((member) => member.userId === user?.id)?.role ===
                      'LEADER' &&
                      milestone.status === 'PLANNED' && (
                        <LeaderAssignment
                          members={team.members}
                          busy={busy === `assign-milestone-${milestone.id}`}
                          onAssign={(assignment) =>
                            runAction(
                              `assign-milestone-${milestone.id}`,
                              () =>
                                requestJson(
                                  `/talent/me/team/tasks/${task.id}/milestones/${milestone.id}/assignment`,
                                  accessToken!,
                                  {
                                    method: 'POST',
                                    body: JSON.stringify(assignment),
                                  },
                                ),
                              'Leader đã phân công cột mốc.',
                            )
                          }
                        />
                      )}
                    {(milestone.assignmentType === 'TEAM' ||
                      milestone.assignedUserId === user?.id) &&
                      (milestone.status === 'ASSIGNED' ||
                        milestone.status === 'CHANGES_REQUESTED') && (
                        <button
                          disabled={busy === `start-milestone-${milestone.id}`}
                          onClick={() =>
                            void runAction(
                              `start-milestone-${milestone.id}`,
                              () =>
                                requestJson(
                                  `/talent/tasks/${task.id}/milestones/${milestone.id}/start`,
                                  accessToken!,
                                  { method: 'POST' },
                                ),
                              'Đã bắt đầu cột mốc.',
                            )
                          }
                        >
                          Bắt đầu cột mốc
                        </button>
                      )}
                    {(milestone.assignmentType === 'TEAM' ||
                      milestone.assignedUserId === user?.id) &&
                      milestone.status === 'IN_PROGRESS' && (
                        <SubmissionForm
                          key={`${milestone.id}-${milestone.submissions.length}-${milestone.status}`}
                          busy={busy === `submit-milestone-${milestone.id}`}
                          templateVersion={milestone.templateVersion}
                          onSubmit={(content, templateVersion) =>
                            runAction(
                              `submit-milestone-${milestone.id}`,
                              () =>
                                requestJson(
                                  `/talent/tasks/${task.id}/milestones/${milestone.id}/submissions`,
                                  accessToken!,
                                  {
                                    method: 'POST',
                                    body: JSON.stringify({ content, templateVersion }),
                                  },
                                ),
                              'Đã nộp đầu ra cột mốc, đang chờ Mentor xem xét.',
                            )
                          }
                        />
                      )}
                    {milestone.submissions.map((submission) => (
                      <section key={submission.id} className="submission">
                        <strong>Bản nộp v{submission.version}</strong>
                        <pre>{submission.content}</pre>
                      </section>
                    ))}
                    <details>
                      <summary>Lịch sử cột mốc</summary>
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
                </div>
              )}
            </article>
            );
          })}
          </div>
        </section>
        );
      })()}
      <style>{`
        .talent-workspace{max-width:900px;margin:32px auto;padding:0 20px}
        .talent-workspace header{display:flex;align-items:center;justify-content:space-between}
        .talent-workspace section,.talent-workspace article{border:1px solid #d1d5db;border-radius:8px;padding:16px;margin:16px 0}
        .talent-workspace .milestone{margin:12px 0;padding:12px;background:#f9fafb}
        .talent-workspace .submission{background:#eef2ff;padding:12px;margin:12px 0}
        .talent-workspace pre{white-space:pre-wrap;overflow-wrap:anywhere}
        .talent-workspace form{display:grid;gap:8px;max-width:640px;margin:12px 0}
      `}</style>
    </main>
  );
};

interface LeaderAssignmentProps {
  members: TeamView['members'];
  busy: boolean;
  onAssign: (assignment: {
    assignmentType: 'INDIVIDUAL' | 'TEAM';
    userId?: string;
  }) => Promise<void>;
}

const LeaderAssignment: React.FC<LeaderAssignmentProps> = ({
  members,
  busy,
  onAssign,
}) => {
  const [userId, setUserId] = useState('');
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (userId === 'TEAM') {
          void onAssign({ assignmentType: 'TEAM' });
        } else if (userId.startsWith('USER:')) {
          void onAssign({
            assignmentType: 'INDIVIDUAL',
            userId: userId.replace(/^USER:/, ''),
          });
        }
      }}
    >
      <label>
        Giao cho thành viên
        <select
          required
          value={userId}
          onChange={(event) => setUserId(event.target.value)}
        >
          <option value="">Chọn thành viên</option>
          <option value="TEAM">Cả Team</option>
          {members.map((member) => (
            <option key={member.userId} value={`USER:${member.userId}`}>
              {member.fullName}
            </option>
          ))}
        </select>
      </label>
      <button disabled={busy || !userId}>Phân công</button>
    </form>
  );
};

interface SubmissionFormProps {
  busy: boolean;
  templateVersion: string;
  onSubmit: (content: string, templateVersion: string) => Promise<void>;
}

const SubmissionForm: React.FC<SubmissionFormProps> = ({
  busy,
  templateVersion,
  onSubmit,
}) => {
  const [deliverableUrl, setDeliverableUrl] = useState('');
  const [content, setContent] = useState('');
  return (
    <form
      className="form-grid"
      style={{ margin: '14px 0', padding: 14, borderRadius: 12, background: '#fbfaf6', border: '1px solid var(--line)' }}
      onSubmit={(event) => {
        event.preventDefault();
        const composed = composeSubmissionContent(deliverableUrl, content);
        if (composed) void onSubmit(composed, templateVersion);
      }}
    >
      <label className="form-field form-field-full">
        Link sản phẩm / Pull Request / Bản Demo (khuyến nghị)
        <input
          type="url"
          placeholder="https://github.com/... hoặc https://demo.example.com"
          value={deliverableUrl}
          onChange={(event) => setDeliverableUrl(event.target.value)}
        />
      </label>
      <label className="form-field form-field-full">
        Mô tả kết quả hoàn thành (có thể đính kèm tài liệu PDF/DOCX/XLSX ở khung bên dưới)
        <textarea
          required
          rows={3}
          maxLength={10000}
          placeholder="Tóm tắt các phần đã hoàn thiện, kết quả kiểm thử hoặc ghi chú cho Mentor..."
          value={content}
          onChange={(event) => setContent(event.target.value)}
        />
      </label>
      <div className="form-field-full">
        <button className="button button-primary" disabled={busy || !content.trim()}>
          {busy ? 'Đang nộp...' : 'Nộp kết quả công việc'}
        </button>
      </div>
    </form>
  );
};
