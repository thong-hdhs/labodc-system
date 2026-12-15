import React, { useEffect, useState } from 'react';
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

export const TeamPayoutDistributionPanel: React.FC<{
  defaultMilestoneId?: string;
  milestones?: FinanceMilestoneOption[];
  onRefreshLedger?: () => Promise<void>;
}> = ({ defaultMilestoneId = '', milestones = [], onRefreshLedger }) => {
  const { accessToken } = useAuth();
  const [milestoneId, setMilestoneId] = useState(defaultMilestoneId);
  const [leaderPct, setLeaderPct] = useState(40);
  const [member2Pct, setMember2Pct] = useState(35);
  const [member3Pct, setMember3Pct] = useState(25);
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (defaultMilestoneId) {
      setMilestoneId(defaultMilestoneId);
    } else if (milestones.length > 0 && !milestoneId) {
      const eligible =
        milestones.find((m) => m.status === 'DISBURSED') || milestones[0];
      setMilestoneId(eligible.id);
    }
  }, [defaultMilestoneId, milestones]);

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
            members: [
              {
                memberUserId: 'talent-leader-01',
                memberName: 'Trưởng nhóm Sinh viên',
                memberRole: 'TALENT_LEADER',
                contributionPercentage: Number(leaderPct),
              },
              {
                memberUserId: 'talent-member-02',
                memberName: 'Thành viên Backend',
                memberRole: 'TALENT',
                contributionPercentage: Number(member2Pct),
              },
              {
                memberUserId: 'talent-member-03',
                memberName: 'Thành viên Frontend',
                memberRole: 'TALENT',
                contributionPercentage: Number(member3Pct),
              },
            ],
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

  const totalPct = Number(leaderPct) + Number(member2Pct) + Number(member3Pct);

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

          <div className="form-field">
            <label htmlFor="pct-leader">% Trưởng nhóm (Leader)</label>
            <input
              id="pct-leader"
              type="number"
              min={0}
              max={100}
              value={leaderPct}
              onChange={(e) => setLeaderPct(Number(e.target.value))}
            />
          </div>

          <div className="form-field">
            <label htmlFor="pct-m2">% Thành viên 2</label>
            <input
              id="pct-m2"
              type="number"
              min={0}
              max={100}
              value={member2Pct}
              onChange={(e) => setMember2Pct(Number(e.target.value))}
            />
          </div>

          <div className="form-field">
            <label htmlFor="pct-m3">% Thành viên 3</label>
            <input
              id="pct-m3"
              type="number"
              min={0}
              max={100}
              value={member3Pct}
              onChange={(e) => setMember3Pct(Number(e.target.value))}
            />
          </div>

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
          <button type="submit" className="button-primary" disabled={busy || !milestoneId}>
            Chia quỹ 70% cho nhóm
          </button>
          <button
            type="button"
            className="button-success"
            disabled={busy || !milestoneId}
            onClick={() => void handleExecutePayouts()}
          >
            Thực thi chi trả ngân hàng
          </button>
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
