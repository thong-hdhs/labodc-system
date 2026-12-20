import React, { useEffect, useState } from 'react';
import { UserRole } from '@labodc/shared-types';
import { useAuth } from '../../core/auth/AuthContext';
import { API_BASE } from '../../core/config/api';

interface SettlementCertificate {
  certificateCode: string;
  projectId: string;
  projectCode: string;
  projectTitle: string;
  projectStatus: string;
  companyName: string;
  financialTotals: {
    totalEscrowDepositedVnd: number;
    totalDisbursedVnd: number;
    totalRefundedVnd: number;
    escrowRemainingBalanceVnd: number;
  };
  revenueSplitSummary: {
    teamLeader70Vnd: number;
    mentor20Vnd: number;
    labFund10Vnd: number;
    remainderAbsorbedByLabVnd: number;
    splitInvariantHold: boolean;
  };
  progressOverview: {
    totalReports: number;
    latestCompletionPercentage: number;
    latestHealthStatus: string;
    flaggedReportsCount: number;
  };
  isFullySettled: boolean;
}

interface ProgressReportItem {
  id: string;
  reportingWeek: number;
  completionPercentage: number;
  healthStatus: 'ON_TRACK' | 'AT_RISK' | 'DELAYED';
  summary: string;
  submittedRole: UserRole;
  reviewStatus: 'SUBMITTED' | 'REVIEWED_OK' | 'FLAGGED_ACTION_REQUIRED';
  reviewNote: string | null;
  createdAt: string;
}

