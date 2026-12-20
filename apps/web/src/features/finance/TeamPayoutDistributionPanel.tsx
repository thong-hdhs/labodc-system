import React, { useEffect, useState } from 'react';
import { UserRole } from '@labodc/shared-types';
import { useAuth } from '../../core/auth/AuthContext';
import { API_BASE } from '../../core/config/api';

export interface FinanceMilestoneOption {
  id: string;
  title: string;
  amount: number;
  status: string;
}

interface MemberAllocationItem {
  id: string;
  memberUserId: string;
  memberName: string;
  memberRole: 'TALENT_LEADER' | 'TALENT';
  contributionPercentage: number;
  allocatedAmount: number;
  remainderAbsorbed: number;
}

interface ReceiptData {
  receiptNumber: string;
  projectCode: string;
  projectTitle: string;
  milestoneTitle: string;
  companyName: string;
  grossAmountVnd: number;
  payoutExecutionStatus: string;
  teamMemberAllocations: MemberAllocationItem[];
}

interface TeamPayoutMemberDraft {
  memberUserId: string;
  memberName: string;
  memberRole: 'TALENT_LEADER' | 'TALENT';
  contributionPercentage: number;
}

export const TeamPayoutDistributionPanel: React.FC<{
  projectId?: string;
  defaultMilestoneId?: string;
  milestones?: FinanceMilestoneOption[];
  onRefreshLedger?: () => Promise<void>;
}> = ({ projectId = '', defaultMilestoneId = '', milestones = [], onRefreshLedger }) => {
  const { user, accessToken } = useAuth();
  const canDistribute =
    user?.role === UserRole.MENTOR ||
    user?.role === UserRole.TALENT_LEADER ||
    user?.role === UserRole.LAB_ADMIN ||
    user?.role === UserRole.SYSTEM_ADMIN;
  const canExecuteBankPayout =
    user?.role === UserRole.LAB_ADMIN || user?.role === UserRole.SYSTEM_ADMIN;
  const [milestoneId, setMilestoneId] = useState(defaultMilestoneId);
  const [members, setMembers] = useState<TeamPayoutMemberDraft[]>([]);
  const [approvedProposalId, setApprovedProposalId] = useState<string | null>(null);
  const [loadingTeam, setLoadingTeam] = useState(false);
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!accessToken || !projectId) {
      setMembers([]);
      setApprovedProposalId(null);
      return;
    }
    let cancelled = false;
    setLoadingTeam(true);
    fetch(`${API_BASE}/payments/projects/${encodeURIComponent(projectId)}/team-payout-context`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            hasTeam?: boolean;
            approvedProposalId?: string | null;
            members?: TeamPayoutMemberDraft[];
          } | null,
        ) => {
          if (cancelled) return;
          setMembers(Array.isArray(data?.members) ? data.members : []);
          setApprovedProposalId(data?.approvedProposalId ?? null);
        },
      )
      .catch(() => {
        if (!cancelled) {
          setMembers([]);
          setApprovedProposalId(null);
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingTeam(false);
      });
    return () => {
      cancelled = true;
    };
  }, [accessToken, projectId]);

  useEffect(() => {
    setReceipt(null);
    setStatusMsg(null);
    setErrorMsg(null);
    if (defaultMilestoneId) {
      setMilestoneId(defaultMilestoneId);
    } else if (milestones.length > 0) {
      const stillValid = milestones.some((m) => m.id === milestoneId);
      if (!stillValid) {
        const eligible =
          milestones.find((m) => m.status === 'DISBURSED') || milestones[0];
        setMilestoneId(eligible.id);
      }
    } else {
      setMilestoneId('');
    }
  }, [projectId, defaultMilestoneId, milestones]);

  const loadReceipt = async (targetMsId = milestoneId) => {
    if (!accessToken || !targetMsId) return;
    setErrorMsg(null);
    const res = await fetch(
      `${API_BASE}/payments/milestones/${targetMsId}/financial-receipt`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      },
    );
    const body = await res.json();
    if (!res.ok) {
      setErrorMsg(body.message || 'Không thể tải biên lai quyết toán cột mốc.');
      return;
    }
    setReceipt(body);
  };

  const handleDistributePool = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!milestoneId) {
      setErrorMsg('Vui lòng chọn cột mốc đã nghiệm thu để phân bổ quỹ 70%.');
      return;
    }
    if (members.length === 0) {
      setErrorMsg('Dự án chưa có nhóm sinh viên hoạt động để phân bổ quỹ 70%.');
      return;
    }
    setStatusMsg(null);
    setErrorMsg(null);
    setBusy(true);

    try {
      const res = await fetch(
        `${API_BASE}/payments/milestones/${milestoneId}/distribute-team-pool`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            members: members.map((m) => ({
              memberUserId: m.memberUserId,
              memberName: m.memberName,
              memberRole: m.memberRole,
              contributionPercentage: Number(m.contributionPercentage),
            })),
          }),
        },
      );

      const body = await res.json();
      if (!res.ok) {
        throw new Error(body.message || 'Phân bổ quỹ 70% thất bại.');
      }

      setStatusMsg(
        `Đã phân bổ quỹ 70% (${body.teamPool70AmountVnd.toLocaleString('vi-VN')} VNĐ) cho nhóm.`,
      );
      await loadReceipt(milestoneId);
      if (onRefreshLedger) await onRefreshLedger();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Phân bổ quỹ thất bại.');
    } finally {
      setBusy(false);
    }
  };

  const handleExecutePayouts = async () => {
    if (!milestoneId) {
      setErrorMsg('Vui lòng chọn cột mốc trước khi chi trả.');
      return;
    }
    setStatusMsg(null);
    setErrorMsg(null);
    setBusy(true);

    try {
      const res = await fetch(
        `${API_BASE}/payments/milestones/${milestoneId}/execute-payouts`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            bankTransferRefPrefix: `BNK-${milestoneId.slice(0, 8).toUpperCase()}`,
          }),
        },
      );

      const body = await res.json();
      if (!res.ok) {
        throw new Error(body.message || 'Thực thi lệnh chi trả ngân hàng thất bại.');
      }

      setStatusMsg(
        `Đã thực thi lệnh chi trả ngân hàng (Tổng: ${body.totalPaidOutVnd.toLocaleString('vi-VN')} VNĐ).`,
      );
      await loadReceipt(milestoneId);
      if (onRefreshLedger) await onRefreshLedger();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Chi trả thất bại.');
    } finally {
      setBusy(false);
    }
  };

  const totalPct = members.reduce(
    (sum, item) => sum + Number(item.contributionPercentage || 0),
    0,
  );

  return (
    <section className="section-card">
      <div className="section-card-header">
        <h2>Phân bổ quỹ 70% &amp; chi trả thành viên</h2>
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
        onSubmit={handleDistributePool}
        style={{ border: 0, boxShadow: 'none', padding: 0 }}
      >
        <div className="form-grid">
          <div className="form-field form-field-full">
            <label htmlFor="payout-milestone">Chọn cột mốc đã nghiệm thu *</label>
            {milestones.length > 0 ? (
              <select
                id="payout-milestone"
                value={milestoneId}
                onChange={(e) => setMilestoneId(e.target.value)}
              >
                <option value="">-- Chọn cột mốc --</option>
                {milestones.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title} — {m.amount.toLocaleString('vi-VN')} VNĐ ({m.status})
                  </option>
                ))}
              </select>
            ) : (
              <input
                id="payout-milestone"
                type="text"
                value={milestoneId}
                onChange={(e) => setMilestoneId(e.target.value)}
                placeholder="Chọn dự án có cột mốc hoặc nhập mã cột mốc"
              />
            )}
          </div>

          {approvedProposalId && (
            <div className="form-field-full alert alert-success" style={{ marginBottom: 0 }}>
              Đã tự động nạp tỷ lệ phân bổ 70% từ đề xuất của Trưởng nhóm đã được Mentor phê duyệt.
            </div>
          )}

          {loadingTeam ? (
            <div className="form-field-full compact-empty">Đang tải danh sách thành viên nhóm...</div>
          ) : members.length === 0 ? (
            <div className="form-field-full compact-empty">
              Dự án hiện chưa có nhóm sinh viên hoạt động để phân bổ quỹ 70%.
            </div>
          ) : (
            members.map((member) => (
              <div className="form-field" key={member.memberUserId}>
                <label htmlFor={`pct-${member.memberUserId}`}>
                  {member.memberName} ({member.memberRole === 'TALENT_LEADER' ? 'Trưởng nhóm' : 'Thành viên'}) — %
                </label>
                <input
                  id={`pct-${member.memberUserId}`}
                  type="number"
                  min={0}
                  max={100}
                  value={member.contributionPercentage}
                  onChange={(e) => {
                    const nextVal = Number(e.target.value);
                    setMembers((prev) =>
                      prev.map((m) =>
                        m.memberUserId === member.memberUserId
                          ? { ...m, contributionPercentage: nextVal }
                          : m,
                      ),
                    );
                  }}
                />
              </div>
            ))
          )}

          <div className="form-field">
            <label>Tổng tỷ lệ phân bổ</label>
            <div style={{ paddingTop: 10 }}>
              <span
                className={`status-badge ${totalPct === 100 ? 'badge-success' : 'badge-warning'}`}
              >
                <span className="tnum">{totalPct}% / 100%</span>
              </span>
            </div>
          </div>
        </div>

        <div className="action-bar">
          {canDistribute && (
            <button type="submit" className="button-primary" disabled={busy || !milestoneId}>
              Chia quỹ 70% cho nhóm
            </button>
          )}
          {canExecuteBankPayout && (
            <button
              type="button"
              className="button-success"
              disabled={busy || !milestoneId}
              onClick={() => void handleExecutePayouts()}
            >
              Thực thi chi trả ngân hàng
            </button>
          )}
          <button
            type="button"
            className="button-secondary"
            disabled={busy || !milestoneId}
            onClick={() => void loadReceipt(milestoneId)}
          >
            Xem biên lai tài chính
          </button>
        </div>
      </form>

      {receipt && (
        <div className="item-card item-card-subtle" style={{ marginTop: 20 }}>
          <div className="item-card-head">
            <div>
              <h3 className="item-card-title">
                Biên lai #{receipt.receiptNumber} — {receipt.companyName}
              </h3>
              <div className="item-card-meta">
                <span>
                  [{receipt.projectCode}] {receipt.projectTitle}
                </span>
                <span>Cột mốc: {receipt.milestoneTitle}</span>
                <span className="tnum">
                  Tổng giá trị: {receipt.grossAmountVnd.toLocaleString('vi-VN')} VNĐ
                </span>
              </div>
            </div>
            <span
              className={`status-badge ${
                receipt.payoutExecutionStatus === 'PAID_OUT_COMPLETED'
                  ? 'badge-success'
                  : 'badge-warning'
              }`}
            >
              {receipt.payoutExecutionStatus === 'PAID_OUT_COMPLETED'
                ? 'Đã chi trả hoàn tất'
                : 'Chờ chuyển khoản'}
            </span>
          </div>

          {receipt.teamMemberAllocations.length > 0 && (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Thành viên</th>
                    <th>Vai trò</th>
                    <th>% Đóng góp</th>
                    <th>Thù lao nhận (VNĐ)</th>
                    <th>Phần dư cộng Leader</th>
                  </tr>
                </thead>
                <tbody>
                  {receipt.teamMemberAllocations.map((alloc) => (
                    <tr key={alloc.id}>
                      <td>
                        <strong>{alloc.memberName}</strong>
                      </td>
                      <td>
                        <span className="status-badge badge-neutral">{alloc.memberRole}</span>
                      </td>
                      <td className="tnum">{alloc.contributionPercentage}%</td>
                      <td className="tnum">
                        <strong>{alloc.allocatedAmount.toLocaleString('vi-VN')} VNĐ</strong>
                      </td>
                      <td className="tnum">{alloc.remainderAbsorbed.toLocaleString('vi-VN')} VNĐ</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
