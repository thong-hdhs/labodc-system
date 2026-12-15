import React, { useEffect, useState } from 'react';
import { UserRole } from '@labodc/shared-types';
import { useAuth } from '../../core/auth/AuthContext';
import { API_BASE } from '../../core/config/api';

interface TransparencyReport {
  reportCode: string;
  labFundSummary: {
    totalLabFund10CollectedVnd: number;
    totalRemainderAbsorbedVnd: number;
    totalGrossDisbursedVnd: number;
    invariantHold: boolean;
  };
  disputeGovernance: {
    totalDisputes: number;
    openDisputes: number;
    resolvedReleaseCount: number;
    resolvedRefundCount: number;
  };
  closureGovernance: {
    totalClosedDossiers: number;
    averageSatisfactionScore: number;
    wouldSponsorAgainRatePercent: number;
  };
}

interface ClosureDossier {
  dossierCode: string;
  projectCode: string;
  projectTitle: string;
  satisfactionScore: number;
  wouldSponsorAgain: boolean;
  feedbackSummary: string;
  signedOffAt: string;
}

export const FinancialClosureAndTransparencyPanel: React.FC<{
  defaultProjectId?: string;
}> = ({ defaultProjectId = '' }) => {
  const { user, accessToken } = useAuth();
  const [projectId, setProjectId] = useState(defaultProjectId);
  const [satisfactionScore, setSatisfactionScore] = useState(5);
  const [wouldSponsorAgain, setWouldSponsorAgain] = useState(true);
  const [feedbackSummary, setFeedbackSummary] = useState(
    'Nhóm sinh viên và Mentor bàn giao sản phẩm đúng tiến độ, chất lượng đạt yêu cầu của doanh nghiệp.',
  );
  const [dossier, setDossier] = useState<ClosureDossier | null>(null);
  const [report, setReport] = useState<TransparencyReport | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (defaultProjectId) {
      setProjectId(defaultProjectId);
    }
  }, [defaultProjectId]);

  const loadExistingDossier = async (targetId = projectId) => {
    if (!accessToken || !targetId) return;
    const res = await fetch(`${API_BASE}/payments/projects/${targetId}/closure-dossier`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (res.ok) {
      setDossier(await res.json());
    } else {
      setDossier(null);
    }
  };

  useEffect(() => {
    if (accessToken && projectId) {
      void loadExistingDossier(projectId);
    }
  }, [accessToken, projectId]);

  const loadTransparencyReport = async () => {
    if (!accessToken) return;
    setErrorMsg(null);
    const res = await fetch(`${API_BASE}/payments/lab-fund/transparency-report`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const body = await res.json();
    if (!res.ok) {
      setErrorMsg(body.message || 'Không thể tải Báo cáo Minh bạch Quỹ Lab 10%.');
      return;
    }
    setReport(body);
  };

  const handleSignClosureDossier = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectId) return;
    setStatusMsg(null);
    setErrorMsg(null);

    const res = await fetch(`${API_BASE}/payments/projects/${projectId}/closure-dossier`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        satisfactionScore: Number(satisfactionScore),
        wouldSponsorAgain,
        feedbackSummary,
      }),
    });

    const body = await res.json();
    if (!res.ok) {
      setErrorMsg(body.message || 'Ký Hồ sơ Đóng Dự án thất bại.');
      return;
    }

    setDossier(body);
    setStatusMsg(
      `Đã ký Hồ sơ Nghiệm thu Đóng Dự án #${body.dossierCode} (${body.satisfactionScore}/5).`,
    );
    if (user?.role === UserRole.LAB_ADMIN || user?.role === UserRole.SYSTEM_ADMIN) {
      await loadTransparencyReport();
    }
  };

  const isAdmin =
    user?.role === UserRole.LAB_ADMIN || user?.role === UserRole.SYSTEM_ADMIN;

  return (
    <section className="section-card">
      <div className="section-card-header">
        <h2>Hồ sơ đóng dự án &amp; Minh bạch Quỹ Lab 10%</h2>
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

      <form
        onSubmit={handleSignClosureDossier}
        style={{ border: 0, boxShadow: 'none', padding: 0 }}
      >
        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="closure-score">Điểm hài lòng Doanh nghiệp (1–5)</label>
            <input
              id="closure-score"
              type="number"
              min={1}
              max={5}
              value={satisfactionScore}
              onChange={(e) => setSatisfactionScore(Number(e.target.value))}
            />
          </div>

          <div className="form-field">
            <label htmlFor="closure-sponsor">Sẵn sàng đồng hành tiếp cùng Lab</label>
            <select
              id="closure-sponsor"
              value={wouldSponsorAgain ? 'YES' : 'NO'}
              onChange={(e) => setWouldSponsorAgain(e.target.value === 'YES')}
            >
              <option value="YES">Có — Tiếp tục hợp tác dự án mới</option>
              <option value="NO">Chưa có kế hoạch ngay</option>
            </select>
          </div>

          <div className="form-field form-field-full">
            <label htmlFor="closure-feedback">Nhận xét nghiệm thu tổng kết *</label>
            <textarea
              id="closure-feedback"
              rows={2}
              value={feedbackSummary}
              onChange={(e) => setFeedbackSummary(e.target.value)}
            />
          </div>
        </div>

        <div className="action-bar">
          <button type="submit" className="button-primary" disabled={!projectId}>
            Ký hồ sơ đóng dự án
          </button>
          {isAdmin && (
            <button
              type="button"
              className="button-secondary"
              onClick={() => void loadTransparencyReport()}
            >
              Xem báo cáo Quỹ Lab 10%
            </button>
          )}
        </div>
      </form>

      {dossier && (
        <div className="item-card item-card-subtle" style={{ marginTop: 20 }}>
          <div className="item-card-head">
            <div>
              <h3 className="item-card-title">
                Hồ sơ Đóng Dự án #{dossier.dossierCode} — {dossier.projectCode}
              </h3>
              <div className="item-card-meta">
                <span>Đánh giá: {dossier.satisfactionScore}/5</span>
                <span>
                  Ngày ký: {new Date(dossier.signedOffAt).toLocaleString('vi-VN')}
                </span>
              </div>
            </div>
            <span className="status-badge badge-success">Đã hoàn tất đóng dự án</span>
          </div>
          <p style={{ margin: 0 }}>{dossier.feedbackSummary}</p>
        </div>
      )}

      {report && (
        <div className="item-card item-card-subtle" style={{ marginTop: 18 }}>
          <div className="item-card-head">
            <h3 className="item-card-title">Báo cáo Minh bạch Quỹ Vận hành Lab (10%)</h3>
            <span
              className={`status-badge ${
                report.labFundSummary.invariantHold ? 'badge-success' : 'badge-danger'
              }`}
            >
              Sổ cái: {report.labFundSummary.invariantHold ? 'Cân bằng 100%' : 'Cần kiểm tra'}
            </span>
          </div>
          <div className="kv-grid">
            <div className="kv-item">
              <span>Tổng thu Quỹ Lab 10%</span>
              <strong className="tnum">
                {report.labFundSummary.totalLabFund10CollectedVnd.toLocaleString('vi-VN')} VNĐ
              </strong>
            </div>
            <div className="kv-item">
              <span>Tổng giải ngân toàn hệ thống</span>
              <strong className="tnum">
                {report.labFundSummary.totalGrossDisbursedVnd.toLocaleString('vi-VN')} VNĐ
              </strong>
            </div>
            <div className="kv-item">
              <span>Tranh chấp (Mở / Tổng)</span>
              <strong className="tnum">
                {report.disputeGovernance.openDisputes} / {report.disputeGovernance.totalDisputes}
              </strong>
            </div>
            <div className="kv-item">
              <span>Hài lòng TB / Tỷ lệ quay lại</span>
              <strong className="tnum">
                {report.closureGovernance.averageSatisfactionScore}/5 —{' '}
                {report.closureGovernance.wouldSponsorAgainRatePercent}%
              </strong>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
