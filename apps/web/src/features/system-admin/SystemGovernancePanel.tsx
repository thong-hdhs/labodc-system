import React, { useEffect, useState } from 'react';
import { UserRole, UserStatus } from '@labodc/shared-types';
import { useAuth } from '../../core/auth/AuthContext';
import { API_BASE } from '../../core/config/api';
import { SystemTemplatesPanel } from './SystemTemplatesPanel';

interface Sprint2ReadinessReport {
  checkpointCode: string;
  generatedAt: string;
  systemConfig: {
    paymentMode: string;
    revenueSplitPolicy: {
      teamPercentage: number;
      mentorPercentage: number;
      labFundPercentage: number;
      remainderPolicy: string;
      immutable: boolean;
    };
    projectLimits: {
      minDurationWeeks: number;
      maxDurationWeeks: number;
    };
    securityPolicy: {
      requireReasonNoteMinLength: number;
      webhookSignatureAlgorithm: string;
    };
  };
  escrowAndLedgerAudit: {
    totalEscrowDepositedVnd: number;
    totalDisbursed702010Vnd: number;
    totalRefundedVnd: number;
    escrowHeldBalanceVnd: number;
    ledgerInvariantHold: boolean;
  };
}

interface GovernedUserItem {
  id?: string;
  userId: string;
  email: string;
  fullName?: string;
  role: UserRole;
  status: UserStatus;
}

