import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../core/auth/AuthContext';
import { API_BASE } from '../../core/config/api';
import './talent-pages.css';

interface TalentApplication {
  id: string;
  projectId: string;
  status: string;
  createdAt: string;
  withdrawnAt: string | null;
  project: {
    id: string;
    code: string;
    title: string;
    companyName: string;
    status: string;
  } | null;
}

function formatAppStatus(status: string): { label: string; cls: string } {
  switch (status) {
    case 'SUBMITTED':
      return { label: 'Đã nộp · Chờ xét duyệt', cls: 'badge-info' };
    case 'UNDER_REVIEW':
      return { label: 'Mentor đang xét duyệt', cls: 'badge-warn' };
    case 'INTERVIEW':
      return { label: 'Phỏng vấn chuyên môn', cls: 'badge-warn' };
    case 'ACCEPTED':
      return { label: 'Đã được chấp nhận', cls: 'badge-success' };
    case 'REJECTED':
      return { label: 'Chưa phù hợp', cls: 'badge-danger' };
    case 'WITHDRAWN':
      return { label: 'Đã rút đơn', cls: 'badge-neutral' };
    default:
      return { label: status, cls: 'badge-neutral' };
  }
}

export const TalentApplicationsPage: React.FC = () => {
  const { accessToken } = useAuth();
  const [applications, setApplications] = useState<TalentApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadApplications = useCallback(async () => {
    if (!accessToken) {
      setError('Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_BASE}/talent/me/applications`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!response.ok) throw new Error(await readError(response));
      setApplications((await response.json()) as TalentApplication[]);
    } catch {
      setError('Không thể tải danh sách đơn ứng tuyển lúc này. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    void loadApplications();
  }, [loadApplications]);

  const withdraw = async (applicationId: string) => {
    if (!accessToken) return;
    setError('');
    setNotice('');
    try {
      const response = await fetch(
        `${API_BASE}/applications/${encodeURIComponent(applicationId)}/withdraw`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${accessToken}` },
        },
      );
      if (!response.ok) throw new Error(await readError(response));
      setNotice('Đã rút đơn ứng tuyển thành công.');
      await loadApplications();
    } catch (withdrawError) {
      setError(withdrawError instanceof Error ? withdrawError.message : 'Không thể rút đơn.');
    }
  };

  const acceptedCount = applications.filter((a) => a.status === 'ACCEPTED').length;
  const pendingCount = applications.filter((a) =>
    ['SUBMITTED', 'UNDER_REVIEW', 'INTERVIEW'].includes(a.status),
  ).length;
  const closedCount = applications.filter((a) =>
    ['REJECTED', 'WITHDRAWN'].includes(a.status),
  ).length;

  return (
    <main className="talent-page">
      <header className="page-header" style={{ marginBottom: 16 }}>
        <h1>Đơn ứng tuyển của tôi</h1>
        <div className="btn-group" style={{ marginTop: 0 }}>
          <button
            type="button"
            className="button button-secondary"
            onClick={() => void loadApplications()}
            disabled={loading}
          >
            Làm mới
          </button>
          <Link className="button button-primary" to="/talent/projects">
            Khám phá thêm dự án
          </Link>
        </div>
      </header>

      <div className="dash-kpi-grid">
        <div className="dash-kpi-card accent-blue">
          <span className="dash-kpi-label">Tổng đơn đã nộp</span>
          <strong className="dash-kpi-value">{applications.length}</strong>
          <span className="dash-kpi-sub">Tất cả dự án đã đăng ký</span>
        </div>
        <div className="dash-kpi-card accent-warn">
          <span className="dash-kpi-label">Đang xét duyệt</span>
          <strong className="dash-kpi-value">{pendingCount}</strong>
          <span className="dash-kpi-sub">Chờ duyệt / Phỏng vấn</span>
        </div>
        <div className="dash-kpi-card accent-green">
          <span className="dash-kpi-label">Đã được nhận</span>
          <strong className="dash-kpi-value">{acceptedCount}</strong>
          <span className="dash-kpi-sub">Sẵn sàng tham gia Team</span>
        </div>
        <div className="dash-kpi-card accent-coral">
          <span className="dash-kpi-label">Đã đóng / Rút đơn</span>
          <strong className="dash-kpi-value">{closedCount}</strong>
          <span className="dash-kpi-sub">Đơn kết thúc</span>
        </div>
      </div>

      {error && <div className="alert alert-error" role="alert" style={{ marginBottom: 14 }}>{error}</div>}
      {notice && <div className="alert alert-success" role="status" style={{ marginBottom: 14 }}>{notice}</div>}

      {loading ? (
        <p role="status">Đang tải đơn ứng tuyển...</p>
      ) : applications.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state-icon" aria-hidden="true">◎</span>
          <h2>Bạn chưa nộp đơn ứng tuyển nào</h2>
          <p>Khám phá các dự án đang mở tuyển để đăng ký tham gia cùng doanh nghiệp.</p>
          <Link className="button button-primary" to="/talent/projects">
            Xem danh sách dự án
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 14 }}>
          {applications.map((application) => {
            const st = formatAppStatus(application.status);
            return (
              <article key={application.id} className="report-card" style={{ margin: 0 }}>
                <div className="lab-admin-card-header">
                  <div>
                    <h2 style={{ margin: 0, fontSize: 18 }}>
                      {application.project?.title ?? `Dự án #${application.projectId.slice(0, 8)}`}
                    </h2>
                    <p className="field-helper" style={{ margin: '6px 0 0' }}>
                      <strong>{application.project?.companyName ?? 'Doanh nghiệp đối tác'}</strong>
                      {' · '}
                      <span className="mono-code">{application.project?.code ?? '—'}</span>
                    </p>
                  </div>
                  <span className={`status-badge ${st.cls}`}>{st.label}</span>
                </div>

                <p className="field-helper" style={{ marginTop: 12 }}>
                  <strong>Ngày nộp đơn:</strong>{' '}
                  {new Date(application.createdAt).toLocaleString('vi-VN')}
                </p>

                <div className="btn-group">
                  {application.status === 'ACCEPTED' && (
                    <Link className="button button-primary" to="/talent/team">
                      Vào không gian Team &amp; Công việc
                    </Link>
                  )}
                  {['SUBMITTED', 'UNDER_REVIEW', 'INTERVIEW'].includes(application.status) && (
                    <button
                      type="button"
                      className="button button-secondary"
                      onClick={() => void withdraw(application.id)}
                    >
                      Rút đơn ứng tuyển
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
};

async function readError(response: Response): Promise<string> {
  const body = await response.json().catch(() => ({} as { message?: string }));
  return body.message || `Yêu cầu thất bại (${response.status}).`;
}
