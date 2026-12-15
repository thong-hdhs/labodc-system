import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ProjectStatus,
  ProposalRejectionReasonCode,
  UserRole,
} from '@labodc/shared-types';
import { useAuth } from '../../core/auth/AuthContext';
import { API_BASE } from '../../core/config/api';

interface EnterpriseItem {
  id: string;
  companyName: string;
  taxCode: string;
  industry: string;
  representativeName: string;
  contactEmail: string;
  verificationStatus: 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED';
}

interface ProposalQueueItem {
  id: string;
  code: string;
  companyName: string;
  title: string;
  summary: string;
  description: string;
  deliverables: string;
  requiredSkills: string[];
  minTeamSize: number;
  maxTeamSize: number;
  durationWeeks: number;
  budgetAmount: number;
  status: ProjectStatus;
  reasonCode?: ProposalRejectionReasonCode | null;
  reviewNote?: string | null;
  registrationCloseAt?: string | null;
}

interface ChangeRequestQueueItem {
  id: string;
  code: string;
  projectId: string;
  projectCode: string;
  projectTitle: string;
  companyName: string;
  requestType: 'SCOPE_CHANGE' | 'CANCEL';
  status: 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'WITHDRAWN';
  reason: string;
  impactSummary: string;
  proposedDeliverables?: string | null;
  proposedBudgetAmount?: number | null;
  proposedDurationWeeks?: number | null;
  financialSettlementNote?: string | null;
  reviewNote?: string | null;
}

interface MentorUserOption {
  id?: string;
  userId: string;
  email: string;
  fullName?: string;
  role: UserRole;
  status: string;
}

const kycBadge = (status: EnterpriseItem['verificationStatus']) => {
  if (status === 'VERIFIED') return { label: 'Đã xác thực', cls: 'badge-success' };
  if (status === 'REJECTED') return { label: 'Từ chối', cls: 'badge-danger' };
  return { label: 'Chờ xác thực', cls: 'badge-warning' };
};

const proposalBadge = (status: ProjectStatus) => {
  if (status === ProjectStatus.PUBLISHED || status === ProjectStatus.APPROVED || status === ProjectStatus.COMPLETED) {
    return { label: status, cls: 'badge-success' };
  }
  if (status === ProjectStatus.SUBMITTED || status === ProjectStatus.IN_PROGRESS || status === ProjectStatus.RECRUITMENT_CLOSED) {
    return { label: status, cls: 'badge-info' };
  }
  if (status === ProjectStatus.CHANGES_REQUESTED) {
    return { label: status, cls: 'badge-warning' };
  }
  if (status === ProjectStatus.REJECTED || status === ProjectStatus.CANCELLED) {
    return { label: status, cls: 'badge-danger' };
  }
  return { label: status, cls: 'badge-neutral' };
};

