import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../core/auth/AuthContext';
import { API_BASE } from '../../core/config/api';
import { SystemGovernancePanel } from './SystemGovernancePanel';
import { ProductionReadinessChecklistPanel } from './ProductionReadinessChecklistPanel';
import './system-admin-dashboard.css';

interface GateSummaryResponse {
  gateCode: string;
  health: {
    status: string;
    service: string;
    sprintGate: string;
    paymentMode: string;
    uptimeSeconds: number;
    timestamp: string;
  };
  enterprises: {
    total: number;
    verified: number;
    pendingVerification: number;
    rejected: number;
  };
  projects: {
    total: number;
    draft: number;
    submitted: number;
    changesRequested: number;
    approved: number;
    published: number;
    unpublished: number;
    recruitmentClosed: number;
    rejected: number;
  };
  paymentsSandbox: {
    totalOrders: number;
    paidOrders: number;
    pendingOrders: number;
    totalPaidAmountVnd: number;
  };
  securityAudit: {
    totalAuthAuditEvents: number;
  };
}

interface AuditLogItem {
  id: string;
  actorId: string;
  actorRole: string;
  action: string;
  entityType: string;
  createdAt: string;
}

type ReadinessSubTab =
  | 'READINESS'
  | 'HANDOVER'
  | 'GOLIVE'
  | 'ARCHIVAL'
  | 'HYPERCARE'
  | 'DEFENSE'
  | 'MOBILE_SYNC'
  | 'MOBILE_BRIDGE'
  | 'FREEZE';

