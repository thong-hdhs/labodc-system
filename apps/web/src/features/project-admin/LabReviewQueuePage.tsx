import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ProjectStatus,
  ProposalRejectionReasonCode,
  UserRole,
} from '@labodc/shared-types';
import { useAuth } from '../../core/auth/AuthContext';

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

export const LabReviewQueuePage: React.FC = () => {
  const { user, accessToken } = useAuth();
  const [enterprises, setEnterprises] = useState<EnterpriseItem[]>([]);
  const [proposals, setProposals] = useState<ProposalQueueItem[]>([]);
  const [changeRequests, setChangeRequests] = useState<
    ChangeRequestQueueItem[]
  >([]);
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
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadData = async () => {
    if (!accessToken) return;
    const query = statusFilter ? `?status=${statusFilter}` : '';
    const [entRes, propRes, crRes] = await Promise.all([
      fetch('http://localhost:3000/api/v1/enterprises', {
        headers: { Authorization: `Bearer ${accessToken}` },
      }),
      fetch(`http://localhost:3000/api/v1/lab-admin/proposals${query}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      }),
      fetch('http://localhost:3000/api/v1/lab-admin/change-requests', {
        headers: { Authorization: `Bearer ${accessToken}` },
      }),
    ]);

    if (entRes.ok) {
      setEnterprises(await entRes.json());
    }
    if (propRes.ok) {
      setProposals(await propRes.json());
    }
    if (crRes.ok) {
      setChangeRequests(await crRes.json());
    }
  };

  useEffect(() => {
    loadData();
  }, [accessToken, statusFilter]);

  const handleVerifyEnterprise = async (id: string) => {
    setStatusMsg(null);
    setErrorMsg(null);
    const res = await fetch(
      `http://localhost:3000/api/v1/enterprises/${id}/verify`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          status: 'VERIFIED',
          note: 'Đã xác minh pháp nhân và mã số thuế doanh nghiệp.',
        }),
      },
    );
    if (res.ok) {
      setStatusMsg('Đã xác thực pháp nhân doanh nghiệp (VERIFIED) thành công!');
      await loadData();
    } else {
      const err = await res.json().catch(() => ({}));
      setErrorMsg(err.message || 'Không thể xác thực doanh nghiệp.');
    }
  };

  const handleApproveProposal = async (id: string) => {
    setStatusMsg(null);
    setErrorMsg(null);
    const res = await fetch(
      `http://localhost:3000/api/v1/lab-admin/proposals/${id}/approve`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          reviewNote:
            reasonNote.trim() || 'Đề xuất đạt yêu cầu xét duyệt của Lab.',
        }),
      },
    );
    const body = await res.json();
    if (!res.ok) {
      setErrorMsg(body.message || 'Phê duyệt thất bại.');
      return;
    }
    setStatusMsg(`Đã phê duyệt đề xuất ${body.code} (APPROVED)!`);
    await loadData();
  };

  const handleDecisionWithReason = async (
    id: string,
    action: 'request-info' | 'reject',
  ) => {
    setStatusMsg(null);
    setErrorMsg(null);
    const res = await fetch(
      `http://localhost:3000/api/v1/lab-admin/proposals/${id}/${action}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ reasonCode, reasonNote }),
      },
    );
    const body = await res.json();
    if (!res.ok) {
      setErrorMsg(body.message || 'Thao tác thất bại.');
      return;
    }
    setStatusMsg(
      action === 'request-info'
        ? `Đã gửi yêu cầu bổ sung cho đề xuất ${body.code} (CHANGES_REQUESTED).`
        : `Đã từ chối đề xuất ${body.code} (REJECTED).`,
    );
    setReasonNote('');
    await loadData();
  };

  const handlePublishProject = async (id: string) => {
    setStatusMsg(null);
    setErrorMsg(null);
    const isoClose = new Date(`${closeDateInput}T23:59:59.000Z`).toISOString();
    const res = await fetch(
      `http://localhost:3000/api/v1/lab-admin/projects/${id}/publish`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          registrationCloseAt: isoClose,
          note: reasonNote.trim() || 'Công bố dự án mở nhận đơn ứng tuyển.',
        }),
      },
    );
    const body = await res.json();
    if (!res.ok) {
      setErrorMsg(body.message || 'Công bố dự án thất bại.');
      return;
    }
    setStatusMsg(
      `Dự án ${body.code} đã được công bố (PUBLISHED) cho sinh viên!`,
    );
    await loadData();
  };

  const handleLifecycleControl = async (
    id: string,
    endpoint: 'unpublish' | 'close-recruitment' | 'start-progress',
  ) => {
    setStatusMsg(null);
    setErrorMsg(null);
    const res = await fetch(
      `http://localhost:3000/api/v1/lab-admin/projects/${id}/${endpoint}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ note: reasonNote.trim() || undefined }),
      },
    );
    const body = await res.json();
    if (!res.ok) {
      setErrorMsg(body.message || 'Cập nhật trạng thái thất bại.');
      return;
    }
    setStatusMsg(`Đã chuyển trạng thái dự án ${body.code} sang ${body.status}.`);
    await loadData();
  };

  const handleChangeRequestDecision = async (
    requestId: string,
    action: 'approve' | 'reject',
  ) => {
    setStatusMsg(null);
    setErrorMsg(null);

    const payload =
      action === 'approve'
        ? {
            reviewNote:
              crDecisionNote.trim() ||
              'Lab Admin chấp thuận yêu cầu thay đổi/hủy dự án.',
          }
        : {
            reviewNote: crDecisionNote.trim(),
          };

    const res = await fetch(
      `http://localhost:3000/api/v1/lab-admin/change-requests/${requestId}/${action}`,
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
      setErrorMsg(body.message || 'Xử lý yêu cầu thay đổi/hủy thất bại.');
      return;
    }

    setStatusMsg(
      action === 'approve'
        ? `Đã phê duyệt yêu cầu ${body.changeRequest.code} -> Dự án ở trạng thái ${body.project.status}!`
        : `Đã từ chối yêu cầu ${body.code} (REJECTED).`,
    );
    setCrDecisionNote('');
    await loadData();
  };

  return (
    <main className="lab-admin-page">
      <header className="page-header">
        <h1>Bảng điều khiển Lab Admin</h1>
      </header>

      {statusMsg && (
        <div
          style={{
            padding: 10,
            background: '#dcfce7',
            color: '#166534',
            marginBottom: 12,
          }}
        >
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div
          style={{
            padding: 10,
            background: '#fee2e2',
            color: '#991b1b',
            marginBottom: 12,
          }}
        >
          {errorMsg}
        </div>
      )}

      <section className="section-card lab-admin-card">
        <div className="section-card-header lab-admin-card-header">
          <h2>Xác thực pháp nhân doanh nghiệp</h2>
          <span className="count-pill">{enterprises.length} hồ sơ</span>
        </div>
        {enterprises.length === 0 && (
          <div className="empty-state compact-empty">
            <span className="empty-state-icon" aria-hidden="true">✓</span>
            <h3>Không có hồ sơ chờ xác thực</h3>
            <p>Hồ sơ doanh nghiệp mới sẽ xuất hiện tại đây để bạn kiểm tra.</p>
          </div>
        )}
        {enterprises.map((ent) => (
          <div
            key={ent.id}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: 12,
              border: '1px solid #cbd5e1',
              borderRadius: 6,
              marginBottom: 8,
            }}
          >
            <div>
              <strong>{ent.companyName}</strong> — MST: {ent.taxCode} (
              {ent.industry}) | Đại diện: {ent.representativeName} (
              {ent.contactEmail})
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <span>
                Trạng thái: <strong>{ent.verificationStatus}</strong>
              </span>
              {ent.verificationStatus !== 'VERIFIED' && (
                <button
                  onClick={() => handleVerifyEnterprise(ent.id)}
                  style={{ padding: '6px 12px', fontWeight: 600 }}
                >
                  Xác thực (VERIFIED)
                </button>
              )}
            </div>
          </div>
        ))}
      </section>

      <section className="section-card lab-admin-card">
        <div className="section-card-header lab-admin-card-header lab-admin-filter-header">
          <div>
            <h2>Xét duyệt đề xuất & vòng đời dự án</h2>
            <span className="count-pill">{proposals.length} đề xuất</span>
          </div>
          <label className="form-field lab-admin-status-filter">
            <span>Lọc trạng thái</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">Tất cả trạng thái</option>
              <option value={ProjectStatus.SUBMITTED}>
                SUBMITTED (Chờ xét duyệt)
              </option>
              <option value={ProjectStatus.CHANGES_REQUESTED}>
                CHANGES_REQUESTED
              </option>
              <option value={ProjectStatus.APPROVED}>
                APPROVED (Chờ công bố)
              </option>
              <option value={ProjectStatus.PUBLISHED}>
                PUBLISHED (Đang mở đơn)
              </option>
              <option value={ProjectStatus.RECRUITMENT_CLOSED}>
                RECRUITMENT_CLOSED
              </option>
              <option value={ProjectStatus.IN_PROGRESS}>IN_PROGRESS</option>
              <option value={ProjectStatus.CANCELLED}>CANCELLED</option>
              <option value={ProjectStatus.REJECTED}>REJECTED</option>
            </select>
          </label>
        </div>
        <div className="form-grid lab-admin-review-grid">
          <label className="form-field">
            Mã lý do
            <select
              value={reasonCode}
              onChange={(e) =>
                setReasonCode(e.target.value as ProposalRejectionReasonCode)
              }
            >
              <option value={ProposalRejectionReasonCode.MISSING_SCOPE}>
                Thiếu phạm vi
              </option>
              <option value={ProposalRejectionReasonCode.BUDGET_MISMATCH}>
                Ngân sách chưa phù hợp
              </option>
              <option value={ProposalRejectionReasonCode.TECH_STACK_UNSUPPORTED}>
                Công nghệ ngoài phạm vi
              </option>
              <option value={ProposalRejectionReasonCode.UNVERIFIED_ENTERPRISE}>
                Chưa xác minh doanh nghiệp
              </option>
              <option value={ProposalRejectionReasonCode.OTHER}>
                Lý do khác
              </option>
            </select>
            <span className="field-helper">Dùng khi yêu cầu bổ sung hoặc từ chối</span>
          </label>

          <label className="form-field">
            Hạn đóng nhận đơn
            <input
              type="date"
              value={closeDateInput}
              onChange={(e) => setCloseDateInput(e.target.value)}
            />
            <span className="field-helper">Áp dụng khi công bố dự án</span>
          </label>

          <label className="form-field form-field-full">
            Ghi chú xét duyệt / phản hồi
            <textarea
              rows={3}
              placeholder="Nhập ghi chú xét duyệt hoặc lý do yêu cầu bổ sung / từ chối..."
              value={reasonNote}
              onChange={(e) => setReasonNote(e.target.value)}
            />
            <span className="field-helper">Tối thiểu 15 ký tự khi từ chối hoặc yêu cầu bổ sung</span>
          </label>
        </div>

        {proposals.length === 0 && (
          <div className="empty-state compact-empty">
            <span className="empty-state-icon" aria-hidden="true">✓</span>
            <h3>Không có đề xuất chờ xét duyệt</h3>
            <p>Các đề xuất mới của doanh nghiệp sẽ xuất hiện tại đây.</p>
          </div>
        )}
        {proposals.map((item) => (
          <div
            key={item.id}
            style={{
              border: '1px solid #cbd5e1',
              borderRadius: 8,
              padding: 16,
              marginBottom: 12,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <strong>
                [{item.code}] {item.title} — Doanh nghiệp: {item.companyName}
              </strong>
              <span>
                Trạng thái: <strong>{item.status}</strong>
              </span>
            </div>
            <p style={{ margin: '6px 0' }}>{item.summary}</p>
            <p style={{ margin: '4px 0', fontSize: 14 }}>
              Deliverables: {item.deliverables} | Kỹ năng:{' '}
              {item.requiredSkills.join(', ')} | Thời lượng: {item.durationWeeks}{' '}
              tuần | Ngân sách: {item.budgetAmount.toLocaleString('vi-VN')} VNĐ
            </p>
            {item.reviewNote && (
              <p style={{ color: '#0369a1', fontSize: 14 }}>
                Ghi chú Lab ({item.reasonCode || 'NOTE'}): {item.reviewNote}
              </p>
            )}

            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              {item.status === ProjectStatus.SUBMITTED && (
                <>
                  <button
                    onClick={() => handleApproveProposal(item.id)}
                    style={{ padding: '6px 12px', fontWeight: 600 }}
                  >
                    Phê duyệt (Approve)
                  </button>
                  <button
                    onClick={() =>
                      handleDecisionWithReason(item.id, 'request-info')
                    }
                    style={{ padding: '6px 12px' }}
                  >
                    Yêu cầu bổ sung (Request Info)
                  </button>
                  <button
                    onClick={() => handleDecisionWithReason(item.id, 'reject')}
                    style={{ padding: '6px 12px', color: '#991b1b' }}
                  >
                    Từ chối (Reject)
                  </button>
                </>
              )}

              {(item.status === ProjectStatus.APPROVED ||
                item.status === ProjectStatus.UNPUBLISHED ||
                item.status === ProjectStatus.RECRUITMENT_CLOSED) && (
                <button
                  onClick={() => handlePublishProject(item.id)}
                  style={{ padding: '6px 12px', fontWeight: 600 }}
                >
                  Công bố Dự án (Publish)
                </button>
              )}

              {item.status === ProjectStatus.PUBLISHED && (
                <>
                  <button
                    onClick={() => handleLifecycleControl(item.id, 'unpublish')}
                    style={{ padding: '6px 12px' }}
                  >
                    Tạm ẩn (Unpublish)
                  </button>
                  <button
                    onClick={() =>
                      handleLifecycleControl(item.id, 'close-recruitment')
                    }
                    style={{ padding: '6px 12px', fontWeight: 600 }}
                  >
                    Đóng nhận đơn (Close Recruitment)
                  </button>
                </>
              )}

              {(item.status === ProjectStatus.PUBLISHED ||
                item.status === ProjectStatus.RECRUITMENT_CLOSED) && (
                <button
                  onClick={() =>
                    handleLifecycleControl(item.id, 'start-progress')
                  }
                  style={{ padding: '6px 12px', fontWeight: 600 }}
                >
                  Bắt đầu triển khai (IN_PROGRESS)
                </button>
              )}
            </div>
          </div>
        ))}
      </section>

      <section className="section-card lab-admin-card">
        <div className="section-card-header lab-admin-card-header">
          <h2>Phê duyệt đổi phạm vi & hủy dự án</h2>
          <span className="count-pill">{changeRequests.length} yêu cầu</span>
        </div>
        <label className="form-field lab-admin-change-note">
          Ghi chú phê duyệt / lý do từ chối
          <textarea
            rows={3}
            placeholder="Nhập ghi chú phê duyệt hoặc lý do từ chối yêu cầu..."
            value={crDecisionNote}
            onChange={(e) => setCrDecisionNote(e.target.value)}
          />
          <span className="field-helper">Tối thiểu 10 ký tự khi từ chối</span>
        </label>

        {changeRequests.length === 0 && (
          <div className="empty-state compact-empty">
            <span className="empty-state-icon" aria-hidden="true">✓</span>
            <h3>Không có yêu cầu đổi phạm vi hoặc hủy dự án</h3>
            <p>Các yêu cầu mới sẽ xuất hiện tại đây để Lab xem xét.</p>
          </div>
        )}

        {changeRequests.map((cr) => (
          <div
            key={cr.id}
            style={{
              border: '1px solid #cbd5e1',
              borderRadius: 8,
              padding: 16,
              marginBottom: 12,
              background: '#f8fafc',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <strong>
                [{cr.code}] Dự án [{cr.projectCode}] {cr.projectTitle} — Loại:{' '}
                {cr.requestType}
              </strong>
              <span>
                Trạng thái: <strong>{cr.status}</strong>
              </span>
            </div>
            <p style={{ margin: '6px 0', fontSize: 14 }}>
              Doanh nghiệp: <strong>{cr.companyName}</strong> | Lý do:{' '}
              {cr.reason}
            </p>
            <p style={{ margin: '4px 0', fontSize: 14 }}>
              Đánh giá tác động: {cr.impactSummary}
            </p>
            {cr.requestType === 'SCOPE_CHANGE' && (
              <p style={{ margin: '4px 0', fontSize: 14, color: '#0f172a' }}>
                Đề xuất điều chỉnh: Deliverables={' '}
                <strong>{cr.proposedDeliverables || 'Giữ nguyên'}</strong> | Ngân
                sách mới:{' '}
                <strong>
                  {cr.proposedBudgetAmount
                    ? `${cr.proposedBudgetAmount.toLocaleString('vi-VN')} VNĐ`
                    : 'Giữ nguyên'}
                </strong>{' '}
                | Thời lượng mới:{' '}
                <strong>
                  {cr.proposedDurationWeeks
                    ? `${cr.proposedDurationWeeks} tuần`
                    : 'Giữ nguyên'}
                </strong>
              </p>
            )}
            {cr.reviewNote && (
              <p style={{ margin: '4px 0', fontSize: 14, color: '#0369a1' }}>
                Phản hồi của Lab: {cr.reviewNote}{' '}
                {cr.financialSettlementNote
                  ? `| Quyết toán: ${cr.financialSettlementNote}`
                  : ''}
              </p>
            )}
            {cr.status === 'PENDING_APPROVAL' && (
              <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
                <button
                  onClick={() => handleChangeRequestDecision(cr.id, 'approve')}
                  style={{ padding: '6px 12px', fontWeight: 600 }}
                >
                  Phê duyệt Yêu cầu (Approve)
                </button>
                <button
                  onClick={() => handleChangeRequestDecision(cr.id, 'reject')}
                  style={{ padding: '6px 12px', color: '#991b1b' }}
                >
                  Từ chối Yêu cầu (Reject)
                </button>
              </div>
            )}
          </div>
        ))}
      </section>
    </main>
  );
};