export const LabReviewQueuePage: React.FC = () => {
  const { user, accessToken } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const activeTab: 'KYC' | 'PROPOSALS' | 'MENTOR' | 'CHANGES' =
    tabParam === 'kyc'
      ? 'KYC'
      : tabParam === 'mentor'
        ? 'MENTOR'
        : tabParam === 'changes'
          ? 'CHANGES'
          : 'PROPOSALS';
  const setActiveTab = (next: 'KYC' | 'PROPOSALS' | 'MENTOR' | 'CHANGES') => {
    setSearchParams({
      tab:
        next === 'KYC'
          ? 'kyc'
          : next === 'MENTOR'
            ? 'mentor'
            : next === 'CHANGES'
              ? 'changes'
              : 'proposals',
    });
  };
  const [enterprises, setEnterprises] = useState<EnterpriseItem[]>([]);
  const [proposals, setProposals] = useState<ProposalQueueItem[]>([]);
  const [changeRequests, setChangeRequests] = useState<ChangeRequestQueueItem[]>([]);
  const [mentors, setMentors] = useState<MentorUserOption[]>([]);

  const [statusFilter, setStatusFilter] = useState<string>('');
  const [reasonCode, setReasonCode] = useState<ProposalRejectionReasonCode>(
    ProposalRejectionReasonCode.MISSING_SCOPE,
  );
  const [reasonNote, setReasonNote] = useState<string>('');
  const [closeDateInput, setCloseDateInput] = useState<string>(() => {
    const d = new Date(Date.now() + 14 * 86400000);
    return d.toISOString().slice(0, 10);
  });
  const [crDecisionNote, setCrDecisionNote] = useState<string>('');
  const [kycNote, setKycNote] = useState<string>('');

  const [inviteProjectId, setInviteProjectId] = useState<string>('');
  const [inviteMentorId, setInviteMentorId] = useState<string>('');

  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState<boolean>(false);
  const [proposalPage, setProposalPage] = useState<number>(1);
  const [kycPage, setKycPage] = useState<number>(1);
  const PAGE_SIZE = 6;

  const loadData = async () => {
    if (!accessToken) return;
    const query = statusFilter ? `?status=${statusFilter}` : '';
    const [entRes, propRes, crRes, usersRes] = await Promise.all([
      fetch(`${API_BASE}/enterprises`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      }),
      fetch(`${API_BASE}/lab-admin/proposals${query}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      }),
      fetch(`${API_BASE}/lab-admin/change-requests`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      }),
      fetch(`${API_BASE}/system-admin/governance/users`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      }),
    ]);

    if (entRes.ok) {
      setEnterprises(await entRes.json());
    }
    if (propRes.ok) {
      const list: ProposalQueueItem[] = await propRes.json();
      setProposals(list);
      if (!inviteProjectId && list.length > 0) {
        const invitable =
          list.find((p) =>
            [
              ProjectStatus.APPROVED,
              ProjectStatus.PUBLISHED,
              ProjectStatus.RECRUITMENT_CLOSED,
              ProjectStatus.IN_PROGRESS,
            ].includes(p.status),
          ) || list[0];
        setInviteProjectId(invitable.id);
      }
    }
    if (crRes.ok) {
      setChangeRequests(await crRes.json());
    }
    if (usersRes.ok) {
      const users: MentorUserOption[] = await usersRes.json();
      const activeMentors = users
        .filter((u) => u.role === UserRole.MENTOR && u.status === 'ACTIVE')
        .map((u) => ({
          ...u,
          id: u.id || u.userId,
          fullName: u.fullName || u.email,
        }));
      setMentors(activeMentors);
      if (!inviteMentorId && activeMentors.length > 0 && activeMentors[0].id) {
        setInviteMentorId(activeMentors[0].id);
      }
    }
  };

  useEffect(() => {
    loadData();
  }, [accessToken, statusFilter]);

  const handleVerifyEnterprise = async (id: string, status: 'VERIFIED' | 'REJECTED') => {
    setStatusMsg(null);
    setErrorMsg(null);
    setBusy(true);
    try {
      const res = await fetch(`${API_BASE}/enterprises/${id}/verify`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          status,
          note:
            kycNote.trim() ||
            (status === 'VERIFIED'
              ? 'Đã xác minh pháp nhân và mã số thuế doanh nghiệp.'
              : 'Hồ sơ pháp nhân chưa đạt yêu cầu xác thực.'),
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Không thể cập nhật trạng thái doanh nghiệp.');
      }
      setStatusMsg(
        status === 'VERIFIED'
          ? 'Đã xác thực doanh nghiệp (VERIFIED).'
          : 'Đã từ chối hồ sơ doanh nghiệp (REJECTED).',
      );
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Lỗi kết nối.');
    } finally {
      setBusy(false);
    }
  };

  const handleApproveProposal = async (id: string) => {
    setStatusMsg(null);
    setErrorMsg(null);
    setBusy(true);
    try {
      const res = await fetch(`${API_BASE}/lab-admin/proposals/${id}/approve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          reviewNote: reasonNote.trim() || 'Đề xuất đạt yêu cầu xét duyệt của Lab.',
        }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.message || 'Phê duyệt thất bại.');
      setStatusMsg(`Đã phê duyệt đề xuất ${body.code}.`);
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Phê duyệt thất bại.');
    } finally {
      setBusy(false);
    }
  };

  const handleDecisionWithReason = async (id: string, action: 'request-info' | 'reject') => {
    setStatusMsg(null);
    setErrorMsg(null);
    setBusy(true);
    try {
      const res = await fetch(`${API_BASE}/lab-admin/proposals/${id}/${action}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ reasonCode, reasonNote }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.message || 'Thao tác thất bại.');
      setStatusMsg(
        action === 'request-info'
          ? `Đã yêu cầu bổ sung thông tin cho ${body.code}.`
          : `Đã từ chối đề xuất ${body.code}.`,
      );
      setReasonNote('');
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Thao tác thất bại.');
    } finally {
      setBusy(false);
    }
  };

  const handlePublishProject = async (id: string) => {
    setStatusMsg(null);
    setErrorMsg(null);
    setBusy(true);
    try {
      const isoClose = new Date(`${closeDateInput}T23:59:59.000Z`).toISOString();
      const res = await fetch(`${API_BASE}/lab-admin/projects/${id}/publish`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          registrationCloseAt: isoClose,
          note: reasonNote.trim() || 'Công bố dự án mở nhận đơn ứng tuyển.',
        }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.message || 'Công bố dự án thất bại.');
      setStatusMsg(`Dự án ${body.code} đã được công bố cho sinh viên.`);
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Công bố thất bại.');
    } finally {
      setBusy(false);
    }
  };

  const handleLifecycleControl = async (
    id: string,
    endpoint: 'unpublish' | 'close-recruitment' | 'start-progress',
  ) => {
    setStatusMsg(null);
    setErrorMsg(null);
    setBusy(true);
    try {
      const res = await fetch(`${API_BASE}/lab-admin/projects/${id}/${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ note: reasonNote.trim() || undefined }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.message || 'Cập nhật trạng thái thất bại.');
      setStatusMsg(`Đã chuyển trạng thái dự án ${body.code} sang ${body.status}.`);
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Thao tác thất bại.');
    } finally {
      setBusy(false);
    }
  };

  const handleInviteMentor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteProjectId || !inviteMentorId) return;
    setStatusMsg(null);
    setErrorMsg(null);
    setBusy(true);
    try {
      const res = await fetch(
        `${API_BASE}/lab-admin/projects/${inviteProjectId}/mentor-invitations`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ mentorUserId: inviteMentorId }),
        },
      );
      const body = await res.json();
      if (!res.ok) {
        throw new Error(body.message || 'Không thể gửi lời mời Mentor.');
      }
      const chosenMentor = mentors.find((m) => m.id === inviteMentorId);
      setStatusMsg(
        `Đã gửi lời mời Mentor (${chosenMentor?.fullName || inviteMentorId}) cho dự án thành công.`,
      );
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Lỗi gửi lời mời Mentor.');
    } finally {
      setBusy(false);
    }
  };

  const handleChangeRequestDecision = async (
    requestId: string,
    action: 'approve' | 'reject',
  ) => {
    setStatusMsg(null);
    setErrorMsg(null);
    setBusy(true);
    try {
      const payload =
        action === 'approve'
          ? {
              reviewNote:
                crDecisionNote.trim() || 'Lab Admin chấp thuận yêu cầu thay đổi/hủy dự án.',
            }
          : {
              reviewNote: crDecisionNote.trim(),
            };

      const res = await fetch(
        `${API_BASE}/lab-admin/change-requests/${requestId}/${action}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify(payload),
        },
      );
      const body = await res.json();
      if (!res.ok) {
        throw new Error(body.message || 'Xử lý yêu cầu thay đổi/hủy thất bại.');
      }

      setStatusMsg(
        action === 'approve'
          ? `Đã phê duyệt yêu cầu ${body.changeRequest.code} (Dự án: ${body.project.status}).`
          : `Đã từ chối yêu cầu ${body.code}.`,
      );
      setCrDecisionNote('');
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Xử lý thất bại.');
    } finally {
      setBusy(false);
    }
  };

  const pendingKycCount = enterprises.filter(
    (e) => e.verificationStatus === 'PENDING_VERIFICATION',
  ).length;
  const pendingProposalCount = proposals.filter(
    (p) => p.status === ProjectStatus.SUBMITTED,
  ).length;
  const pendingChangeCount = changeRequests.filter(
    (c) => c.status === 'PENDING_APPROVAL',
  ).length;

  return (
    <main className="page-stack">
      <header className="page-header">
        <div>
          <p className="eyebrow">Trung tâm điều phối LabODC</p>
          <h1>Hàng đợi xét duyệt &amp; điều phối</h1>
        </div>
        <div className="header-actions">
          {user?.role === UserRole.LAB_ADMIN && (
            <Link className="button button-outline" to="/lab-admin/reports">
              Báo cáo tiến độ
            </Link>
          )}
          <Link className="button button-primary" to="/finance">
            Thanh toán &amp; Ký quỹ
          </Link>
        </div>
      </header>

      <div className="kpi-grid">
        <div className="kpi-card">
          <span className="kpi-label">Doanh nghiệp chờ KYC</span>
          <strong className="kpi-value">{pendingKycCount}</strong>
          <span className="kpi-meta">Tổng đối tác: {enterprises.length}</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Đề xuất chờ duyệt</span>
          <strong className="kpi-value">{pendingProposalCount}</strong>
          <span className="kpi-meta">Tổng dự án: {proposals.length}</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Mentor sẵn sàng</span>
          <strong className="kpi-value">{mentors.length}</strong>
          <span className="kpi-meta">Có thể mời hướng dẫn dự án</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Yêu cầu thay đổi / hủy</span>
          <strong className="kpi-value">{pendingChangeCount}</strong>
          <span className="kpi-meta">Tổng yêu cầu: {changeRequests.length}</span>
        </div>
      </div>

      <div className="tab-bar" role="tablist" aria-label="Danh mục xử lý Lab Admin">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'PROPOSALS'}
          className={`tab-btn ${activeTab === 'PROPOSALS' ? 'active' : ''}`}
          onClick={() => setActiveTab('PROPOSALS')}
        >
          Đề xuất &amp; Dự án ({proposals.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'KYC'}
          className={`tab-btn ${activeTab === 'KYC' ? 'active' : ''}`}
          onClick={() => setActiveTab('KYC')}
        >
          Xác thực Doanh nghiệp ({enterprises.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'MENTOR'}
          className={`tab-btn ${activeTab === 'MENTOR' ? 'active' : ''}`}
          onClick={() => setActiveTab('MENTOR')}
        >
          Mời Mentor ({mentors.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'CHANGES'}
          className={`tab-btn ${activeTab === 'CHANGES' ? 'active' : ''}`}
          onClick={() => setActiveTab('CHANGES')}
        >
          Đổi phạm vi / Hủy ({changeRequests.length})
        </button>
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

      {activeTab === 'KYC' && (
        <section className="section-card">
          <div className="section-card-header">
            <h2>Danh sách pháp nhân doanh nghiệp ({enterprises.length})</h2>
          </div>

          <div className="form-field" style={{ maxWidth: 540, marginBottom: 18 }}>
            <label htmlFor="kyc-note">Ghi chú xác thực (dùng khi duyệt hoặc từ chối)</label>
            <input
              id="kyc-note"
              type="text"
              value={kycNote}
              onChange={(e) => setKycNote(e.target.value)}
              placeholder="Ví dụ: Đã đối chiếu giấy phép kinh doanh & MST hợp lệ"
            />
          </div>

          {enterprises.length === 0 ? (
            <div className="compact-empty">Chưa có hồ sơ doanh nghiệp nào cần xử lý.</div>
          ) : (() => {
            const totalKycPages = Math.max(1, Math.ceil(enterprises.length / PAGE_SIZE));
            const safeKycPage = Math.min(kycPage, totalKycPages);
            const pagedEnterprises = enterprises.slice((safeKycPage - 1) * PAGE_SIZE, safeKycPage * PAGE_SIZE);
            return (
              <>
                <div className="item-list">
                  {pagedEnterprises.map((ent) => {
                const badge = kycBadge(ent.verificationStatus);
                return (
                  <article key={ent.id} className="item-card item-card-subtle">
                    <div className="item-card-head">
                      <div>
                        <h3 className="item-card-title">{ent.companyName}</h3>
                        <div className="item-card-meta">
                          <span className="tnum">MST: {ent.taxCode}</span>
                          <span>Lĩnh vực: {ent.industry}</span>
                          <span>
                            Đại diện: {ent.representativeName} ({ent.contactEmail})
                          </span>
                        </div>
                      </div>
                      <span className={`status-badge ${badge.cls}`}>{badge.label}</span>
                    </div>

                    {ent.verificationStatus !== 'VERIFIED' && (
                      <div className="action-bar" style={{ marginTop: 0 }}>
                        <button
                          type="button"
                          className="button-success button-sm"
                          disabled={busy}
                          onClick={() => void handleVerifyEnterprise(ent.id, 'VERIFIED')}
                        >
                          Xác thực doanh nghiệp
                        </button>
                        {ent.verificationStatus === 'PENDING_VERIFICATION' && (
                          <button
                            type="button"
                            className="button-danger button-sm"
                            disabled={busy}
                            onClick={() => void handleVerifyEnterprise(ent.id, 'REJECTED')}
                          >
                            Từ chối hồ sơ
                          </button>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
                </div>
                {totalKycPages > 1 && (
                  <div className="pagination-bar">
                    <span>Trang {safeKycPage} / {totalKycPages} ({enterprises.length} doanh nghiệp)</span>
                    <div className="btn-group">
                      <button type="button" className="button button-outline button-sm" disabled={safeKycPage <= 1} onClick={() => setKycPage((p) => Math.max(1, p - 1))}>
                        Trang trước
                      </button>
                      <button type="button" className="button button-outline button-sm" disabled={safeKycPage >= totalKycPages} onClick={() => setKycPage((p) => Math.min(totalKycPages, p + 1))}>
                        Trang sau
                      </button>
                    </div>
                  </div>
                )}
              </>
            );
          })()}
        </section>
      )}

      {activeTab === 'PROPOSALS' && (
        <section className="section-card">
          <div className="lab-admin-filter-header section-card-header" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14 }}>
            <h2 style={{ margin: 0 }}>Xét duyệt đề xuất &amp; điều phối dự án</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <label htmlFor="proposal-status-filter" style={{ whiteSpace: 'nowrap' }}>
                Lọc trạng thái:
              </label>
              <select
                id="proposal-status-filter"
                className="lab-admin-status-filter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={{ marginTop: 0 }}
              >
                <option value="">Tất cả trạng thái</option>
                <option value={ProjectStatus.SUBMITTED}>SUBMITTED (Chờ duyệt)</option>
                <option value={ProjectStatus.CHANGES_REQUESTED}>CHANGES_REQUESTED</option>
                <option value={ProjectStatus.APPROVED}>APPROVED</option>
                <option value={ProjectStatus.PUBLISHED}>PUBLISHED</option>
                <option value={ProjectStatus.RECRUITMENT_CLOSED}>RECRUITMENT_CLOSED</option>
                <option value={ProjectStatus.IN_PROGRESS}>IN_PROGRESS</option>
              </select>
            </div>
          </div>

          <div className="form-grid" style={{ marginBottom: 20 }}>
            <div className="form-field">
              <label htmlFor="lab-reason-code">Mã lý do (khi yêu cầu sửa / từ chối)</label>
              <select
                id="lab-reason-code"
                value={reasonCode}
                onChange={(e) => setReasonCode(e.target.value as ProposalRejectionReasonCode)}
              >
                <option value={ProposalRejectionReasonCode.MISSING_SCOPE}>
                  Thiếu mô tả phạm vi (MISSING_SCOPE)
                </option>
                <option value={ProposalRejectionReasonCode.BUDGET_MISMATCH}>
                  Ngân sách chưa phù hợp (BUDGET_MISMATCH)
                </option>
                <option value={ProposalRejectionReasonCode.TECH_STACK_UNSUPPORTED}>
                  Công nghệ chưa phù hợp (TECH_STACK_UNSUPPORTED)
                </option>
                <option value={ProposalRejectionReasonCode.UNVERIFIED_ENTERPRISE}>
                  Doanh nghiệp chưa xác thực (UNVERIFIED_ENTERPRISE)
                </option>
                <option value={ProposalRejectionReasonCode.OTHER}>
                  Lý do khác (OTHER)
                </option>
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="lab-close-date">Hạn đóng nhận đơn SV (khi Publish)</label>
              <input
                id="lab-close-date"
                type="date"
                value={closeDateInput}
                onChange={(e) => setCloseDateInput(e.target.value)}
              />
            </div>

            <div className="form-field form-field-full">
              <label htmlFor="lab-reason-note">Ghi chú phản hồi (tối thiểu 10 ký tự khi từ chối / yêu cầu bổ sung)</label>
              <input
                id="lab-reason-note"
                type="text"
                value={reasonNote}
                onChange={(e) => setReasonNote(e.target.value)}
                placeholder="Nhập nhận xét gửi doanh nghiệp hoặc ghi chú chuyển trạng thái..."
              />
            </div>
          </div>

          {proposals.length === 0 ? (
            <div className="compact-empty">Không có đề xuất nào phù hợp bộ lọc.</div>
          ) : (() => {
            const totalProposalPages = Math.max(1, Math.ceil(proposals.length / PAGE_SIZE));
            const safeProposalPage = Math.min(proposalPage, totalProposalPages);
            const pagedProposals = proposals.slice((safeProposalPage - 1) * PAGE_SIZE, safeProposalPage * PAGE_SIZE);
            return (
              <>
                <div className="item-list">
                  {pagedProposals.map((item) => {
                const badge = proposalBadge(item.status);
                return (
                  <article key={item.id} className="item-card item-card-subtle">
                    <div className="item-card-head">
                      <div>
                        <h3 className="item-card-title">
                          {item.code} — {item.title}
                        </h3>
                        <div className="item-card-meta">
                          <span>Doanh nghiệp: <strong>{item.companyName}</strong></span>
                          <span className="tnum">Nhóm: {item.minTeamSize}–{item.maxTeamSize} SV</span>
                          <span className="tnum">{item.durationWeeks} tuần</span>
                          <span className="tnum">{item.budgetAmount.toLocaleString('vi-VN')} VNĐ</span>
                        </div>
                      </div>
                      <span className={`status-badge ${badge.cls}`}>{badge.label}</span>
                    </div>

                    <p style={{ margin: 0 }}>{item.summary}</p>
                    <p style={{ margin: 0, fontSize: 13.5, color: 'var(--muted)' }}>
                      <strong>Bàn giao:</strong> {item.deliverables}
                    </p>

                    {item.reviewNote && (
                      <div className="alert alert-info" style={{ marginBottom: 0 }}>
                        <strong>Ghi chú Lab ({item.reasonCode || 'NOTE'}):</strong> {item.reviewNote}
                      </div>
                    )}

                    <div className="action-bar" style={{ marginTop: 4 }}>
                      {item.status === ProjectStatus.SUBMITTED && (
                        <>
                          <button
                            type="button"
                            className="button-success button-sm"
                            disabled={busy}
                            onClick={() => void handleApproveProposal(item.id)}
                          >
                            Phê duyệt
                          </button>
                          <button
                            type="button"
                            className="button-warning button-sm"
                            disabled={busy}
                            onClick={() => void handleDecisionWithReason(item.id, 'request-info')}
                          >
                            Yêu cầu bổ sung
                          </button>
                          <button
                            type="button"
                            className="button-danger button-sm"
                            disabled={busy}
                            onClick={() => void handleDecisionWithReason(item.id, 'reject')}
                          >
                            Từ chối
                          </button>
                        </>
                      )}

                      {(item.status === ProjectStatus.APPROVED ||
                        item.status === ProjectStatus.UNPUBLISHED) && (
                        <button
                          type="button"
                          className="button-primary button-sm"
                          disabled={busy}
                          onClick={() => void handlePublishProject(item.id)}
                        >
                          Công bố tuyển sinh viên
                        </button>
                      )}

                      {item.status === ProjectStatus.PUBLISHED && (
                        <>
                          <button
                            type="button"
                            className="button-secondary button-sm"
                            disabled={busy}
                            onClick={() => void handleLifecycleControl(item.id, 'unpublish')}
                          >
                            Gỡ công bố
                          </button>
                          <button
                            type="button"
                            className="button-warning button-sm"
                            disabled={busy}
                            onClick={() => void handleLifecycleControl(item.id, 'close-recruitment')}
                          >
                            Đóng nhận đơn SV
                          </button>
                        </>
                      )}

                      {item.status === ProjectStatus.RECRUITMENT_CLOSED && (
                        <button
                          type="button"
                          className="button-success button-sm"
                          disabled={busy}
                          onClick={() => void handleLifecycleControl(item.id, 'start-progress')}
                        >
                          Bắt đầu triển khai dự án
                        </button>
                      )}

                      <button
                        type="button"
                        className="button-outline button-sm"
                        onClick={() => {
                          setInviteProjectId(item.id);
                          setActiveTab('MENTOR');
                        }}
                      >
                        Mời Mentor
                      </button>
                    </div>
                  </article>
                );
              })}
                </div>
                {totalProposalPages > 1 && (
                  <div className="pagination-bar">
                    <span>Trang {safeProposalPage} / {totalProposalPages} ({proposals.length} đề xuất)</span>
                    <div className="btn-group">
                      <button type="button" className="button button-outline button-sm" disabled={safeProposalPage <= 1} onClick={() => setProposalPage((p) => Math.max(1, p - 1))}>
                        Trang trước
                      </button>
                      <button type="button" className="button button-outline button-sm" disabled={safeProposalPage >= totalProposalPages} onClick={() => setProposalPage((p) => Math.min(totalProposalPages, p + 1))}>
                        Trang sau
                      </button>
                    </div>
                  </div>
                )}
              </>
            );
          })()}
        </section>
      )}

      {activeTab === 'MENTOR' && (
        <section className="section-card">
          <div className="section-card-header">
            <h2>Mời Mentor hướng dẫn dự án</h2>
          </div>

          <form onSubmit={handleInviteMentor} style={{ border: 0, boxShadow: 'none', padding: 0 }}>
            <div className="form-grid">
              <div className="form-field">
                <label htmlFor="invite-proj">Chọn dự án *</label>
                <select
                  id="invite-proj"
                  value={inviteProjectId}
                  onChange={(e) => setInviteProjectId(e.target.value)}
                  required
                >
                  <option value="">-- Chọn dự án --</option>
                  {proposals.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.code} — {p.title} ({p.status})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="invite-mentor">Chọn Mentor *</label>
                <select
                  id="invite-mentor"
                  value={inviteMentorId}
                  onChange={(e) => setInviteMentorId(e.target.value)}
                  required
                >
                  <option value="">-- Chọn Mentor --</option>
                  {mentors.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.fullName} ({m.email})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="action-bar">
              <button
                type="submit"
                className="button-primary"
                disabled={busy || !inviteProjectId || !inviteMentorId}
              >
                {busy ? 'Đang gửi lời mời...' : 'Gửi lời mời Mentor vào dự án'}
              </button>
            </div>
          </form>

          {mentors.length > 0 && (
            <div style={{ marginTop: 24 }}>
              <h3>Danh sách Mentor hoạt động trong hệ thống</h3>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Họ tên</th>
                      <th>Email</th>
                      <th>Trạng thái</th>
                      <th>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mentors.map((m) => {
                      const mid = m.id || m.userId;
                      return (
                        <tr key={mid}>
                          <td><strong>{m.fullName || m.email}</strong></td>
                          <td>{m.email}</td>
                          <td>
                            <span className="status-badge badge-success">{m.status}</span>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="button-outline button-sm"
                              onClick={() => setInviteMentorId(mid)}
                            >
                              Chọn Mentor này
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      )}

      {activeTab === 'CHANGES' && (
        <section className="section-card">
          <div className="section-card-header">
            <h2>Yêu cầu đổi phạm vi / hủy dự án ({changeRequests.length})</h2>
          </div>

          <div className="form-field" style={{ maxWidth: 640, marginBottom: 18 }}>
            <label htmlFor="cr-decision-note">
              Ghi chú quyết toán / phản hồi của Lab (tối thiểu 10 ký tự khi từ chối)
            </label>
            <input
              id="cr-decision-note"
              type="text"
              value={crDecisionNote}
              onChange={(e) => setCrDecisionNote(e.target.value)}
              placeholder="Nhập ghi chú xử lý yêu cầu thay đổi hoặc hoàn/quyết toán ký quỹ..."
            />
          </div>

          {changeRequests.length === 0 ? (
            <div className="compact-empty">Chưa có yêu cầu thay đổi hoặc hủy dự án nào.</div>
          ) : (
            <div className="item-list">
              {changeRequests.map((cr) => {
                const badge =
                  cr.status === 'APPROVED'
                    ? { label: 'Đã duyệt', cls: 'badge-success' }
                    : cr.status === 'REJECTED'
                      ? { label: 'Từ chối', cls: 'badge-danger' }
                      : cr.status === 'WITHDRAWN'
                        ? { label: 'Đã rút', cls: 'badge-neutral' }
                        : { label: 'Chờ duyệt', cls: 'badge-warning' };

                return (
                  <article key={cr.id} className="item-card item-card-subtle">
                    <div className="item-card-head">
                      <div>
                        <h3 className="item-card-title">
                          {cr.code} — {cr.projectCode}: {cr.projectTitle}
                        </h3>
                        <div className="item-card-meta">
                          <span>Doanh nghiệp: <strong>{cr.companyName}</strong></span>
                          <span>
                            Loại:{' '}
                            <strong>
                              {cr.requestType === 'SCOPE_CHANGE' ? 'Đổi phạm vi' : 'Hủy dự án'}
                            </strong>
                          </span>
                        </div>
                      </div>
                      <span className={`status-badge ${badge.cls}`}>{badge.label}</span>
                    </div>

                    <div className="kv-grid">
                      <div className="kv-item">
                        <span>Lý do</span>
                        <strong>{cr.reason}</strong>
                      </div>
                      <div className="kv-item">
                        <span>Đánh giá tác động</span>
                        <strong>{cr.impactSummary}</strong>
                      </div>
                    </div>

                    {cr.financialSettlementNote && (
                      <div className="alert alert-info" style={{ marginBottom: 0 }}>
                        <strong>Quyết toán tài chính:</strong> {cr.financialSettlementNote}
                      </div>
                    )}

                    {cr.status === 'PENDING_APPROVAL' && (
                      <div className="action-bar" style={{ marginTop: 4 }}>
                        <button
                          type="button"
                          className="button-success button-sm"
                          disabled={busy}
                          onClick={() => void handleChangeRequestDecision(cr.id, 'approve')}
                        >
                          Chấp thuận
                        </button>
                        <button
                          type="button"
                          className="button-danger button-sm"
                          disabled={busy}
                          onClick={() => void handleChangeRequestDecision(cr.id, 'reject')}
                        >
                          Từ chối
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </main>
  );
};