export const SystemAdminDashboardPage: React.FC = () => {
  const { accessToken } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const activeTab: 'OVERVIEW' | 'GOVERNANCE' | 'OPERATIONS' =
    tabParam === 'governance'
      ? 'GOVERNANCE'
      : tabParam === 'operations'
        ? 'OPERATIONS'
        : 'OVERVIEW';
  const setActiveTab = (next: 'OVERVIEW' | 'GOVERNANCE' | 'OPERATIONS') => {
    setSearchParams({
      tab: next === 'GOVERNANCE' ? 'governance' : next === 'OPERATIONS' ? 'operations' : 'overview',
    });
  };
  const [summary, setSummary] = useState<GateSummaryResponse | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [auditPage, setAuditPage] = useState(1);
  const AUDIT_PAGE_SIZE = 10;
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadDashboard = async () => {
    if (!accessToken) return;
    setErrorMsg(null);

    try {
      const [sumRes, logRes] = await Promise.all([
        fetch(`${API_BASE}/system-admin/mvp-gate-summary`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        }),
        fetch(`${API_BASE}/system-admin/audit-logs`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        }),
      ]);

      if (!sumRes.ok) {
        throw new Error('Không thể tải dữ liệu tổng hợp hệ thống.');
      }
      setSummary(await sumRes.json());

      if (!logRes.ok) {
        throw new Error('Không thể tải nhật ký bảo mật hệ thống.');
      }
      const rawLogs = (await logRes.json()) as AuditLogItem[];
      const sortedLogs = [...rawLogs].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
      setAuditLogs(sortedLogs);
      setAuditPage(1);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Lỗi kết nối máy chủ API.',
      );
    }
  };

  useEffect(() => {
    void loadDashboard();
  }, [accessToken]);

  return (
    <main className="page-stack">
      <header className="page-header">
        <div>
          <p className="eyebrow">Quản trị hệ thống LabODC</p>
          <h1>Tổng quan quản trị &amp; vận hành</h1>
        </div>
        <div className="header-actions">
          <button type="button" className="button-secondary" onClick={() => void loadDashboard()}>
            Làm mới
          </button>
          <Link className="button button-primary" to="/lab-admin">
            Điều phối Lab
          </Link>
        </div>
      </header>

      {errorMsg && (
        <div className="alert alert-error" role="alert">
          {errorMsg}
        </div>
      )}

      {activeTab === 'OVERVIEW' && summary && (
        <>
          <div className="kpi-grid">
            <div className="kpi-card">
              <span className="kpi-label">Trạng thái hạ tầng</span>
              <strong className="kpi-value">{summary.health.status}</strong>
              <span className="kpi-meta tnum">
                PayOS: {summary.health.paymentMode} · Uptime {summary.health.uptimeSeconds}s
              </span>
            </div>

            <div className="kpi-card">
              <span className="kpi-label">Pháp nhân doanh nghiệp</span>
              <strong className="kpi-value">
                {summary.enterprises.verified} / {summary.enterprises.total}
              </strong>
              <span className="kpi-meta tnum">
                Đã xác thực · Chờ duyệt: {summary.enterprises.pendingVerification}
              </span>
            </div>

            <div className="kpi-card">
              <span className="kpi-label">Vòng đời dự án</span>
              <strong className="kpi-value">{summary.projects.total}</strong>
              <span className="kpi-meta tnum">
                Đang công bố: {summary.projects.published} · Đóng đơn:{' '}
                {summary.projects.recruitmentClosed}
              </span>
            </div>

            <div className="kpi-card">
              <span className="kpi-label">Thanh toán PayOS</span>
              <strong className="kpi-value">
                {summary.paymentsSandbox.paidOrders} / {summary.paymentsSandbox.totalOrders}
              </strong>
              <span className="kpi-meta tnum">
                Tổng đã thu:{' '}
                {summary.paymentsSandbox.totalPaidAmountVnd.toLocaleString('vi-VN')} VNĐ
              </span>
            </div>
          </div>

          <section className="section-card">
            <div className="section-card-header">
              <h2>Nhật ký bảo mật &amp; xác thực ({auditLogs.length} sự kiện)</h2>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Mã sự kiện</th>
                    <th>Vai trò</th>
                    <th>Hành động</th>
                    <th>Thời gian</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLogs
                    .slice((auditPage - 1) * AUDIT_PAGE_SIZE, auditPage * AUDIT_PAGE_SIZE)
                    .map((log) => (
                    <tr key={log.id}>
                      <td className="mono-code">{log.id.slice(0, 12)}</td>
                      <td>
                        <span className="status-badge badge-info">{log.actorRole}</span>
                      </td>
                      <td>
                        <strong>{log.action}</strong>
                      </td>
                      <td className="tnum">
                        {new Date(log.createdAt).toLocaleString('vi-VN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {auditLogs.length > AUDIT_PAGE_SIZE && (
              <nav className="pagination-bar" aria-label="Phân trang nhật ký bảo mật" style={{ marginTop: 14 }}>
                <span>
                  Trang {auditPage} / {Math.max(1, Math.ceil(auditLogs.length / AUDIT_PAGE_SIZE))} ({auditLogs.length} sự kiện)
                </span>
                <div className="btn-group">
                  <button
                    type="button"
                    className="button button-outline button-sm"
                    disabled={auditPage <= 1}
                    onClick={() => setAuditPage((p) => Math.max(1, p - 1))}
                  >
                    Trang trước
                  </button>
                  <button
                    type="button"
                    className="button button-outline button-sm"
                    disabled={auditPage >= Math.ceil(auditLogs.length / AUDIT_PAGE_SIZE)}
                    onClick={() =>
                      setAuditPage((p) =>
                        Math.min(Math.ceil(auditLogs.length / AUDIT_PAGE_SIZE), p + 1),
                      )
                    }
                  >
                    Trang sau
                  </button>
                </div>
              </nav>
            )}
          </section>
        </>
      )}

      {activeTab === 'GOVERNANCE' && <SystemGovernancePanel />}

      {activeTab === 'OPERATIONS' && (
        <div className="page-stack" style={{ margin: 0, width: '100%' }}>
          <div className="ops-panel-host">
            <ProductionReadinessChecklistPanel />
          </div>
        </div>
      )}
    </main>
  );
};
