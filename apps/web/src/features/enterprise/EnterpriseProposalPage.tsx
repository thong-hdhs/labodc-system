import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ProjectStatus } from '@labodc/shared-types';
import { useAuth } from '../../core/auth/AuthContext';
import { API_BASE } from '../../core/config/api';

interface ProposalItem {
  id: string;
  code: string;
  title: string;
  summary: string;
  description: string;
  deliverables: string;
  requiredSkills: string[];
  minTeamSize: number;
  maxTeamSize: number;
  durationWeeks: number;
  budgetAmount: number;
  requiresInterview: boolean;
  status: ProjectStatus;
  reviewNote?: string | null;
  submittedAt?: string | null;
  updatedAt: string;
}

interface ChangeRequestItem {
  id: string;
  code: string;
  projectId: string;
  projectCode: string;
  projectTitle: string;
  requestType: 'SCOPE_CHANGE' | 'CANCEL';
  status: 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'WITHDRAWN';
  reason: string;
  impactSummary: string;
  proposedDeliverables?: string | null;
  proposedBudgetAmount?: number | null;
  proposedDurationWeeks?: number | null;
  financialSettlementNote?: string | null;
  reviewNote?: string | null;
  createdAt: string;
}

const projectStatusBadge = (status: ProjectStatus): { label: string; cls: string } => {
  const map: Partial<Record<ProjectStatus, { label: string; cls: string }>> = {
    [ProjectStatus.DRAFT]: { label: 'Bản nháp', cls: 'badge-neutral' },
    [ProjectStatus.SUBMITTED]: { label: 'Chờ Lab duyệt', cls: 'badge-info' },
    [ProjectStatus.CHANGES_REQUESTED]: { label: 'Cần bổ sung', cls: 'badge-warning' },
    [ProjectStatus.APPROVED]: { label: 'Đã phê duyệt', cls: 'badge-success' },
    [ProjectStatus.PUBLISHED]: { label: 'Đang tuyển SV', cls: 'badge-success' },
    [ProjectStatus.UNPUBLISHED]: { label: 'Tạm ẩn', cls: 'badge-neutral' },
    [ProjectStatus.RECRUITMENT_CLOSED]: { label: 'Đã đóng tuyển', cls: 'badge-info' },
    [ProjectStatus.IN_PROGRESS]: { label: 'Đang triển khai', cls: 'badge-info' },
    [ProjectStatus.COMPLETED]: { label: 'Hoàn thành', cls: 'badge-success' },
    [ProjectStatus.REJECTED]: { label: 'Từ chối', cls: 'badge-danger' },
    [ProjectStatus.CANCELLED]: { label: 'Đã hủy', cls: 'badge-danger' },
  };
  return map[status] ?? { label: status, cls: 'badge-neutral' };
};

const changeRequestBadge = (status: ChangeRequestItem['status']): { label: string; cls: string } => {
  if (status === 'APPROVED') return { label: 'Đã duyệt', cls: 'badge-success' };
  if (status === 'REJECTED') return { label: 'Từ chối', cls: 'badge-danger' };
  if (status === 'WITHDRAWN') return { label: 'Đã rút', cls: 'badge-neutral' };
  return { label: 'Chờ duyệt', cls: 'badge-warning' };
};

