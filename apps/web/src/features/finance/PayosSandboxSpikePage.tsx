import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { UserRole } from '@labodc/shared-types';
import { useAuth } from '../../core/auth/AuthContext';
import { API_BASE } from '../../core/config/api';
import { TeamPayoutDistributionPanel } from './TeamPayoutDistributionPanel';
import { ProjectSettlementPanel } from './ProjectSettlementPanel';
import { FinancialClosureAndTransparencyPanel } from './FinancialClosureAndTransparencyPanel';

interface ProjectOption {
  id: string;
  code: string;
  title: string;
  status: string;
}

interface PayosOrderItem {
  id: string;
  orderCode: number;
  projectId: string;
  milestoneName: string;
  amount: number;
  paymentMode: string;
  status: 'PENDING_PAYMENT' | 'PAID' | 'FAILED' | 'CANCELLED';
  checkoutUrl: string;
  qrCode: string;
  signature: string;
  paidAt?: string | null;
}

interface MilestoneItem {
  id: string;
  projectId: string;
  title: string;
  description: string;
  amount: number;
  orderCode: number;
  status:
    | 'PLANNED'
    | 'ESCROW_PAID'
    | 'SUBMITTED'
    | 'ACCEPTED'
    | 'DISBURSED'
    | 'REFUNDED';
  deliverableUrl?: string | null;
  deliverableNote?: string | null;
  revisionCount?: number;
  lastRevisionNote?: string | null;
  refundReason?: string | null;
  isLatePayment?: boolean;
  labAdvanceStatus?: 'NONE' | 'ADVANCED' | 'RECOVERED';
  labAdvanceAmount?: number;
  labAdvanceNote?: string | null;
}

interface LedgerEntryItem {
  id: string;
  entryType: string;
  direction: 'CREDIT' | 'DEBIT';
  amount: number;
  beneficiaryRole: string;
  description: string;
  createdAt: string;
}

interface ProjectLedgerResponse {
  projectId: string;
  projectCode: string;
  projectStatus: string;
  escrowSummary: {
    totalEscrowDeposited: number;
    totalDisbursed: number;
    escrowBalance: number;
    currency: string;
  };
  milestones: MilestoneItem[];
  ledgerEntries: LedgerEntryItem[];
}

interface GlobalReconciliationSummary {
  totalMilestones: number;
  milestonesByStatus: {
    planned: number;
    escrowPaid: number;
    submitted: number;
    disbursed: number;
    refunded: number;
  };
  ledgerTotals: {
    totalEscrowDeposited: number;
    totalDisbursed702010: number;
    totalTeam70: number;
    totalMentor20: number;
    totalLab10: number;
    totalRemainderAbsorbedByLab: number;
    totalRefundedToEnterprise: number;
    totalEscrowHeldBalance: number;
    currency: string;
  };
  invariantHold: boolean;
}

interface DisputeItem {
  id: string;
  code: string;
  milestoneId: string;
  raisedByRole: string;
  reason: string;
  evidenceUrl: string | null;
  status:
    | 'OPEN'
    | 'RESOLVED_RELEASE_TO_TEAM'
    | 'RESOLVED_REFUND_TO_ENTERPRISE'
    | 'REJECTED';
  resolutionNote: string | null;
  createdAt: string;
}

const friendlyApiError = (message: string): string => {
  const normalized = message.replace(/^\d{3}:\s*/, '').trim();
  if (/internal server error/i.test(normalized)) {
    return 'Không thể xử lý yêu cầu trên máy chủ lúc này. Vui lòng thử lại sau.';
  }
  if (/fetch|network|failed/i.test(normalized)) {
    return 'Không thể kết nối dịch vụ. Vui lòng kiểm tra kết nối hoặc thử lại.';
  }
  return normalized || 'Không thể xử lý yêu cầu lúc này. Vui lòng thử lại.';
};

const milestoneStatusBadge = (status: MilestoneItem['status']) => {
  if (status === 'DISBURSED' || status === 'ACCEPTED') {
    return { label: 'Đã giải ngân 70/20/10', cls: 'badge-success' };
  }
  if (status === 'ESCROW_PAID') return { label: 'Đã nạp ký quỹ', cls: 'badge-info' };
  if (status === 'SUBMITTED') return { label: 'Đã nộp bàn giao', cls: 'badge-warning' };
  if (status === 'REFUNDED') return { label: 'Đã hoàn trả', cls: 'badge-danger' };
  return { label: 'Khởi tạo (PLANNED)', cls: 'badge-neutral' };
};

