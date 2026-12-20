import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../../core/auth/AuthContext';
import { API_BASE } from '../../core/config/api';
import './mentor-applications.css';

type ApplicationStatus =
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'INTERVIEW'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'WITHDRAWN';

interface ReviewEvent {
  id: string;
  action: string;
  interviewOutcome: 'PASS' | 'FAIL' | null;
  internalNote: string | null;
  createdAt: string;
}

interface MentorApplication {
  id: string;
  applicantUserId: string;
  status: ApplicationStatus;
  coverLetter?: string | null;
  project: { title: string; code: string } | null;
  candidate: {
    fullName: string;
    email: string;
    profile: {
      studentId: string;
      faculty: string | null;
      major: string | null;
      cohort: string | null;
      bio: string | null;
      skills: string[];
      certifications: string[];
      portfolioItems: Array<{ fileName: string; status: string }>;
    } | null;
  };
  reviewEvents: ReviewEvent[];
  requiresInterview: boolean;
}

type MentorInvitationStatus = 'PENDING' | 'ACCEPTED' | 'DECLINED';

interface MentorInvitation {
  id: string;
  status: MentorInvitationStatus;
  createdAt: string;
  respondedAt: string | null;
  project: { title: string; code: string };
}

export const MentorApplicationsPage: React.FC = () => {
  const { accessToken, user } = useAuth();
  const [searchParams] = useSearchParams();
  const activeSection =
    searchParams.get('section') === 'candidates' ? 'candidates' : 'invitations';
  const [applications, setApplications] = useState<MentorApplication[]>([]);
  const [invitations, setInvitations] = useState<MentorInvitation[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [page, setPage] = useState(1);
  const [expandedAppId, setExpandedAppId] = useState<string | null>(null);
  const PAGE_SIZE = 6;
  const [interviewOutcomes, setInterviewOutcomes] = useState<
    Record<string, 'PASS' | 'FAIL'>
  >({});
  const [internalNotes, setInternalNotes] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [busyApplicationId, setBusyApplicationId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadApplications = useCallback(async () => {
    if (!accessToken) {
      setLoading(false);
      setError('Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const response = await fetch(
        `${API_BASE}/mentor/me/applications`,
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );
      if (!response.ok) throw new Error(await readError(response));
      setApplications((await response.json()) as MentorApplication[]);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : 'Không thể tải danh sách ứng viên.',
      );
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  const loadInvitations = useCallback(async () => {
    if (!accessToken) return;
    try {
      const response = await fetch(
        `${API_BASE}/mentor/me/invitations`,
        { headers: { Authorization: 'Bearer ' + accessToken } },
      );
      if (!response.ok) throw new Error(await readError(response));
      setInvitations((await response.json()) as MentorInvitation[]);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : 'Không thể tải thông báo lời mời Mentor.',
      );
    }
  }, [accessToken]);

  useEffect(() => {
    void loadApplications();
    void loadInvitations();
  }, [loadApplications, loadInvitations]);

  const respondToInvitation = async (
    invitationId: string,
    response: 'accept' | 'decline',
  ) => {
    if (!accessToken) return;
    setError('');
    setNotice('');
    try {
      const result = await fetch(
        `${API_BASE}/mentor/me/invitations/${encodeURIComponent(invitationId)}/${response}`,
        {
          method: 'POST',
          headers: { Authorization: 'Bearer ' + accessToken },
        },
      );
      if (!result.ok) throw new Error(await readError(result));
      setNotice(
        response === 'accept'
          ? 'Bạn đã chấp nhận lời mời và được phân công phụ trách dự án.'
          : 'Bạn đã từ chối lời mời. Dự án hiện chưa có Mentor phụ trách.',
      );
      await Promise.all([loadApplications(), loadInvitations()]);
    } catch (responseError) {
      setError(
        responseError instanceof Error
          ? responseError.message
          : 'Không thể phản hồi lời mời Mentor.',
      );
    }
  };

  const performAction = async (
    applicationId: string,
    action: string,
    body?: Record<string, string>,
  ) => {
    if (!accessToken) return;
    setBusyApplicationId(applicationId);
    setError('');
    setNotice('');
    try {
      const response = await fetch(
        `${API_BASE}/mentor/applications/${encodeURIComponent(applicationId)}/${action}`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            ...(body ? { 'Content-Type': 'application/json' } : {}),
          },
          ...(body ? { body: JSON.stringify(body) } : {}),
        },
      );
      if (!response.ok) throw new Error(await readError(response));
      setNotice('Đã cập nhật trạng thái xét duyệt.');
      await loadApplications();
    } catch (actionError) {
      setError(
        actionError instanceof Error
          ? actionError.message
          : 'Không thể cập nhật đơn ứng tuyển.',
      );
    } finally {
      setBusyApplicationId(null);
    }
  };

  const recordInterview = (applicationId: string) => {
    const outcome = interviewOutcomes[applicationId];
    if (!outcome) {
      setError('Hãy chọn kết quả phỏng vấn PASS hoặc FAIL.');
      return;
    }
    void performAction(applicationId, 'interview-result', {
      outcome,
      internalNote: internalNotes[applicationId] ?? '',
    });
  };

  const pendingInvCount = invitations.filter((item) => item.status === 'PENDING').length;
  const acceptedAppCount = applications.filter((a) => a.status === 'ACCEPTED').length;
  const activeReviewCount = applications.filter((a) =>
    ['SUBMITTED', 'UNDER_REVIEW', 'INTERVIEW'].includes(a.status),
  ).length;

  const filteredApps =
    statusFilter === 'ALL'
      ? applications
      : applications.filter((a) => a.status === statusFilter);
  const totalAppPages = Math.max(1, Math.ceil(filteredApps.length / PAGE_SIZE));
  const pagedApps = filteredApps.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <main className="mentor-applications-page">
      <header className="mentor-applications-header" style={{ marginBottom: 16 }}>
        <div>
          <h1>
            {activeSection === 'candidates'
              ? 'Xét duyệt ứng viên dự án'
              : 'Lời mời hướng dẫn dự án'}
          </h1>
          <p className="field-helper" style={{ margin: '4px 0 0' }}>
            Mentor: <strong>{user?.fullName ?? user?.email}</strong>
          </p>
        </div>
        <div className="btn-group" style={{ marginTop: 0 }}>
          <button
            type="button"
            className="button button-secondary"
            onClick={() => {
              void loadApplications();
              void loadInvitations();
            }}
            disabled={loading}
          >
            Làm mới dữ liệu
          </button>
        </div>
      </header>

      <div className="dash-kpi-grid">
        <div className="dash-kpi-card accent-warn">
          <span className="dash-kpi-label">Lời mời chờ phản hồi</span>
          <strong className="dash-kpi-value">{pendingInvCount}</strong>
          <span className="dash-kpi-sub">Tổng lời mời: {invitations.length}</span>
        </div>
        <div className="dash-kpi-card accent-blue">
          <span className="dash-kpi-label">Tổng đơn ứng tuyển</span>
          <strong className="dash-kpi-value">{applications.length}</strong>
          <span className="dash-kpi-sub">Từ các dự án phụ trách</span>
        </div>
        <div className="dash-kpi-card accent-coral">
          <span className="dash-kpi-label">Đang chờ xử lý</span>
          <strong className="dash-kpi-value">{activeReviewCount}</strong>
          <span className="dash-kpi-sub">Mới nộp / Phỏng vấn</span>
        </div>
        <div className="dash-kpi-card accent-green">
          <span className="dash-kpi-label">Đã chấp nhận</span>
          <strong className="dash-kpi-value">{acceptedAppCount}</strong>
          <span className="dash-kpi-sub">Đủ điều kiện lập nhóm</span>
        </div>
      </div>

      {error && <div className="alert alert-error" role="alert" style={{ marginBottom: 14 }}>{error}</div>}
      {notice && <div className="alert alert-success" role="status" style={{ marginBottom: 14 }}>{notice}</div>}

      {activeSection === 'invitations' && (
        <section aria-labelledby="mentor-invitations-heading">
          <h2 id="mentor-invitations-heading">
            Danh sách lời mời phụ trách ({invitations.length})
          </h2>
          {invitations.length === 0 ? (
            <p className="compact-empty">Hộp thư lời mời hiện chưa có thông báo.</p>
          ) : (
            <ul className="mentor-application-list">
              {invitations.map((invitation) => (
                <li key={invitation.id} className="mentor-application-card report-card">
                  <div className="lab-admin-card-header">
                    <div>
                      <h3 style={{ margin: 0 }}>
                        <span className="mono-code">[{invitation.project.code}]</span> {invitation.project.title}
                      </h3>
                      <p className="field-helper" style={{ margin: '6px 0 0' }}>
                        Nhận lúc: {new Date(invitation.createdAt).toLocaleString('vi-VN')}
                      </p>
                    </div>
                    <span
                      className={`status-badge ${
                        invitation.status === 'ACCEPTED'
                          ? 'badge-success'
                          : invitation.status === 'PENDING'
                            ? 'badge-warn'
                            : 'badge-danger'
                      }`}
                    >
                      {invitation.status === 'ACCEPTED'
                        ? 'Đã chấp nhận'
                        : invitation.status === 'PENDING'
                          ? 'Chờ phản hồi'
                          : 'Đã từ chối'}
                    </span>
                  </div>
                  {invitation.status === 'PENDING' && (
                    <div className="btn-group">
                      <button
                        type="button"
                        className="button button-primary"
                        onClick={() => void respondToInvitation(invitation.id, 'accept')}
                      >
                        Chấp nhận hướng dẫn
                      </button>
                      <button
                        type="button"
                        className="button button-secondary"
                        onClick={() => void respondToInvitation(invitation.id, 'decline')}
                      >
                        Từ chối
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {activeSection === 'candidates' && (
        <section>
          <div className="lab-admin-card-header" style={{ marginBottom: 14 }}>
            <h2 style={{ margin: 0 }}>Danh sách ứng viên ({filteredApps.length})</h2>
            <select
              aria-label="Lọc theo trạng thái ứng viên"
              className="lab-admin-status-filter"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="ALL">Tất cả trạng thái</option>
              <option value="SUBMITTED">Mới nộp (SUBMITTED)</option>
              <option value="UNDER_REVIEW">Đang xét duyệt</option>
              <option value="INTERVIEW">Đang phỏng vấn</option>
              <option value="ACCEPTED">Đã chấp nhận</option>
              <option value="REJECTED">Đã từ chối</option>
            </select>
          </div>
          {loading ? (
            <p role="status">Đang tải đơn ứng tuyển...</p>
          ) : filteredApps.length === 0 ? (
            <p className="compact-empty">Chưa có đơn ứng tuyển phù hợp bộ lọc.</p>
          ) : (
            <>
              <ul className="mentor-application-list">
                {pagedApps.map((application) => {
                  const busy = busyApplicationId === application.id;
                  const canStart = application.status === 'SUBMITTED';
                  const canRecordInterview =
                    application.status === 'UNDER_REVIEW' &&
                    application.requiresInterview;
                  const canDecide =
                    application.status ===
                    (application.requiresInterview ? 'INTERVIEW' : 'UNDER_REVIEW');

                  const isOpen = expandedAppId === application.id;
                  const statusLabel =
                    application.status === 'ACCEPTED'
                      ? 'Đã chấp nhận'
                      : application.status === 'REJECTED'
                        ? 'Đã từ chối'
                        : application.status === 'INTERVIEW'
                          ? 'Phỏng vấn'
                          : application.status === 'UNDER_REVIEW'
                            ? 'Đang xét duyệt'
                            : application.status === 'WITHDRAWN'
                              ? 'Đã rút đơn'
                              : 'Mới nộp';

                  return (
                    <li key={application.id} className="compact-row-card" style={{ listStyle: 'none' }}>
                      <div
                        className="compact-row-header"
                        role="button"
                        tabIndex={0}
                        aria-expanded={isOpen}
                        onClick={() => setExpandedAppId(isOpen ? null : application.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setExpandedAppId(isOpen ? null : application.id);
                          }
                        }}
                      >
                        <div className="compact-row-main">
                          <h2 className="compact-row-title">{application.candidate.fullName}</h2>
                          <p className="compact-row-meta">
                            {application.candidate.email} ·{' '}
                            <span className="mono-code">{application.project?.code}</span> — {application.project?.title}
                          </p>
                          {application.candidate.profile && application.candidate.profile.skills.length > 0 && (
                            <div className="skill-chips">
                              {application.candidate.profile.skills.slice(0, 5).map((skill) => (
                                <span key={skill} className="skill-chip">{skill}</span>
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="compact-row-actions">
                          <span
                            className={`status-badge ${
                              application.status === 'ACCEPTED'
                                ? 'badge-success'
                                : application.status === 'REJECTED'
                                  ? 'badge-danger'
                                  : application.status === 'INTERVIEW' || application.status === 'UNDER_REVIEW'
                                    ? 'badge-warn'
                                    : 'badge-info'
                            }`}
                          >
                            {statusLabel}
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
                          <div
                            style={{
                              marginBottom: 12,
                              padding: '10px 14px',
                              borderRadius: 10,
                              background: '#fbfaf6',
                              border: '1px solid #e7e2d7',
                            }}
                          >
                            <strong style={{ display: 'block', marginBottom: 4, fontSize: 13 }}>
                              Thư giới thiệu &amp; Link GitHub / Portfolio:
                            </strong>
                            {application.coverLetter ? (
                              <p style={{ margin: 0, whiteSpace: 'pre-wrap', fontSize: 13.5, lineHeight: 1.5 }}>
                                {application.coverLetter}
                              </p>
                            ) : (
                              <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)', fontStyle: 'italic' }}>
                                Ứng viên chưa đính kèm thư giới thiệu cho đơn này.
                              </p>
                            )}
                          </div>
                          {application.candidate.profile && (
                            <div style={{ marginBottom: 12 }}>
                              <p style={{ margin: '4px 0' }}>
                                <strong>MSSV:</strong> {application.candidate.profile.studentId}
                                {application.candidate.profile.faculty && ` · ${application.candidate.profile.faculty}`}
                                {application.candidate.profile.major && ` · ${application.candidate.profile.major}`}
                                {application.candidate.profile.cohort && ` (${application.candidate.profile.cohort})`}
                              </p>
                              {application.candidate.profile.bio && (
                                <p style={{ margin: '6px 0' }}><strong>Giới thiệu:</strong> {application.candidate.profile.bio}</p>
                              )}
                              {application.candidate.profile.certifications.length > 0 && (
                                <p style={{ margin: '6px 0' }}>
                                  <strong>Chứng chỉ:</strong> {application.candidate.profile.certifications.join(', ')}
                                </p>
                              )}
                            </div>
                          )}

                          {canStart && (
                            <div className="btn-group">
                              <button
                                type="button"
                                className="button button-primary button-sm"
                                disabled={busy}
                                onClick={() => void performAction(application.id, 'start-review')}
                              >
                                Bắt đầu xét duyệt
                              </button>
                            </div>
                          )}

                          {canRecordInterview && (
                            <section className="mentor-interview-form" style={{ marginTop: 12 }}>
                              <h3 style={{ marginTop: 0 }}>Ghi nhận kết quả phỏng vấn</h3>
                              <div className="form-grid">
                                <label className="form-field">
                                  Kết quả
                                  <select
                                    value={interviewOutcomes[application.id] ?? ''}
                                    onChange={(event) => {
                                      const value = event.target.value;
                                      if (value === 'PASS' || value === 'FAIL') {
                                        setInterviewOutcomes((current) => ({
                                          ...current,
                                          [application.id]: value,
                                        }));
                                      }
                                    }}
                                  >
                                    <option value="">Chọn kết quả</option>
                                    <option value="PASS">Đạt (PASS)</option>
                                    <option value="FAIL">Không đạt (FAIL)</option>
                                  </select>
                                </label>
                                <label className="form-field form-field-full">
                                  Nhận xét phỏng vấn
                                  <textarea
                                    rows={2}
                                    maxLength={2000}
                                    value={internalNotes[application.id] ?? ''}
                                    onChange={(event) =>
                                      setInternalNotes((current) => ({
                                        ...current,
                                        [application.id]: event.target.value,
                                      }))
                                    }
                                  />
                                </label>
                              </div>
                              <div className="btn-group">
                                <button
                                  type="button"
                                  className="button button-primary button-sm"
                                  disabled={busy}
                                  onClick={() => recordInterview(application.id)}
                                >
                                  Lưu kết quả phỏng vấn
                                </button>
                              </div>
                            </section>
                          )}

                          {canDecide && (
                            <div className="btn-group">
                              <button
                                type="button"
                                className="button button-success button-sm"
                                disabled={busy}
                                onClick={() =>
                                  void performAction(application.id, 'decision', {
                                    status: 'ACCEPTED',
                                  })
                                }
                              >
                                Chấp nhận ứng viên
                              </button>
                              <button
                                type="button"
                                className="button button-outline button-sm"
                                disabled={busy}
                                onClick={() =>
                                  void performAction(application.id, 'decision', {
                                    status: 'REJECTED',
                                  })
                                }
                              >
                                Từ chối
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </li>
            );
          })}
              </ul>
              {filteredApps.length > PAGE_SIZE && (
                <div className="pagination-bar">
                  <span>
                    Trang {page} / {totalAppPages} ({filteredApps.length} ứng viên)
                  </span>
                  <div className="btn-group">
                    <button
                      type="button"
                      className="button button-secondary"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                    >
                      Trang trước
                    </button>
                    <button
                      type="button"
                      className="button button-secondary"
                      disabled={page >= totalAppPages}
                      onClick={() => setPage((p) => Math.min(totalAppPages, p + 1))}
                    >
                      Trang sau
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      )}
    </main>
  );
};

async function readError(response: Response): Promise<string> {
  const body = (await response.json().catch(() => ({}))) as {
    message?: string | string[];
  };
  return Array.isArray(body.message)
    ? body.message.join(', ')
    : body.message || `Yêu cầu thất bại (${response.status}).`;
}