export const ProjectSettlementPanel: React.FC<{ defaultProjectId?: string }> = ({
  defaultProjectId = '',
}) => {
  const { user, accessToken } = useAuth();
  const [projectId, setProjectId] = useState(defaultProjectId);
  const [reportingWeek, setReportingWeek] = useState(1);
  const [completionPercentage, setCompletionPercentage] = useState(100);
  const [healthStatus, setHealthStatus] = useState<'ON_TRACK' | 'AT_RISK' | 'DELAYED'>('ON_TRACK');
  const [summary, setSummary] = useState(
    'Đã hoàn tất toàn bộ các hạng mục kỹ thuật và bàn giao nghiệm thu cột mốc.',
  );
  const [reports, setReports] = useState<ProgressReportItem[]>([]);
  const [reviewNote, setReviewNote] = useState(
    'Xác nhận báo cáo tiến độ hợp lệ, đủ căn cứ đối soát thanh toán.',
  );
  const [certificate, setCertificate] = useState<SettlementCertificate | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (defaultProjectId) {
      setProjectId(defaultProjectId);
      setCertificate(null);
      setStatusMsg(null);
      setErrorMsg(null);
    }
  }, [defaultProjectId]);

  const loadReports = async (targetId = projectId) => {
    if (!accessToken || !targetId) return;
    const res = await fetch(`${API_BASE}/payments/projects/${targetId}/progress-reports`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (res.ok) {
      setReports(await res.json());
    }
  };

  const loadCertificate = async (targetId = projectId) => {
    if (!accessToken || !targetId) return;
    setErrorMsg(null);
    const res = await fetch(
      `${API_BASE}/payments/projects/${targetId}/settlement-certificate`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      },
    );
    const body = await res.json();
    if (!res.ok) {
      setErrorMsg(body.message || 'Không thể tải Biên bản Quyết toán dự án.');
      return;
    }
    setCertificate(body);
    await loadReports(targetId);
  };

  useEffect(() => {
    if (accessToken && projectId) {
      void loadReports(projectId);
    }
  }, [accessToken, projectId]);

  const handleSubmitProgressReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectId) return;
    setStatusMsg(null);
    setErrorMsg(null);

    const res = await fetch(`${API_BASE}/payments/progress-reports`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        projectId,
        reportingWeek: Number(reportingWeek),
        completionPercentage: Number(completionPercentage),
        healthStatus,
        summary,
      }),
    });

    const body = await res.json();
    if (!res.ok) {
      setErrorMsg(body.message || 'Nộp báo cáo tiến độ thất bại.');
      return;
    }

    setStatusMsg(
      `Đã nộp báo cáo tiến độ tuần ${body.reportingWeek} (${body.completionPercentage}%).`,
    );
    await loadCertificate(projectId);
  };

  const handleReviewReport = async (
    reportId: string,
    decision: 'REVIEWED_OK' | 'FLAGGED_ACTION_REQUIRED',
  ) => {
    setStatusMsg(null);
    setErrorMsg(null);
    const res = await fetch(`${API_BASE}/payments/progress-reports/${reportId}/review`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        decision,
        reviewNote: reviewNote.trim() || 'Đã rà soát báo cáo tiến độ.',
      }),
    });
    const body = await res.json();
    if (!res.ok) {
      setErrorMsg(body.message || 'Không thể đánh giá báo cáo.');
      return;
    }
    setStatusMsg(`Đã cập nhật trạng thái báo cáo tuần ${body.reportingWeek}: ${body.reviewStatus}.`);
    await loadReports(projectId);
    await loadCertificate(projectId);
  };

  const canSubmitReport =
    user?.role === UserRole.LAB_ADMIN ||
    user?.role === UserRole.MENTOR ||
    user?.role === UserRole.TALENT_LEADER ||
    user?.role === UserRole.TALENT;

  const canReviewReport =
    user?.role === UserRole.LAB_ADMIN ||
    user?.role === UserRole.SYSTEM_ADMIN ||
    user?.role === UserRole.ENTERPRISE;

  return (
    <section className="section-card">
      <div className="section-card-header">
        <h2>Báo cáo tiến độ thanh toán &amp; Biên bản quyết toán</h2>
      </div>

      {statusMsg && (
        <div className="alert alert-success" role="status">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="alert alert-error" role="alert">
          {errorMsg}
        </div>
      )}

      {canSubmitReport && (
        <form
          onSubmit={handleSubmitProgressReport}
          style={{ border: 0, boxShadow: 'none', padding: 0, marginBottom: 20 }}
        >
          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="settle-week">Tuần báo cáo</label>
              <input
                id="settle-week"
                type="number"
                min={1}
                value={reportingWeek}
                onChange={(e) => setReportingWeek(Number(e.target.value))}
              />
            </div>

            <div className="form-field">
              <label htmlFor="settle-pct">Tiến độ hoàn thành (%)</label>
              <input
                id="settle-pct"
                type="number"
                min={0}
                max={100}
                value={completionPercentage}
                onChange={(e) => setCompletionPercentage(Number(e.target.value))}
              />
            </div>

            <div className="form-field">
              <label htmlFor="settle-health">Tình trạng tiến độ</label>
              <select
                id="settle-health"
                value={healthStatus}
                onChange={(e) =>
                  setHealthStatus(e.target.value as 'ON_TRACK' | 'AT_RISK' | 'DELAYED')
                }
              >
                <option value="ON_TRACK">Đúng tiến độ (ON_TRACK)</option>
                <option value="AT_RISK">Có rủi ro (AT_RISK)</option>
                <option value="DELAYED">Chậm tiến độ (DELAYED)</option>
              </select>
            </div>

            <div className="form-field form-field-full">
              <label htmlFor="settle-summary">Tóm tắt kết quả thực hiện *</label>
              <input
                id="settle-summary"
                type="text"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
              />
            </div>
          </div>

          <div className="action-bar">
            <button type="submit" className="button-primary" disabled={!projectId}>
              Gửi báo cáo tiến độ
            </button>
            <button
              type="button"
              className="button-secondary"
              disabled={!projectId}
              onClick={() => void loadCertificate(projectId)}
            >
              Xuất biên bản quyết toán
            </button>
          </div>
        </form>
      )}

      {!canSubmitReport && (
        <div className="action-bar" style={{ marginTop: 0, marginBottom: 16 }}>
          <button
            type="button"
            className="button-primary"
            disabled={!projectId}
            onClick={() => void loadCertificate(projectId)}
          >
            Xem biên bản quyết toán dự án
          </button>
        </div>
      )}

      {reports.length > 0 && (
        <div style={{ marginTop: 18 }}>
          <h3>Lịch sử báo cáo tiến độ thanh toán ({reports.length})</h3>
          {canReviewReport && (
            <div className="form-field" style={{ maxWidth: 640, marginBottom: 12 }}>
              <label htmlFor="settle-review-note">Ghi chú rà soát báo cáo</label>
              <input
                id="settle-review-note"
                type="text"
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
              />
            </div>
          )}

          <div className="item-list">
            {reports.map((rep) => (
              <article key={rep.id} className="item-card item-card-subtle">
                <div className="item-card-head">
                  <div>
                    <h4 className="item-card-title">
                      Tuần {rep.reportingWeek} — Hoàn thành {rep.completionPercentage}%
                    </h4>
                    <div className="item-card-meta">
                      <span>Tình trạng: {rep.healthStatus}</span>
                      <span>Người gửi: {rep.submittedRole}</span>
                    </div>
                  </div>
                  <span
                    className={`status-badge ${
                      rep.reviewStatus === 'REVIEWED_OK'
                        ? 'badge-success'
                        : rep.reviewStatus === 'FLAGGED_ACTION_REQUIRED'
                          ? 'badge-danger'
                          : 'badge-warning'
                    }`}
                  >
                    {rep.reviewStatus}
                  </span>
                </div>
                <p style={{ margin: 0 }}>{rep.summary}</p>
                {rep.reviewNote && (
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>
                    <strong>Nhận xét duyệt:</strong> {rep.reviewNote}
                  </p>
                )}
                {canReviewReport && rep.reviewStatus === 'SUBMITTED' && (
                  <div className="action-bar" style={{ marginTop: 4 }}>
                    <button
                      type="button"
                      className="button-success button-sm"
                      onClick={() => void handleReviewReport(rep.id, 'REVIEWED_OK')}
                    >
                      Xác nhận đạt (REVIEWED_OK)
                    </button>
                    <button
                      type="button"
                      className="button-danger button-sm"
                      onClick={() =>
                        void handleReviewReport(rep.id, 'FLAGGED_ACTION_REQUIRED')
                      }
                    >
                      Gắn cờ cần xử lý
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      )}

      {certificate && (
        <div className="item-card item-card-subtle" style={{ marginTop: 20 }}>
          <div className="item-card-head">
            <div>
              <h3 className="item-card-title">
                Biên bản Quyết toán #{certificate.certificateCode}
              </h3>
              <div className="item-card-meta">
                <span>
                  [{certificate.projectCode}] {certificate.projectTitle}
                </span>
                <span>Trạng thái: {certificate.projectStatus}</span>
              </div>
            </div>
            <span
              className={`status-badge ${
                certificate.isFullySettled ? 'badge-success' : 'badge-info'
              }`}
            >
              {certificate.isFullySettled ? 'Đã tất toán 100%' : 'Đang vận hành'}
            </span>
          </div>

          <div className="kv-grid">
            <div className="kv-item">
              <span>Tổng nạp ký quỹ</span>
              <strong className="tnum">
                {certificate.financialTotals.totalEscrowDepositedVnd.toLocaleString('vi-VN')} VNĐ
              </strong>
            </div>
            <div className="kv-item">
              <span>Đã giải ngân 70/20/10</span>
              <strong className="tnum">
                {certificate.financialTotals.totalDisbursedVnd.toLocaleString('vi-VN')} VNĐ
              </strong>
            </div>
            <div className="kv-item">
              <span>70% Nhóm SV / 20% Mentor / 10% Lab</span>
              <strong className="tnum">
                {certificate.revenueSplitSummary.teamLeader70Vnd.toLocaleString('vi-VN')} /{' '}
                {certificate.revenueSplitSummary.mentor20Vnd.toLocaleString('vi-VN')} /{' '}
                {certificate.revenueSplitSummary.labFund10Vnd.toLocaleString('vi-VN')} VNĐ
              </strong>
            </div>
            <div className="kv-item">
              <span>Số dư còn giữ / Hoàn trả</span>
              <strong className="tnum">
                {certificate.financialTotals.escrowRemainingBalanceVnd.toLocaleString('vi-VN')} VNĐ
                {' '}(Hoàn: {certificate.financialTotals.totalRefundedVnd.toLocaleString('vi-VN')} VNĐ)
              </strong>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