export const SystemGovernancePanel: React.FC = () => {
  const { user: currentUser, accessToken } = useAuth();
  const [report, setReport] = useState<Sprint2ReadinessReport | null>(null);
  const [users, setUsers] = useState<GovernedUserItem[]>([]);
  const [roleFilter, setRoleFilter] = useState<string>('');
  const [minWeeks, setMinWeeks] = useState(4);
  const [maxWeeks, setMaxWeeks] = useState(24);
  const [configReason, setConfigReason] = useState(
    'Cập nhật khung thời lượng chuẩn cho dự án thực tập LabODC.',
  );
  const [accountReason, setAccountReason] = useState(
    'Cập nhật trạng thái tài khoản theo quy trình kiểm soát bảo mật.',
  );
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [userPage, setUserPage] = useState(1);
  const USER_PAGE_SIZE = 10;

  const loadGovernanceData = async () => {
    if (!accessToken) return;
    const [repRes, usersRes] = await Promise.all([
      fetch(`${API_BASE}/system-admin/governance/sprint2-readiness`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      }),
      fetch(`${API_BASE}/system-admin/governance/users`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      }),
    ]);

    if (repRes.ok) {
      const data: Sprint2ReadinessReport = await repRes.json();
      setReport(data);
      setMinWeeks(data.systemConfig.projectLimits.minDurationWeeks);
      setMaxWeeks(data.systemConfig.projectLimits.maxDurationWeeks);
    }
    if (usersRes.ok) {
      setUsers(await usersRes.json());
    }
  };

  useEffect(() => {
    void loadGovernanceData();
  }, [accessToken]);

  const handleUpdateConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    setErrorMsg(null);
    setBusy(true);

    try {
      const res = await fetch(`${API_BASE}/system-admin/governance/config`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          minDurationWeeks: Number(minWeeks),
          maxDurationWeeks: Number(maxWeeks),
          reasonNote: configReason,
        }),
      });

      const body = await res.json();
      if (!res.ok) {
        throw new Error(body.message || 'Cập nhật cấu hình hệ thống thất bại.');
      }

      setStatusMsg(
        `Đã cập nhật khung thời lượng dự án (${body.projectLimits.minDurationWeeks}–${body.projectLimits.maxDurationWeeks} tuần).`,
      );
      await loadGovernanceData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Cập nhật thất bại.');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleUserStatus = async (target: GovernedUserItem, nextStatus: UserStatus) => {
    setStatusMsg(null);
    setErrorMsg(null);
    setBusy(true);

    try {
      const targetId = target.id || target.userId;
      const res = await fetch(`${API_BASE}/system-admin/governance/users/${targetId}/status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          targetEmail: target.email,
          targetRole: target.role,
          newStatus: nextStatus,
          reasonNote: accountReason.trim() || 'Cập nhật trạng thái tài khoản bởi Quản trị viên.',
        }),
      });

      const body = await res.json();
      if (!res.ok) {
        throw new Error(body.message || 'Cập nhật trạng thái tài khoản thất bại.');
      }

      setStatusMsg(`Đã chuyển tài khoản ${body.email} sang trạng thái ${body.status}.`);
      await loadGovernanceData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Thao tác thất bại.');
    } finally {
      setBusy(false);
    }
  };

  const visibleUsers = roleFilter ? users.filter((u) => u.role === roleFilter) : users;

  return (
    <div className="page-stack" style={{ margin: 0, width: '100%' }}>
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

      {report && (
        <div className="kpi-grid">
          <div className="kpi-card">
            <span className="kpi-label">Chính sách phân bổ bất biến</span>
            <strong className="kpi-value">
              {report.systemConfig.revenueSplitPolicy.teamPercentage}/
              {report.systemConfig.revenueSplitPolicy.mentorPercentage}/
              {report.systemConfig.revenueSplitPolicy.labFundPercentage}
            </strong>
            <span className="kpi-meta">% Sinh viên / Mentor / Quỹ Lab</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">Tổng nạp ký quỹ</span>
            <strong className="kpi-value">
              {report.escrowAndLedgerAudit.totalEscrowDepositedVnd.toLocaleString('vi-VN')} đ
            </strong>
            <span className="kpi-meta">Chế độ: {report.systemConfig.paymentMode}</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">Tổng giải ngân 70/20/10</span>
            <strong className="kpi-value">
              {report.escrowAndLedgerAudit.totalDisbursed702010Vnd.toLocaleString('vi-VN')} đ
            </strong>
            <span className="kpi-meta">
              Hoàn trả: {report.escrowAndLedgerAudit.totalRefundedVnd.toLocaleString('vi-VN')} đ
            </span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">Toàn vẹn sổ cái</span>
            <strong className="kpi-value">
              {report.escrowAndLedgerAudit.ledgerInvariantHold ? 'Cân bằng 100%' : 'Cần rà soát'}
            </strong>
            <span className="kpi-meta">
              Đang giữ: {report.escrowAndLedgerAudit.escrowHeldBalanceVnd.toLocaleString('vi-VN')} đ
            </span>
          </div>
        </div>
      )}

      <form onSubmit={handleUpdateConfig} className="section-card">
        <div className="section-card-header">
          <h2>Cấu hình tham số vận hành dự án</h2>
        </div>

        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="gov-min-weeks">Thời lượng tối thiểu (tuần)</label>
            <input
              id="gov-min-weeks"
              type="number"
              min={1}
              max={24}
              value={minWeeks}
              onChange={(e) => setMinWeeks(Number(e.target.value))}
            />
          </div>
          <div className="form-field">
            <label htmlFor="gov-max-weeks">Thời lượng tối đa (tuần)</label>
            <input
              id="gov-max-weeks"
              type="number"
              min={4}
              max={104}
              value={maxWeeks}
              onChange={(e) => setMaxWeeks(Number(e.target.value))}
            />
          </div>
          <div className="form-field form-field-full">
            <label htmlFor="gov-config-reason">Lý do cập nhật cấu hình (tối thiểu 10 ký tự)</label>
            <input
              id="gov-config-reason"
              type="text"
              required
              minLength={10}
              value={configReason}
              onChange={(e) => setConfigReason(e.target.value)}
            />
          </div>
        </div>

        <div className="action-bar">
          <button type="submit" className="button-primary" disabled={busy}>
            Lưu cấu hình hệ thống
          </button>
        </div>
      </form>

      <section className="section-card">
        <div
          className="section-card-header"
          style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}
        >
          <h2>Quản lý tài khoản người dùng ({visibleUsers.length})</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <label htmlFor="gov-role-filter" style={{ whiteSpace: 'nowrap' }}>
              Lọc vai trò:
            </label>
            <select
              id="gov-role-filter"
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value);
                setUserPage(1);
              }}
              style={{ width: 200, marginTop: 0 }}
            >
              <option value="">Tất cả vai trò</option>
              <option value={UserRole.SYSTEM_ADMIN}>SYSTEM_ADMIN</option>
              <option value={UserRole.LAB_ADMIN}>LAB_ADMIN</option>
              <option value={UserRole.ENTERPRISE}>ENTERPRISE</option>
              <option value={UserRole.MENTOR}>MENTOR</option>
              <option value={UserRole.TALENT_LEADER}>TALENT_LEADER</option>
              <option value={UserRole.TALENT}>TALENT</option>
            </select>
          </div>
        </div>

        <div className="form-field" style={{ maxWidth: 640, marginBottom: 16 }}>
          <label htmlFor="gov-account-reason">
            Lý do khóa / mở khóa tài khoản (áp dụng khi bấm thao tác)
          </label>
          <input
            id="gov-account-reason"
            type="text"
            value={accountReason}
            onChange={(e) => setAccountReason(e.target.value)}
          />
        </div>

        {(() => {
          const totalUserPages = Math.max(1, Math.ceil(visibleUsers.length / USER_PAGE_SIZE));
          const safeUserPage = Math.min(userPage, totalUserPages);
          const pagedUsers = visibleUsers.slice((safeUserPage - 1) * USER_PAGE_SIZE, safeUserPage * USER_PAGE_SIZE);
          return (
            <>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Họ tên</th>
                      <th>Email</th>
                      <th>Vai trò</th>
                      <th>Trạng thái</th>
                      <th>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagedUsers.map((u, idx) => {
                const uid = u.id || u.userId || `${u.email}-${idx}`;
                const isSelf = uid === currentUser?.id;
                return (
                  <tr key={uid}>
                    <td>
                      <strong>{u.fullName || u.email}</strong>
                    </td>
                    <td>{u.email}</td>
                    <td>
                      <span className="status-badge badge-info">{u.role}</span>
                    </td>
                    <td>
                      <span
                        className={`status-badge ${
                          u.status === UserStatus.ACTIVE ? 'badge-success' : 'badge-danger'
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td>
                      {isSelf ? (
                        <span style={{ color: 'var(--muted)', fontSize: 13 }}>Tài khoản hiện tại</span>
                      ) : u.status === UserStatus.ACTIVE ? (
                        <button
                          type="button"
                          className="button-danger button-sm"
                          disabled={busy}
                          onClick={() => void handleToggleUserStatus(u, UserStatus.LOCKED)}
                        >
                          Khóa tài khoản
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="button-success button-sm"
                          disabled={busy}
                          onClick={() => void handleToggleUserStatus(u, UserStatus.ACTIVE)}
                        >
                          Mở khóa
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
                  </tbody>
                </table>
              </div>
              {totalUserPages > 1 && (
                <div className="pagination-bar">
                  <span>Trang {safeUserPage} / {totalUserPages} ({visibleUsers.length} tài khoản)</span>
                  <div className="btn-group">
                    <button type="button" className="button button-outline button-sm" disabled={safeUserPage <= 1} onClick={() => setUserPage((p) => Math.max(1, p - 1))}>
                      Trang trước
                    </button>
                    <button type="button" className="button button-outline button-sm" disabled={safeUserPage >= totalUserPages} onClick={() => setUserPage((p) => Math.min(totalUserPages, p + 1))}>
                      Trang sau
                    </button>
                  </div>
                </div>
              )}
            </>
          );
        })()}
      </section>

      <SystemTemplatesPanel />
    </div>
  );
};