export const EnterpriseProposalPage: React.FC = () => {
  const { accessToken } = useAuth();
  const [activeTab, setActiveTab] = useState<'PROPOSALS' | 'CHANGE_REQUESTS'>('PROPOSALS');
  const [proposals, setProposals] = useState<ProposalItem[]>([]);
  const [changeRequests, setChangeRequests] = useState<ChangeRequestItem[]>([]);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [description, setDescription] = useState('');
  const [deliverables, setDeliverables] = useState('');
  const [skillsInput, setSkillsInput] = useState('NestJS, React, PostgreSQL');
  const [minTeamSize, setMinTeamSize] = useState(3);
  const [maxTeamSize, setMaxTeamSize] = useState(5);
  const [durationWeeks, setDurationWeeks] = useState(8);
  const [budgetAmount, setBudgetAmount] = useState(30000000);
  const [requiresInterview, setRequiresInterview] = useState(false);

  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [requestType, setRequestType] = useState<'SCOPE_CHANGE' | 'CANCEL'>('SCOPE_CHANGE');
  const [crReason, setCrReason] = useState('');
  const [crImpact, setCrImpact] = useState('');
  const [proposedDeliverables, setProposedDeliverables] = useState('');
  const [proposedBudget, setProposedBudget] = useState<number>(35000000);
  const [proposedWeeks, setProposedWeeks] = useState<number>(10);

  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const loadData = async () => {
    if (!accessToken) return;
    const [propRes, crRes] = await Promise.all([
      fetch(`${API_BASE}/projects/proposals/me`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      }),
      fetch(`${API_BASE}/projects/change-requests/me`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      }),
    ]);

    if (propRes.ok) {
      const data: ProposalItem[] = await propRes.json();
      setProposals(data);
      if (!selectedProjectId && data.length > 0) {
        setSelectedProjectId(data[0].id);
      }
    }
    if (crRes.ok) {
      setChangeRequests(await crRes.json());
    }
  };

  useEffect(() => {
    loadData();
  }, [accessToken]);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setSummary('');
    setDescription('');
    setDeliverables('');
    setSkillsInput('NestJS, React, PostgreSQL');
    setMinTeamSize(3);
    setMaxTeamSize(5);
    setDurationWeeks(8);
    setBudgetAmount(30000000);
    setRequiresInterview(false);
  };

  const handleSaveDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    setErrorMsg(null);
    setLoading(true);

    const payload = {
      title,
      summary,
      description,
      deliverables,
      requiredSkills: skillsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      minTeamSize: Number(minTeamSize),
      maxTeamSize: Number(maxTeamSize),
      durationWeeks: Number(durationWeeks),
      budgetAmount: Number(budgetAmount),
      requiresInterview,
    };

    try {
      const url = editingId
        ? `${API_BASE}/projects/proposals/${editingId}`
        : `${API_BASE}/projects/proposals`;
      const method = editingId ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(payload),
      });

      const body = await res.json();
      if (!res.ok) {
        throw new Error(body.message || 'Lưu bản nháp đề xuất thất bại');
      }

      setStatusMsg(
        editingId
          ? `Đã cập nhật đề xuất ${body.code} thành công.`
          : `Đã tạo bản nháp đề xuất ${body.code}.`,
      );
      resetForm();
      await loadData();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Lỗi không xác định');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitToLab = async (id: string) => {
    setStatusMsg(null);
    setErrorMsg(null);
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/projects/proposals/${id}/submit`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const body = await res.json();
      if (!res.ok) {
        throw new Error(body.message || 'Gửi duyệt đề xuất thất bại');
      }
      setStatusMsg(`Đề xuất ${body.code} đã được gửi tới Lab Admin để xét duyệt.`);
      await loadData();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể gửi duyệt');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateChangeRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectId) return;
    setStatusMsg(null);
    setErrorMsg(null);
    setLoading(true);

    try {
      const payload =
        requestType === 'SCOPE_CHANGE'
          ? {
              requestType,
              reason: crReason,
              impactSummary: crImpact,
              proposedDeliverables: proposedDeliverables.trim() || undefined,
              proposedBudgetAmount: Number(proposedBudget),
              proposedDurationWeeks: Number(proposedWeeks),
            }
          : {
              requestType,
              reason: crReason,
              impactSummary: crImpact,
            };

      const res = await fetch(
        `${API_BASE}/projects/${selectedProjectId}/change-requests`,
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
        throw new Error(body.message || 'Không thể gửi yêu cầu thay đổi/hủy');
      }

      setStatusMsg(`Đã gửi yêu cầu ${body.code} tới Lab Admin chờ xét duyệt.`);
      setCrReason('');
      setCrImpact('');
      setProposedDeliverables('');
      await loadData();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Lỗi gửi yêu cầu');
    } finally {
      setLoading(false);
    }
  };

  const handleWithdrawChangeRequest = async (requestId: string) => {
    setStatusMsg(null);
    setErrorMsg(null);
    const res = await fetch(
      `${API_BASE}/projects/change-requests/${requestId}/withdraw`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}` },
      },
    );
    const body = await res.json();
    if (!res.ok) {
      setErrorMsg(body.message || 'Không thể rút yêu cầu.');
      return;
    }
    setStatusMsg(`Đã rút lại yêu cầu ${body.code}.`);
    await loadData();
  };

  const handleSelectEdit = (item: ProposalItem) => {
    setEditingId(item.id);
    setTitle(item.title);
    setSummary(item.summary);
    setDescription(item.description);
    setDeliverables(item.deliverables);
    setSkillsInput(item.requiredSkills.join(', '));
    setMinTeamSize(item.minTeamSize);
    setMaxTeamSize(item.maxTeamSize);
    setDurationWeeks(item.durationWeeks);
    setBudgetAmount(item.budgetAmount);
    setRequiresInterview(item.requiresInterview);
    setActiveTab('PROPOSALS');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const publishedOrActiveCount = proposals.filter((p) =>
    [ProjectStatus.PUBLISHED, ProjectStatus.IN_PROGRESS, ProjectStatus.RECRUITMENT_CLOSED].includes(
      p.status,
    ),
  ).length;

  return (
    <main className="page-stack">
      <header className="page-header">
        <div>
          <p className="eyebrow">Quản trị dự án doanh nghiệp</p>
          <h1>Đề xuất &amp; Yêu cầu thay đổi</h1>
        </div>
        <div className="header-actions">
          <Link className="button button-outline" to="/finance">
            Thanh toán &amp; Ký quỹ PayOS
          </Link>
        </div>
      </header>

      <div className="kpi-grid kpi-grid-3">
        <div className="kpi-card">
          <span className="kpi-label">Tổng đề xuất của doanh nghiệp</span>
          <strong className="kpi-value">{proposals.length}</strong>
          <span className="kpi-meta">Bao gồm bản nháp, chờ duyệt và đã duyệt</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Đang công bố / triển khai</span>
          <strong className="kpi-value">{publishedOrActiveCount}</strong>
          <span className="kpi-meta">Sẵn sàng tuyển sinh viên và ký quỹ cột mốc</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Yêu cầu thay đổi / hủy</span>
          <strong className="kpi-value">{changeRequests.length}</strong>
          <span className="kpi-meta">
            Đang chờ duyệt:{' '}
            {changeRequests.filter((cr) => cr.status === 'PENDING_APPROVAL').length}
          </span>
        </div>
      </div>

      <div className="tab-bar" role="tablist" aria-label="Danh mục đề xuất doanh nghiệp">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'PROPOSALS'}
          className={`tab-btn ${activeTab === 'PROPOSALS' ? 'active' : ''}`}
          onClick={() => setActiveTab('PROPOSALS')}
        >
          Đề xuất dự án ({proposals.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'CHANGE_REQUESTS'}
          className={`tab-btn ${activeTab === 'CHANGE_REQUESTS' ? 'active' : ''}`}
          onClick={() => setActiveTab('CHANGE_REQUESTS')}
        >
          Điều chỉnh phạm vi / Hủy dự án ({changeRequests.length})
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

      {activeTab === 'PROPOSALS' && (
        <>
          <form onSubmit={handleSaveDraft} className="section-card">
            <div className="section-card-header">
              <h2>
                {editingId ? 'Chỉnh sửa bản nháp đề xuất' : 'Tạo đề xuất dự án mới'}
              </h2>
            </div>

            <div className="form-grid">
              <div className="form-field form-field-full">
                <label htmlFor="prop-title">Tiêu đề dự án *</label>
                <input
                  id="prop-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ví dụ: Xây dựng cổng quản lý đơn hàng B2B"
                />
              </div>

              <div className="form-field form-field-full">
                <label htmlFor="prop-summary">Tóm tắt mục tiêu *</label>
                <input
                  id="prop-summary"
                  type="text"
                  required
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Mô tả ngắn gọn mục tiêu dự án trong 1–2 câu"
                />
              </div>

              <div className="form-field form-field-full">
                <label htmlFor="prop-desc">Mô tả bài toán &amp; bối cảnh *</label>
                <textarea
                  id="prop-desc"
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Chi tiết nghiệp vụ, người dùng mục tiêu, yêu cầu kỹ thuật..."
                />
              </div>

              <div className="form-field form-field-full">
                <label htmlFor="prop-deliv">Sản phẩm bàn giao kỳ vọng (Deliverables) *</label>
                <textarea
                  id="prop-deliv"
                  rows={2}
                  required
                  value={deliverables}
                  onChange={(e) => setDeliverables(e.target.value)}
                  placeholder="Ví dụ: Mã nguồn Web + API, tài liệu thiết kế DB, báo cáo kiểm thử"
                />
              </div>

              <div className="form-field form-field-full">
                <label htmlFor="prop-skills">Kỹ năng yêu cầu (phân tách bằng dấu phẩy) *</label>
                <input
                  id="prop-skills"
                  type="text"
                  required
                  value={skillsInput}
                  onChange={(e) => setSkillsInput(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label htmlFor="prop-min">Số sinh viên tối thiểu</label>
                <input
                  id="prop-min"
                  type="number"
                  min={1}
                  max={20}
                  value={minTeamSize}
                  onChange={(e) => setMinTeamSize(Number(e.target.value))}
                />
              </div>

              <div className="form-field">
                <label htmlFor="prop-max">Số sinh viên tối đa</label>
                <input
                  id="prop-max"
                  type="number"
                  min={1}
                  max={20}
                  value={maxTeamSize}
                  onChange={(e) => setMaxTeamSize(Number(e.target.value))}
                />
              </div>

              <div className="form-field">
                <label htmlFor="prop-weeks">Thời lượng (tuần)</label>
                <input
                  id="prop-weeks"
                  type="number"
                  min={2}
                  max={52}
                  value={durationWeeks}
                  onChange={(e) => setDurationWeeks(Number(e.target.value))}
                />
              </div>

              <div className="form-field">
                <label htmlFor="prop-budget">Ngân sách dự kiến (VNĐ)</label>
                <input
                  id="prop-budget"
                  type="number"
                  min={1000000}
                  step={500000}
                  value={budgetAmount}
                  onChange={(e) => setBudgetAmount(Number(e.target.value))}
                />
              </div>

              <div className="form-field form-field-full">
                <label style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <input
                    type="checkbox"
                    checked={requiresInterview}
                    onChange={(e) => setRequiresInterview(e.target.checked)}
                    style={{ width: 18, height: 18, minHeight: 18 }}
                  />
                  <span>Yêu cầu phỏng vấn đầu vào trước khi nhận vào nhóm</span>
                </label>
              </div>
            </div>

            <div className="action-bar">
              <button type="submit" className="button-primary" disabled={loading}>
                {loading
                  ? 'Đang xử lý...'
                  : editingId
                    ? 'Cập nhật bản nháp'
                    : 'Lưu bản nháp'}
              </button>
              {editingId && (
                <button type="button" className="button-secondary" onClick={resetForm}>
                  Hủy chỉnh sửa
                </button>
              )}
            </div>
          </form>

          <section className="section-card">
            <div className="section-card-header">
              <h2>Danh sách đề xuất của bạn ({proposals.length})</h2>
            </div>

            {proposals.length === 0 ? (
              <div className="compact-empty">
                Bạn chưa có đề xuất nào. Hãy điền biểu mẫu ở trên để khởi tạo dự án đầu tiên.
              </div>
            ) : (
              <div className="item-list">
                {proposals.map((item) => {
                  const badge = projectStatusBadge(item.status);
                  const canEdit =
                    item.status === ProjectStatus.DRAFT ||
                    item.status === ProjectStatus.CHANGES_REQUESTED;
                  return (
                    <article key={item.id} className="item-card item-card-subtle">
                      <div className="item-card-head">
                        <div>
                          <h3 className="item-card-title">
                            {item.code} — {item.title}
                          </h3>
                          <div className="item-card-meta">
                            <span className="tnum">
                              Nhóm: {item.minTeamSize}–{item.maxTeamSize} SV
                            </span>
                            <span className="tnum">Thời lượng: {item.durationWeeks} tuần</span>
                            <span className="tnum">
                              Ngân sách: {item.budgetAmount.toLocaleString('vi-VN')} VNĐ
                            </span>
                            {item.requiresInterview && <span>Có phỏng vấn</span>}
                          </div>
                        </div>
                        <span className={`status-badge ${badge.cls}`}>{badge.label}</span>
                      </div>

                      <p style={{ margin: 0 }}>{item.summary}</p>
                      <div className="item-card-meta">
                        <span>Kỹ năng:</span>
                        {item.requiredSkills.map((sk) => (
                          <span key={sk} className="status-badge badge-neutral">
                            {sk}
                          </span>
                        ))}
                      </div>

                      {item.reviewNote && (
                        <div className="alert alert-warning" style={{ marginBottom: 0 }}>
                          <strong>Phản hồi từ Lab Admin:</strong> {item.reviewNote}
                        </div>
                      )}

                      <div className="action-bar" style={{ marginTop: 4 }}>
                        {canEdit && (
                          <>
                            <button
                              type="button"
                              className="button-secondary button-sm"
                              onClick={() => handleSelectEdit(item)}
                            >
                              Chỉnh sửa
                            </button>
                            <button
                              type="button"
                              className="button-primary button-sm"
                              onClick={() => void handleSubmitToLab(item.id)}
                              disabled={loading}
                            >
                              Gửi Lab xét duyệt
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          className="button-outline button-sm"
                          onClick={() => {
                            setSelectedProjectId(item.id);
                            setActiveTab('CHANGE_REQUESTS');
                          }}
                        >
                          Yêu cầu đổi phạm vi / hủy
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}

      {activeTab === 'CHANGE_REQUESTS' && (
        <>
          <form onSubmit={handleCreateChangeRequest} className="section-card">
            <div className="section-card-header">
              <h2>Gửi yêu cầu thay đổi phạm vi hoặc hủy dự án</h2>
            </div>

            {proposals.length === 0 ? (
              <div className="compact-empty">
                Cần có ít nhất 1 dự án đã công bố hoặc đang triển khai để gửi yêu cầu thay đổi.
              </div>
            ) : (
              <>
                <div className="form-grid">
                  <div className="form-field">
                    <label htmlFor="cr-project">Chọn dự án *</label>
                    <select
                      id="cr-project"
                      value={selectedProjectId}
                      onChange={(e) => setSelectedProjectId(e.target.value)}
                    >
                      {proposals.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.code} — {p.title} ({projectStatusBadge(p.status).label})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-field">
                    <label htmlFor="cr-type">Loại yêu cầu *</label>
                    <select
                      id="cr-type"
                      value={requestType}
                      onChange={(e) =>
                        setRequestType(e.target.value as 'SCOPE_CHANGE' | 'CANCEL')
                      }
                    >
                      <option value="SCOPE_CHANGE">Điều chỉnh phạm vi / ngân sách / thời lượng</option>
                      <option value="CANCEL">Đề nghị hủy dự án</option>
                    </select>
                  </div>

                  <div className="form-field form-field-full">
                    <label htmlFor="cr-reason">Lý do đề xuất thay đổi *</label>
                    <textarea
                      id="cr-reason"
                      rows={2}
                      required
                      value={crReason}
                      onChange={(e) => setCrReason(e.target.value)}
                      placeholder="Nêu rõ lý do nghiệp vụ hoặc bối cảnh phát sinh..."
                    />
                  </div>

                  <div className="form-field form-field-full">
                    <label htmlFor="cr-impact">Đánh giá tác động tới tiến độ &amp; nhóm sinh viên *</label>
                    <textarea
                      id="cr-impact"
                      rows={2}
                      required
                      value={crImpact}
                      onChange={(e) => setCrImpact(e.target.value)}
                      placeholder="Nêu rõ ảnh hưởng đến milestone, khối lượng công việc và kế hoạch nghiệm thu..."
                    />
                  </div>

                  {requestType === 'SCOPE_CHANGE' && (
                    <>
                      <div className="form-field form-field-full">
                        <label htmlFor="cr-deliv">Sản phẩm bàn giao cập nhật (nếu có)</label>
                        <input
                          id="cr-deliv"
                          type="text"
                          value={proposedDeliverables}
                          onChange={(e) => setProposedDeliverables(e.target.value)}
                          placeholder="Để trống nếu giữ nguyên deliverables hiện tại"
                        />
                      </div>

                      <div className="form-field">
                        <label htmlFor="cr-budget">Ngân sách đề xuất mới (VNĐ)</label>
                        <input
                          id="cr-budget"
                          type="number"
                          min={1000000}
                          step={500000}
                          value={proposedBudget}
                          onChange={(e) => setProposedBudget(Number(e.target.value))}
                        />
                      </div>

                      <div className="form-field">
                        <label htmlFor="cr-weeks">Thời lượng mới (tuần)</label>
                        <input
                          id="cr-weeks"
                          type="number"
                          min={2}
                          max={52}
                          value={proposedWeeks}
                          onChange={(e) => setProposedWeeks(Number(e.target.value))}
                        />
                      </div>
                    </>
                  )}
                </div>

                <div className="action-bar">
                  <button
                    type="submit"
                    className={requestType === 'CANCEL' ? 'button-danger' : 'button-primary'}
                    disabled={loading}
                  >
                    {loading
                      ? 'Đang gửi...'
                      : requestType === 'CANCEL'
                        ? 'Gửi đề nghị hủy dự án'
                        : 'Gửi yêu cầu điều chỉnh phạm vi'}
                  </button>
                </div>
              </>
            )}
          </form>

          <section className="section-card">
            <div className="section-card-header">
              <h2>Lịch sử yêu cầu thay đổi ({changeRequests.length})</h2>
            </div>

            {changeRequests.length === 0 ? (
              <div className="compact-empty">Chưa có yêu cầu thay đổi hay hủy dự án nào.</div>
            ) : (
              <div className="item-list">
                {changeRequests.map((cr) => {
                  const badge = changeRequestBadge(cr.status);
                  return (
                    <article key={cr.id} className="item-card item-card-subtle">
                      <div className="item-card-head">
                        <div>
                          <h3 className="item-card-title">
                            {cr.code} — {cr.projectCode} ({cr.projectTitle})
                          </h3>
                          <div className="item-card-meta">
                            <span>
                              Loại:{' '}
                              <strong>
                                {cr.requestType === 'SCOPE_CHANGE'
                                  ? 'Điều chỉnh phạm vi'
                                  : 'Hủy dự án'}
                              </strong>
                            </span>
                            <span className="tnum">
                              Ngày tạo: {new Date(cr.createdAt).toLocaleDateString('vi-VN')}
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
                          <span>Ảnh hưởng</span>
                          <strong>{cr.impactSummary}</strong>
                        </div>
                      </div>

                      {cr.reviewNote && (
                        <div className="alert alert-info" style={{ marginBottom: 0 }}>
                          <strong>Phản hồi của Lab:</strong> {cr.reviewNote}
                        </div>
                      )}

                      {cr.status === 'PENDING_APPROVAL' && (
                        <div className="action-bar" style={{ marginTop: 4 }}>
                          <button
                            type="button"
                            className="button-secondary button-sm"
                            onClick={() => void handleWithdrawChangeRequest(cr.id)}
                          >
                            Rút lại yêu cầu
                          </button>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
};