export const PayosSandboxSpikePage: React.FC = () => {
  const { user, accessToken } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const activeTab: 'ORDERS' | 'MILESTONES' | 'PAYOUT' | 'DISPUTES' | 'CLOSURE' =
    tabParam === 'escrow'
      ? 'MILESTONES'
      : tabParam === 'payout'
        ? 'PAYOUT'
        : tabParam === 'settlement' || tabParam === 'disputes'
          ? 'DISPUTES'
          : tabParam === 'closure'
            ? 'CLOSURE'
            : 'ORDERS';
  const setActiveTab = (
    next: 'ORDERS' | 'MILESTONES' | 'PAYOUT' | 'DISPUTES' | 'CLOSURE',
  ) => {
    setSearchParams({
      tab:
        next === 'MILESTONES'
          ? 'escrow'
          : next === 'PAYOUT'
            ? 'payout'
            : next === 'DISPUTES'
              ? 'settlement'
              : next === 'CLOSURE'
                ? 'closure'
                : 'payos',
    });
  };
  const isAdmin =
    user?.role === UserRole.LAB_ADMIN || user?.role === UserRole.SYSTEM_ADMIN;
  const canSubmitMilestoneDeliverable =
    user?.role === UserRole.TALENT ||
    user?.role === UserRole.TALENT_LEADER ||
    user?.role === UserRole.MENTOR ||
    user?.role === UserRole.LAB_ADMIN;
  const [busyAction, setBusyAction] = useState(false);
  const [projects, setProjects] = useState<ProjectOption[]>([]);
  const [orders, setOrders] = useState<PayosOrderItem[]>([]);
  const [projectId, setProjectId] = useState('');
  const [milestoneName, setMilestoneName] = useState('Đợt 1 - Khởi động dự án');
  const [linkedMilestoneId, setLinkedMilestoneId] = useState('');
  const [amount, setAmount] = useState(20000000);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [milestoneDesc, setMilestoneDesc] = useState(
    'Hoàn thành bàn giao gói sản phẩm và tài liệu nghiệm thu cột mốc.',
  );
  const [deliverableUrl, setDeliverableUrl] = useState(
    'https://github.com/thong-hdhs/labodc-system/releases/tag/v1.0',
  );
  const [deliverableNote, setDeliverableNote] = useState(
    'Đã hoàn tất mã nguồn, tài liệu hướng dẫn và kiểm thử.',
  );
  const [revisionOrRefundNote, setRevisionOrRefundNote] = useState(
    'Bổ sung tài liệu hướng dẫn hoặc hoàn trả ký quỹ do điều chỉnh kế hoạch.',
  );

  const [ledgerData, setLedgerData] = useState<ProjectLedgerResponse | null>(null);
  const [reconciliationSummary, setReconciliationSummary] =
    useState<GlobalReconciliationSummary | null>(null);

  // State cho Tranh chấp tài chính (Disputes)
  const [disputes, setDisputes] = useState<DisputeItem[]>([]);
  const [disputeMilestoneId, setDisputeMilestoneId] = useState('');
  const [disputeReason, setDisputeReason] = useState('');
  const [disputeEvidenceUrl, setDisputeEvidenceUrl] = useState('');
  const [resolutionNote, setResolutionNote] = useState(
    'Lab đã rà soát bằng chứng bàn giao và ra quyết định phân xử cuối cùng.',
  );

  const loadProjects = async () => {
    if (!accessToken || !user) return;
    const url =
      user.role === UserRole.ENTERPRISE
        ? `${API_BASE}/projects/proposals/me`
        : `${API_BASE}/lab-admin/proposals`;
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (res.ok) {
      const list: ProjectOption[] = await res.json();
      setProjects(list);
      if (list.length > 0 && !projectId) {
        setProjectId(list[0].id);
      }
    }
  };

  const loadOrders = async () => {
    if (!accessToken) return;
    const res = await fetch(`${API_BASE}/payments/orders`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (res.ok) {
      setOrders(await res.json());
    }
  };

  const loadProjectLedger = async (targetProjectId = projectId) => {
    if (!accessToken || !targetProjectId) return;
    const res = await fetch(`${API_BASE}/payments/projects/${targetProjectId}/ledger`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (res.ok) {
      const data: ProjectLedgerResponse = await res.json();
      setLedgerData(data);
      if (data.milestones.length > 0 && !disputeMilestoneId) {
        setDisputeMilestoneId(data.milestones[0].id);
      }
    } else {
      setLedgerData(null);
    }
  };

  const loadDisputes = async (targetProjectId = projectId) => {
    if (!accessToken || !targetProjectId) return;
    const res = await fetch(`${API_BASE}/payments/projects/${targetProjectId}/disputes`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (res.ok) {
      setDisputes(await res.json());
    } else {
      setDisputes([]);
    }
  };

  const loadGlobalReconciliation = async () => {
    if (!accessToken || !isAdmin) return;
    const res = await fetch(`${API_BASE}/payments/reconciliation/summary`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (res.ok) {
      setReconciliationSummary(await res.json());
    }
  };

  useEffect(() => {
    void loadProjects();
    void loadOrders();
    if (isAdmin) {
      void loadGlobalReconciliation();
    }
  }, [accessToken, isAdmin]);

  // Xử lý khi PayOS chuyển hướng khách hàng quay về với ?status=return|cancel&orderCode=...
  useEffect(() => {
    const returnStatus = searchParams.get('status');
    const returnedOrderCode = searchParams.get('orderCode');
    if (!returnStatus) return;
    if (returnStatus === 'cancel') {
      setErrorMsg(
        `Giao dịch PayOS${returnedOrderCode ? ` #${returnedOrderCode}` : ''} đã bị hủy bởi người dùng.`,
      );
      return;
    }
    if (returnStatus === 'return' && returnedOrderCode) {
      const codeNum = Number(returnedOrderCode);
      if (Number.isSafeInteger(codeNum) && codeNum > 0) {
        void fetch(`${API_BASE}/payments/orders/${codeNum}/return-check`)
          .then((r) => (r.ok ? r.json() : null))
          .then((info: { status?: string; message?: string } | null) => {
            if (info?.message) {
              setStatusMsg(
                `Kết quả quay về từ PayOS (Đơn #${codeNum} — ${info.status}): ${info.message}`,
              );
            }
          })
          .catch(() => {});
      }
    }
  }, [searchParams]);

  useEffect(() => {
    setStatusMsg(null);
    setErrorMsg(null);
    setLinkedMilestoneId('');
    if (accessToken && projectId) {
      void loadProjectLedger(projectId);
      void loadDisputes(projectId);
    }
  }, [accessToken, projectId]);

  useEffect(() => {
    setStatusMsg(null);
    setErrorMsg(null);
  }, [activeTab]);

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    setErrorMsg(null);

    try {
      const res = await fetch(`${API_BASE}/payments/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          projectId,
          milestoneId: linkedMilestoneId || null,
          milestoneName,
          amount: Number(amount),
        }),
      });

      const body = await res.json();
      if (!res.ok) {
        throw new Error(body.message || 'Không thể tạo lệnh thanh toán PayOS.');
      }

      setStatusMsg(
        `Đã tạo lệnh PayOS #${body.orderCode} (${body.paymentMode}) trị giá ${Number(
          amount,
        ).toLocaleString('vi-VN')} VNĐ.`,
      );
      await loadOrders();
    } catch (err) {
      setErrorMsg(
        friendlyApiError(err instanceof Error ? err.message : 'Lỗi kết nối.'),
      );
    }
  };

  const handleSimulateWebhook = async (orderCode: number) => {
    setStatusMsg(null);
    setErrorMsg(null);
    setBusyAction(true);
    try {
      const res = await fetch(
        `${API_BASE}/payments/orders/${orderCode}/simulate-signed-webhook`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ reference: `FT${Date.now().toString().slice(-9)}` }),
        },
      );

      const body = await res.json();
      if (!res.ok) {
        setErrorMsg(friendlyApiError(body.message || 'Gửi Webhook thất bại.'));
        return;
      }

      setStatusMsg(
        body.idempotentReplay
          ? `Đơn #${orderCode} đã thanh toán trước đó (chống ghi nhận trùng thành công).`
          : `Xác nhận thanh toán thành công: Đơn #${orderCode} chuyển sang ${body.orderStatus}.`,
      );
      await loadOrders();
      if (projectId) await loadProjectLedger(projectId);
    } catch (err) {
      setErrorMsg(friendlyApiError(err instanceof Error ? err.message : 'Lỗi kết nối.'));
    } finally {
      setBusyAction(false);
    }
  };

  const handleReturnCheck = async (orderCode: number) => {
    setStatusMsg(null);
    setErrorMsg(null);
    setBusyAction(true);
    try {
      const res = await fetch(`${API_BASE}/payments/orders/${orderCode}/return-check`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const body = await res.json();
      if (!res.ok) {
        setErrorMsg(friendlyApiError(body.message || 'Kiểm tra trạng thái đơn thất bại.'));
        return;
      }
      setStatusMsg(
        `Kiểm tra đơn #${orderCode}: Trạng thái hiện tại là ${body.status} (${body.message || 'Hợp lệ'}).`,
      );
    } catch (err) {
      setErrorMsg(friendlyApiError(err instanceof Error ? err.message : 'Lỗi kết nối.'));
    } finally {
      setBusyAction(false);
    }
  };

  const handleCreateMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    setErrorMsg(null);

    const res = await fetch(`${API_BASE}/payments/milestones`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        projectId,
        title: milestoneName,
        description: milestoneDesc,
        amount: Number(amount),
      }),
    });

    const body = await res.json();
    if (!res.ok) {
      setErrorMsg(friendlyApiError(body.message || 'Không thể tạo cột mốc ký quỹ.'));
      return;
    }

    setStatusMsg(`Đã khởi tạo cột mốc ký quỹ "${body.title}".`);
    await loadProjectLedger(projectId);
    await loadGlobalReconciliation();
    setActiveTab('MILESTONES');
  };

  const handleMilestoneAction = async (
    milestoneId: string,
    endpoint: string,
    payload: Record<string, unknown>,
    successText: string,
  ) => {
    setStatusMsg(null);
    setErrorMsg(null);
    const res = await fetch(`${API_BASE}/payments/milestones/${milestoneId}/${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(payload),
    });
    const body = await res.json();
    if (!res.ok) {
      setErrorMsg(friendlyApiError(body.message || 'Thao tác thất bại.'));
      return;
    }
    setStatusMsg(successText);
    await loadProjectLedger(projectId);
    await loadGlobalReconciliation();
  };

  const handleRaiseDispute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectId || !disputeMilestoneId) return;
    setStatusMsg(null);
    setErrorMsg(null);
    const res = await fetch(`${API_BASE}/payments/disputes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        projectId,
        milestoneId: disputeMilestoneId,
        reason: disputeReason,
        evidenceUrl: disputeEvidenceUrl.trim() || undefined,
      }),
    });
    const body = await res.json();
    if (!res.ok) {
      setErrorMsg(friendlyApiError(body.message || 'Gửi yêu cầu tranh chấp thất bại.'));
      return;
    }
    setStatusMsg(`Đã tạo hồ sơ tranh chấp ${body.code} chờ Lab phân xử.`);
    setDisputeReason('');
    setDisputeEvidenceUrl('');
    await loadDisputes(projectId);
  };

  const handleResolveDispute = async (
    disputeId: string,
    decision:
      | 'RESOLVED_RELEASE_TO_TEAM'
      | 'RESOLVED_REFUND_TO_ENTERPRISE'
      | 'REJECTED',
  ) => {
    setStatusMsg(null);
    setErrorMsg(null);
    const res = await fetch(`${API_BASE}/payments/disputes/${disputeId}/resolve`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        decision,
        resolutionNote: resolutionNote.trim() || 'Lab Admin đã ra quyết định xử lý tranh chấp.',
      }),
    });
    const body = await res.json();
    if (!res.ok) {
      setErrorMsg(friendlyApiError(body.message || 'Không thể xử lý tranh chấp.'));
      return;
    }
    setStatusMsg(`Đã phân xử tranh chấp ${body.code} với quyết định: ${body.status}.`);
    await loadDisputes(projectId);
    await loadProjectLedger(projectId);
    await loadGlobalReconciliation();
  };

  const milestones = ledgerData?.milestones ?? [];

  return (
    <main className="page-stack">
      <header className="page-header">
        <div>
          <p className="eyebrow">Tài chính &amp; Ký quỹ Escrow</p>
          <h1>Quản lý thanh toán &amp; giải ngân</h1>
        </div>
        <div className="header-actions">
          <button
            type="button"
            className="button-secondary"
            onClick={() => {
              void loadOrders();
              void loadProjectLedger(projectId);
              void loadGlobalReconciliation();
              void loadDisputes(projectId);
            }}
          >
            Làm mới dữ liệu
          </button>
        </div>
      </header>

      <section className="item-card item-card-subtle">
        <div className="inline-control-row">
          <div className="form-field">
            <label htmlFor="finance-project-select">Chọn dự án làm việc</label>
            {projects.length > 0 ? (
              <select
                id="finance-project-select"
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.code} — {p.title} ({p.status})
                  </option>
                ))}
              </select>
            ) : (
              <p className="field-helper">Chưa có dự án nào khả dụng.</p>
            )}
          </div>
        </div>
      </section>

      {ledgerData && (
        <div className="dash-kpi-grid">
          <div className="dash-kpi-card accent-blue">
            <span className="dash-kpi-label">Tổng nạp ký quỹ dự án</span>
            <strong className="dash-kpi-value">
              {ledgerData.escrowSummary.totalEscrowDeposited.toLocaleString('vi-VN')} đ
            </strong>
            <span className="dash-kpi-sub">Dự án: {ledgerData.projectCode}</span>
          </div>
          <div className="dash-kpi-card accent-green">
            <span className="dash-kpi-label">Đã giải ngân 70/20/10</span>
            <strong className="dash-kpi-value">
              {ledgerData.escrowSummary.totalDisbursed.toLocaleString('vi-VN')} đ
            </strong>
            <span className="dash-kpi-sub">Số cột mốc: {milestones.length}</span>
          </div>
          <div className="dash-kpi-card accent-coral">
            <span className="dash-kpi-label">Số dư đang tạm giữ</span>
            <strong className="dash-kpi-value">
              {ledgerData.escrowSummary.escrowBalance.toLocaleString('vi-VN')} đ
            </strong>
            <span className="dash-kpi-sub">Trạng thái: {ledgerData.projectStatus}</span>
          </div>
          {reconciliationSummary && (
            <div className="dash-kpi-card accent-warn">
              <span className="dash-kpi-label">Đối soát toàn hệ thống</span>
              <strong className="dash-kpi-value">
                {reconciliationSummary.invariantHold ? 'Cân bằng 100%' : 'Cần kiểm tra'}
              </strong>
              <span className="dash-kpi-sub">
                Quỹ Lab 10%: {reconciliationSummary.ledgerTotals.totalLab10.toLocaleString('vi-VN')} đ
              </span>
            </div>
          )}
        </div>
      )}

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

      {activeTab === 'ORDERS' && (
        <>
          <div className="card-grid-2">
            <form onSubmit={handleCreateOrder} className="section-card">
              <div className="section-card-header">
                <h2>Tạo lệnh thanh toán PayOS</h2>
              </div>
              <div className="form-grid">
                {milestones.length > 0 && (
                  <div className="form-field form-field-full">
                    <label htmlFor="ord-link-ms">Gắn với cột mốc ký quỹ (tùy chọn)</label>
                    <select
                      id="ord-link-ms"
                      value={linkedMilestoneId}
                      onChange={(e) => {
                        const msId = e.target.value;
                        setLinkedMilestoneId(msId);
                        const found = milestones.find((m) => m.id === msId);
                        if (found) {
                          setMilestoneName(found.title);
                          setAmount(found.amount);
                        }
                      }}
                    >
                      <option value="">-- Nhập thủ công / Không gắn cột mốc --</option>
                      {milestones.map((m) => {
                        const isPayable = m.status === 'PLANNED';
                        return (
                          <option key={m.id} value={m.id} disabled={!isPayable}>
                            {m.title} — {m.amount.toLocaleString('vi-VN')} VNĐ ({isPayable ? 'Chờ nạp ký quỹ' : `Đã xử lý: ${m.status}`})
                          </option>
                        );
                      })}
                    </select>
                  </div>
                )}
                <div className="form-field form-field-full">
                  <label htmlFor="ord-ms-name">Tên đợt thanh toán / Cột mốc *</label>
                  <input
                    id="ord-ms-name"
                    type="text"
                    required
                    value={milestoneName}
                    onChange={(e) => setMilestoneName(e.target.value)}
                  />
                </div>
                <div className="form-field form-field-full">
                  <label htmlFor="ord-amount">Số tiền (VNĐ) *</label>
                  <input
                    id="ord-amount"
                    type="number"
                    required
                    min={10000}
                    step={10000}
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                  />
                </div>
              </div>
              <div className="action-bar">
                <button type="submit" className="button button-primary">
                  Tạo mã thanh toán PayOS
                </button>
              </div>
            </form>

            <form onSubmit={handleCreateMilestone} className="section-card">
              <div className="section-card-header">
                <h2>Khởi tạo cột mốc ký quỹ Escrow</h2>
              </div>
              <div className="form-grid">
                <div className="form-field form-field-full">
                  <label htmlFor="ms-title">Tên cột mốc *</label>
                  <input
                    id="ms-title"
                    type="text"
                    required
                    value={milestoneName}
                    onChange={(e) => setMilestoneName(e.target.value)}
                  />
                </div>
                <div className="form-field form-field-full">
                  <label htmlFor="ms-desc">Mô tả hạng mục nghiệm thu *</label>
                  <input
                    id="ms-desc"
                    type="text"
                    required
                    value={milestoneDesc}
                    onChange={(e) => setMilestoneDesc(e.target.value)}
                  />
                </div>
              </div>
              <div className="action-bar">
                <button type="submit" className="button-success">
                  Tạo cột mốc ký quỹ ({Number(amount).toLocaleString('vi-VN')} VNĐ)
                </button>
              </div>
            </form>
          </div>

          {(() => {
            const projectOrders = projectId
              ? orders.filter((ord) => ord.projectId === projectId)
              : orders;
            return (
          <section className="section-card">
            <div className="section-card-header">
              <h2>Danh sách đơn thanh toán PayOS ({projectOrders.length})</h2>
            </div>

            {projectOrders.length === 0 ? (
              <div className="compact-empty">Dự án này chưa có đơn thanh toán PayOS nào.</div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Mã đơn</th>
                      <th>Nội dung</th>
                      <th>Số tiền</th>
                      <th>Chế độ</th>
                      <th>Trạng thái</th>
                      <th>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {projectOrders.map((ord) => (
                      <tr key={ord.id}>
                        <td className="mono-code">#{ord.orderCode}</td>
                        <td>
                          <strong>{ord.milestoneName}</strong>
                        </td>
                        <td className="tnum">{ord.amount.toLocaleString('vi-VN')} VNĐ</td>
                        <td>{ord.paymentMode}</td>
                        <td>
                          <span
                            className={`status-badge ${
                              ord.status === 'PAID'
                                ? 'badge-success'
                                : ord.status === 'PENDING_PAYMENT'
                                  ? 'badge-warning'
                                  : 'badge-danger'
                            }`}
                          >
                            {ord.status}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                            {ord.status !== 'PAID' && ord.checkoutUrl && (
                              <a
                                href={ord.checkoutUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="button button-primary button-sm"
                              >
                                Mở cổng thanh toán PayOS
                              </a>
                            )}
                            {ord.status !== 'PAID' && ord.paymentMode === 'SANDBOX' && (
                              <button
                                type="button"
                                className="button button-success button-sm"
                                disabled={busyAction}
                                onClick={() => void handleSimulateWebhook(ord.orderCode)}
                              >
                                Giả lập Webhook PAID (Sandbox)
                              </button>
                            )}
                            <button
                              type="button"
                              className="button button-outline button-sm"
                              disabled={busyAction}
                              onClick={() => void handleReturnCheck(ord.orderCode)}
                            >
                              Kiểm tra đơn
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
            );
          })()}
        </>
      )}

      {activeTab === 'MILESTONES' && (
        <>
          <section className="section-card">
            <div className="section-card-header">
              <h2>Quản lý cột mốc ký quỹ &amp; nghiệm thu</h2>
            </div>

            <div className="form-grid" style={{ marginBottom: 20 }}>
              <div className="form-field">
                <label htmlFor="deliv-url">Đường dẫn sản phẩm bàn giao (URL)</label>
                <input
                  id="deliv-url"
                  type="url"
                  value={deliverableUrl}
                  onChange={(e) => setDeliverableUrl(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label htmlFor="deliv-note">Ghi chú bàn giao</label>
                <input
                  id="deliv-note"
                  type="text"
                  value={deliverableNote}
                  onChange={(e) => setDeliverableNote(e.target.value)}
                />
              </div>
              <div className="form-field form-field-full">
                <label htmlFor="rev-refund-note">
                  Lý do yêu cầu sửa lại bàn giao hoặc hoàn trả ký quỹ
                </label>
                <input
                  id="rev-refund-note"
                  type="text"
                  value={revisionOrRefundNote}
                  onChange={(e) => setRevisionOrRefundNote(e.target.value)}
                />
              </div>
            </div>

            {(user?.role === UserRole.LAB_ADMIN || user?.role === UserRole.SYSTEM_ADMIN) && (() => {
              const advancedMilestones = milestones.filter((m) => m.labAdvanceStatus === 'ADVANCED');
              const recoveredMilestones = milestones.filter((m) => m.labAdvanceStatus === 'RECOVERED');
              const plannedMilestones = milestones.filter((m) => m.status === 'PLANNED');
              const totalAdvancedVnd = advancedMilestones.reduce(
                (sum, m) => sum + (m.labAdvanceAmount ?? m.amount),
                0,
              );
              return (
                <div
                  style={{
                    marginBottom: 18,
                    padding: '14px 16px',
                    borderRadius: 12,
                    background: '#fffaf0',
                    border: '1px solid #f0dfb4',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                    <div>
                      <strong style={{ fontSize: 15, color: '#7a4f01' }}>
                        Quản trị Quỹ Lai (Hybrid Fund — Lab Tạm ứng &amp; Thu hồi)
                      </strong>
                      <p className="field-helper" style={{ margin: '2px 0 0' }}>
                        Hỗ trợ ứng trước phụ cấp cho nhóm sinh viên khi Doanh nghiệp chậm thanh toán ký quỹ và thu hồi khi Doanh nghiệp tất toán.
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', fontSize: 13 }}>
                      <span className="status-badge badge-warn">
                        Đang tạm ứng: {advancedMilestones.length} mốc ({totalAdvancedVnd.toLocaleString('vi-VN')} đ)
                      </span>
                      <span className="status-badge badge-success">
                        Đã thu hồi: {recoveredMilestones.length} mốc
                      </span>
                      <span className="status-badge badge-info">
                        Chờ ký quỹ: {plannedMilestones.length} mốc
                      </span>
                    </div>
                  </div>
                </div>
              );
            })()}

            {milestones.length === 0 ? (
              <div className="compact-empty">
                Dự án chưa có cột mốc ký quỹ nào. Vui lòng khởi tạo cột mốc ở mục Thanh toán PayOS.
              </div>
            ) : (
              <div className="item-list">
                {milestones.map((ms) => {
                  const badge = milestoneStatusBadge(ms.status);
                  return (
                    <article key={ms.id} className="item-card item-card-subtle">
                      <div className="item-card-head">
                        <div>
                          <h3 className="item-card-title">{ms.title}</h3>
                          <div className="item-card-meta">
                            <span className="tnum">
                              Giá trị: <strong>{ms.amount.toLocaleString('vi-VN')} VNĐ</strong>
                            </span>
                            <span className="mono-code">Order #{ms.orderCode}</span>
                            {typeof ms.revisionCount === 'number' && ms.revisionCount > 0 && (
                              <span>Số lần sửa: {ms.revisionCount}</span>
                            )}
                          </div>
                        </div>
                        <span className={`status-badge ${badge.cls}`}>{badge.label}</span>
                      </div>

                      <p style={{ margin: 0 }}>{ms.description}</p>
                      {ms.deliverableUrl && (
                        <p style={{ margin: 0, fontSize: 13 }}>
                          Sản phẩm bàn giao:{' '}
                          <a href={ms.deliverableUrl} target="_blank" rel="noreferrer">
                            {ms.deliverableUrl}
                          </a>
                        </p>
                      )}
                      {ms.lastRevisionNote && (
                        <div className="alert alert-warning" style={{ marginBottom: 0 }}>
                          <strong>Yêu cầu chỉnh sửa:</strong> {ms.lastRevisionNote}
                        </div>
                      )}
                      {ms.refundReason && (
                        <div className="alert alert-danger alert-error" style={{ marginBottom: 0 }}>
                          <strong>Lý do hoàn trả:</strong> {ms.refundReason}
                        </div>
                      )}
                      {ms.labAdvanceStatus === 'ADVANCED' && (
                        <div className="alert alert-warning" style={{ marginBottom: 0 }}>
                          <strong>Tạm ứng Quỹ Lab (Hybrid Fund):</strong> Doanh nghiệp chậm thanh toán — Lab đã tạm ứng{' '}
                          {(ms.labAdvanceAmount ?? ms.amount).toLocaleString('vi-VN')} VNĐ để đảm bảo phụ cấp đúng hạn.
                          {ms.labAdvanceNote ? ` (${ms.labAdvanceNote})` : ''}
                        </div>
                      )}
                      {ms.labAdvanceStatus === 'RECOVERED' && (
                        <div className="alert alert-success" style={{ marginBottom: 0 }}>
                          <strong>Đã thu hồi tạm ứng Quỹ Lab:</strong> Doanh nghiệp đã hoàn tất thanh toán bù cho cột mốc trễ hạn.
                        </div>
                      )}

                      <div className="action-bar" style={{ marginTop: 4 }}>
                        {ms.status === 'PLANNED' && (
                          <>
                            {isAdmin && (
                              <>
                                <button
                                  type="button"
                                  className="button-primary button-sm"
                                  disabled={busyAction}
                                  onClick={() =>
                                    void handleMilestoneAction(
                                      ms.id,
                                      'confirm-escrow',
                                      { note: 'Xác nhận nạp tiền ký quỹ cột mốc vào Sổ cái.' },
                                      `Đã xác nhận ký quỹ cột mốc "${ms.title}".`,
                                    )
                                  }
                                >
                                  Xác nhận nạp ký quỹ
                                </button>
                                <button
                                  type="button"
                                  className="button-secondary button-sm"
                                  disabled={busyAction}
                                  onClick={() =>
                                    void handleMilestoneAction(
                                      ms.id,
                                      'sync-payos-webhook',
                                      { reference: 'FT-WEBHOOK-SYNC' },
                                      `Đã đối soát Webhook PayOS cho cột mốc "${ms.title}".`,
                                    )
                                  }
                                >
                                  Đối soát Webhook PayOS
                                </button>
                                <button
                                  type="button"
                                  className="button-warning button-sm"
                                  disabled={busyAction}
                                  onClick={() =>
                                    void handleMilestoneAction(
                                      ms.id,
                                      'lab-advance',
                                      {
                                        reasonNote:
                                          revisionOrRefundNote.trim().length >= 10
                                            ? revisionOrRefundNote.trim()
                                            : 'Doanh nghiệp chậm thanh toán, Lab tạm ứng hỗ trợ phụ cấp đúng hạn.',
                                      },
                                      `Đã cấp tạm ứng Quỹ Lab (Hybrid Fund) cho cột mốc "${ms.title}".`,
                                    )
                                  }
                                >
                                  Tạm ứng Quỹ Lab (Hybrid)
                                </button>
                              </>
                            )}
                            {!isAdmin && (
                              <button
                                type="button"
                                className="button-primary button-sm"
                                onClick={() => {
                                  setLinkedMilestoneId(ms.id);
                                  setMilestoneName(ms.title);
                                  setAmount(ms.amount);
                                  setActiveTab('ORDERS');
                                }}
                              >
                                Thanh toán PayOS cho cột mốc này
                              </button>
                            )}
                          </>
                        )}

                        {isAdmin && ms.labAdvanceStatus === 'ADVANCED' && (
                          <button
                            type="button"
                            className="button-success button-sm"
                            disabled={busyAction}
                            onClick={() =>
                              void handleMilestoneAction(
                                ms.id,
                                'recover-lab-advance',
                                { note: 'Doanh nghiệp thanh toán bù, thu hồi khoản tạm ứng về Quỹ Lab.' },
                                `Đã thu hồi tạm ứng Quỹ Lab cho cột mốc "${ms.title}".`,
                              )
                            }
                          >
                            Thu hồi tạm ứng Quỹ Lab
                          </button>
                        )}

                        {ms.status === 'ESCROW_PAID' && (
                          <>
                            {canSubmitMilestoneDeliverable && (
                              <button
                                type="button"
                                className="button-primary button-sm"
                                disabled={busyAction}
                                onClick={() =>
                                  void handleMilestoneAction(
                                    ms.id,
                                    'submit-deliverable',
                                    { deliverableUrl, deliverableNote },
                                    `Đã nộp sản phẩm bàn giao cho cột mốc "${ms.title}".`,
                                  )
                                }
                              >
                                Nộp bàn giao cột mốc
                              </button>
                            )}
                            {ms.labAdvanceStatus !== 'ADVANCED' && (
                              <button
                                type="button"
                                className="button-danger button-sm"
                                disabled={busyAction}
                                onClick={() =>
                                  void handleMilestoneAction(
                                    ms.id,
                                    'refund-escrow',
                                    { refundReason: revisionOrRefundNote },
                                    `Đã hoàn trả 100% ký quỹ cột mốc "${ms.title}".`,
                                  )
                                }
                              >
                                Hoàn trả ký quỹ 100%
                              </button>
                            )}
                          </>
                        )}

                        {ms.status === 'SUBMITTED' && (
                          <>
                            <button
                              type="button"
                              className="button-success button-sm"
                              onClick={() =>
                                void handleMilestoneAction(
                                  ms.id,
                                  'accept-and-split',
                                  {
                                    reviewNote:
                                      'Nghiệm thu đạt yêu cầu và giải ngân tự động 70/20/10.',
                                    markProjectCompleted: false,
                                  },
                                  `Đã nghiệm thu & chia tự động 70/20/10 cho cột mốc "${ms.title}".`,
                                )
                              }
                            >
                              Nghiệm thu &amp; Chia 70/20/10
                            </button>
                            <button
                              type="button"
                              className="button-primary button-sm"
                              onClick={() =>
                                void handleMilestoneAction(
                                  ms.id,
                                  'accept-and-split',
                                  {
                                    reviewNote:
                                      'Nghiệm thu đợt cuối & hoàn tất toàn bộ dự án.',
                                    markProjectCompleted: true,
                                  },
                                  `Đã nghiệm thu, chia 70/20/10 và đánh dấu Hoàn thành dự án.`,
                                )
                              }
                            >
                              Nghiệm thu &amp; Hoàn thành dự án
                            </button>
                            <button
                              type="button"
                              className="button-warning button-sm"
                              onClick={() =>
                                void handleMilestoneAction(
                                  ms.id,
                                  'request-revision',
                                  { revisionNote: revisionOrRefundNote },
                                  `Đã yêu cầu sửa lại bàn giao cho cột mốc "${ms.title}".`,
                                )
                              }
                            >
                              Yêu cầu sửa lại
                            </button>
                          </>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {ledgerData && ledgerData.ledgerEntries.length > 0 && (
              <div style={{ marginTop: 24 }}>
                <h3>Sổ cái giao dịch dự án ({ledgerData.ledgerEntries.length} bút toán)</h3>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Loại bút toán</th>
                        <th>Chiều</th>
                        <th>Đối tượng thụ hưởng</th>
                        <th>Số tiền</th>
                        <th>Mô tả</th>
                        <th>Thời gian</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ledgerData.ledgerEntries.map((entry) => (
                        <tr key={entry.id}>
                          <td className="mono-code">{entry.entryType}</td>
                          <td>
                            <span
                              className={`status-badge ${
                                entry.direction === 'CREDIT' ? 'badge-success' : 'badge-warning'
                              }`}
                            >
                              {entry.direction}
                            </span>
                          </td>
                          <td>{entry.beneficiaryRole}</td>
                          <td className="tnum">
                            <strong>{entry.amount.toLocaleString('vi-VN')} VNĐ</strong>
                          </td>
                          <td>{entry.description}</td>
                          <td className="tnum">
                            {new Date(entry.createdAt).toLocaleString('vi-VN')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>

          <TeamPayoutDistributionPanel
            projectId={projectId}
            milestones={milestones.map((m) => ({
              id: m.id,
              title: m.title,
              amount: m.amount,
              status: m.status,
            }))}
            onRefreshLedger={async () => {
              await loadProjectLedger(projectId);
              await loadGlobalReconciliation();
            }}
          />
        </>
      )}

      {activeTab === 'PAYOUT' && (
        <>
          <TeamPayoutDistributionPanel
            projectId={projectId}
            milestones={milestones.map((m) => ({
              id: m.id,
              title: m.title,
              amount: m.amount,
              status: m.status,
            }))}
            onRefreshLedger={async () => {
              await loadProjectLedger(projectId);
              await loadGlobalReconciliation();
            }}
          />
          <ProjectSettlementPanel defaultProjectId={projectId} />
        </>
      )}

      {activeTab === 'DISPUTES' && (
        <>
          <section className="section-card">
            <div className="section-card-header">
              <h2>Khiếu nại &amp; Tranh chấp tài chính</h2>
            </div>

            {user?.role !== UserRole.LAB_ADMIN && user?.role !== UserRole.SYSTEM_ADMIN && (
              <form
                onSubmit={handleRaiseDispute}
                style={{ border: 0, boxShadow: 'none', padding: 0, marginBottom: 20 }}
              >
                <div className="form-grid">
                  <div className="form-field">
                    <label htmlFor="disp-ms">Chọn cột mốc liên quan *</label>
                    <select
                      id="disp-ms"
                      value={disputeMilestoneId}
                      onChange={(e) => setDisputeMilestoneId(e.target.value)}
                      required
                    >
                      <option value="">-- Chọn cột mốc --</option>
                      {milestones.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.title} ({m.amount.toLocaleString('vi-VN')} VNĐ — {m.status})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-field">
                    <label htmlFor="disp-ev">Liên kết bằng chứng (tùy chọn)</label>
                    <input
                      id="disp-ev"
                      type="url"
                      value={disputeEvidenceUrl}
                      onChange={(e) => setDisputeEvidenceUrl(e.target.value)}
                      placeholder="https://..."
                    />
                  </div>

                  <div className="form-field form-field-full">
                    <label htmlFor="disp-reason">Nội dung khiếu nại / tranh chấp *</label>
                    <textarea
                      id="disp-reason"
                      rows={2}
                      required
                      minLength={10}
                      value={disputeReason}
                      onChange={(e) => setDisputeReason(e.target.value)}
                      placeholder="Mô tả rõ bất đồng về bàn giao, tiến độ hoặc thanh toán..."
                    />
                  </div>
                </div>

                <div className="action-bar">
                  <button
                    type="submit"
                    className="button-danger"
                    disabled={!disputeMilestoneId}
                  >
                    Gửi khiếu nại lên Lab
                  </button>
                </div>
              </form>
            )}

            {isAdmin && disputes.length > 0 && (
              <div className="form-field" style={{ maxWidth: 640, marginBottom: 16 }}>
                <label htmlFor="disp-resolve-note">Kết luận phân xử của Lab Admin</label>
                <input
                  id="disp-resolve-note"
                  type="text"
                  value={resolutionNote}
                  onChange={(e) => setResolutionNote(e.target.value)}
                />
              </div>
            )}

            {disputes.length === 0 ? (
              <div className="compact-empty">
                Dự án chưa ghi nhận khiếu nại tài chính nào.
              </div>
            ) : (
              <div className="item-list">
                {disputes.map((d) => (
                  <article key={d.id} className="item-card item-card-subtle">
                    <div className="item-card-head">
                      <div>
                        <h3 className="item-card-title">{d.code}</h3>
                        <div className="item-card-meta">
                          <span>Bên gửi: {d.raisedByRole}</span>
                          <span className="tnum">
                            {new Date(d.createdAt).toLocaleString('vi-VN')}
                          </span>
                        </div>
                      </div>
                      <span
                        className={`status-badge ${
                          d.status === 'OPEN'
                            ? 'badge-warning'
                            : d.status === 'REJECTED'
                              ? 'badge-danger'
                              : 'badge-success'
                        }`}
                      >
                        {d.status}
                      </span>
                    </div>

                    <p style={{ margin: 0 }}>{d.reason}</p>
                    {d.resolutionNote && (
                      <div className="alert alert-info" style={{ marginBottom: 0 }}>
                        <strong>Quyết định phân xử:</strong> {d.resolutionNote}
                      </div>
                    )}

                    {isAdmin && d.status === 'OPEN' && (
                      <div className="action-bar" style={{ marginTop: 4 }}>
                        <button
                          type="button"
                          className="button-success button-sm"
                          onClick={() =>
                            void handleResolveDispute(d.id, 'RESOLVED_RELEASE_TO_TEAM')
                          }
                        >
                          Giải ngân cho Nhóm 70/20/10
                        </button>
                        <button
                          type="button"
                          className="button-warning button-sm"
                          onClick={() =>
                            void handleResolveDispute(d.id, 'RESOLVED_REFUND_TO_ENTERPRISE')
                          }
                        >
                          Hoàn tiền Doanh nghiệp
                        </button>
                        <button
                          type="button"
                          className="button-danger button-sm"
                          onClick={() => void handleResolveDispute(d.id, 'REJECTED')}
                        >
                          Bác bỏ khiếu nại
                        </button>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>

          <ProjectSettlementPanel defaultProjectId={projectId} />
        </>
      )}

      {activeTab === 'CLOSURE' && (
        <>
          {reconciliationSummary && (
            <section className="section-card">
              <div className="section-card-header">
                <h2>Đối soát sổ cái toàn hệ thống</h2>
              </div>
              <div className="kpi-grid">
                <div className="kpi-card">
                  <span className="kpi-label">Tổng nạp ký quỹ hệ thống</span>
                  <strong className="kpi-value">
                    {reconciliationSummary.ledgerTotals.totalEscrowDeposited.toLocaleString(
                      'vi-VN',
                    )}{' '}
                    đ
                  </strong>
                  <span className="kpi-meta">
                    Tổng cột mốc: {reconciliationSummary.totalMilestones}
                  </span>
                </div>
                <div className="kpi-card">
                  <span className="kpi-label">70% Sinh viên đã giải ngân</span>
                  <strong className="kpi-value">
                    {reconciliationSummary.ledgerTotals.totalTeam70.toLocaleString('vi-VN')} đ
                  </strong>
                  <span className="kpi-meta">
                    Đã giải ngân: {reconciliationSummary.milestonesByStatus.disbursed} mốc
                  </span>
                </div>
                <div className="kpi-card">
                  <span className="kpi-label">20% Mentor đã giải ngân</span>
                  <strong className="kpi-value">
                    {reconciliationSummary.ledgerTotals.totalMentor20.toLocaleString('vi-VN')} đ
                  </strong>
                  <span className="kpi-meta">
                    Đang giữ: {reconciliationSummary.ledgerTotals.totalEscrowHeldBalance.toLocaleString('vi-VN')} đ
                  </span>
                </div>
                <div className="kpi-card">
                  <span className="kpi-label">10% Quỹ vận hành Lab</span>
                  <strong className="kpi-value">
                    {reconciliationSummary.ledgerTotals.totalLab10.toLocaleString('vi-VN')} đ
                  </strong>
                  <span className="kpi-meta">
                    Toàn vẹn sổ cái:{' '}
                    {reconciliationSummary.invariantHold ? 'PASS (100%)' : 'Cảnh báo'}
                  </span>
                </div>
              </div>
            </section>
          )}

          <FinancialClosureAndTransparencyPanel defaultProjectId={projectId} />
        </>
      )}
    </main>
  );
};
