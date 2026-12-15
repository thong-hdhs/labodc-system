import React, { useCallback, useEffect, useState } from 'react';
import { API_BASE } from '../../core/config/api';

interface FinanceMilestone {
  id: string;
  title: string;
  description: string;
  amount: number;
  status: string;
  deliverableUrl: string | null;
  deliverableNote: string | null;
  submittedAt: string | null;
  acceptedAt: string | null;
  lastRevisionNote?: string | null;
}

interface ProjectLedgerResponse {
  milestones?: FinanceMilestone[];
}

interface MilestoneDeliverablesPanelProps {
  projectId: string;
  token: string;
  canSubmit: boolean;
}

function formatMilestoneStatus(status: string): { label: string; cls: string } {
  switch (status) {
    case 'PLANNED':
      return { label: 'Chờ doanh nghiệp ký quỹ', cls: 'badge-neutral' };
    case 'ESCROW_PAID':
      return { label: 'Đã ký quỹ · Sẵn sàng bàn giao', cls: 'badge-warn' };
    case 'SUBMITTED':
      return { label: 'Đã nộp · Chờ DN nghiệm thu', cls: 'badge-info' };
    case 'ACCEPTED':
    case 'DISBURSED':
      return { label: 'Đã nghiệm thu & Tách quỹ 70/20/10', cls: 'badge-success' };
    case 'REFUNDED':
      return { label: 'Đã hoàn quỹ', cls: 'badge-danger' };
    default:
      return { label: status, cls: 'badge-neutral' };
  }
}

export const MilestoneDeliverablesPanel: React.FC<MilestoneDeliverablesPanelProps> = ({
  projectId,
  token,
  canSubmit,
}) => {
  const [milestones, setMilestones] = useState<FinanceMilestone[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, { url: string; note: string }>>({});

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(
        `${API_BASE}/payments/projects/${encodeURIComponent(projectId)}/ledger`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      if (response.status === 403 || response.status === 404) {
        setMilestones([]);
        return;
      }
      const data = (await response.json()) as ProjectLedgerResponse;
      if (!response.ok) {
        throw new Error('Không thể tải danh sách cột mốc bàn giao.');
      }
      setMilestones(Array.isArray(data.milestones) ? data.milestones : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lỗi tải cột mốc bàn giao.');
    } finally {
      setLoading(false);
    }
  }, [projectId, token]);

  useEffect(() => {
    void load();
  }, [load]);

  const submitDeliverable = async (milestoneId: string) => {
    const draft = drafts[milestoneId] ?? { url: '', note: '' };
    if (!draft.url.trim() || !draft.note.trim()) return;
    setBusyId(milestoneId);
    setError('');
    setNotice('');
    try {
      const response = await fetch(
        `${API_BASE}/payments/milestones/${encodeURIComponent(milestoneId)}/submit-deliverable`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            deliverableUrl: draft.url.trim(),
            deliverableNote: draft.note.trim(),
          }),
        },
      );
      const body = (await response.json()) as { message?: string };
      if (!response.ok) {
        throw new Error(body.message || 'Không thể nộp sản phẩm bàn giao cột mốc.');
      }
      setNotice('Đã nộp sản phẩm bàn giao cho Doanh nghiệp nghiệm thu.');
      setDrafts((prev) => ({ ...prev, [milestoneId]: { url: '', note: '' } }));
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nộp sản phẩm thất bại.');
    } finally {
      setBusyId('');
    }
  };

  if (loading) {
    return <p className="ops-note">Đang tải danh sách cột mốc bàn giao với Doanh nghiệp...</p>;
  }

  return (
    <section className="section-card" style={{ marginTop: 20 }}>
      <div className="section-card-header" style={{ marginBottom: 14, paddingBottom: 12 }}>
        <h3 style={{ margin: 0 }}>Bàn giao sản phẩm Cột mốc (70/20/10)</h3>
      </div>

      {error && (
        <div className="alert alert-error" role="alert" style={{ marginBottom: 12 }}>
          {error}
        </div>
      )}
      {notice && (
        <div className="alert alert-success" role="status" style={{ marginBottom: 12 }}>
          {notice}
        </div>
      )}

      {milestones.length === 0 ? (
        <p className="compact-empty">
          Doanh nghiệp chưa khởi tạo cột mốc nghiệm thu tài chính cho dự án này.
        </p>
      ) : (
        <div style={{ display: 'grid', gap: 10 }}>
          {milestones.map((ms) => {
            const st = formatMilestoneStatus(ms.status);
            const draft = drafts[ms.id] ?? { url: ms.deliverableUrl ?? '', note: '' };
            const isOpen = expandedId === ms.id;
            return (
              <article key={ms.id} className="compact-row-card">
                <div
                  className="compact-row-header"
                  role="button"
                  tabIndex={0}
                  aria-expanded={isOpen}
                  onClick={() => setExpandedId(isOpen ? null : ms.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setExpandedId(isOpen ? null : ms.id);
                    }
                  }}
                >
                  <div className="compact-row-main">
                    <h4 className="compact-row-title">{ms.title}</h4>
                    <p className="compact-row-meta">
                      Giá trị: <strong>{ms.amount.toLocaleString('vi-VN')} VNĐ</strong> · {ms.description}
                    </p>
                  </div>
                  <div className="compact-row-actions">
                    <span className={`status-badge ${st.cls}`}>{st.label}</span>
                    <span className={`row-chevron ${isOpen ? 'open' : ''}`} aria-hidden="true">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M9 18l6-6-6-6" />
                      </svg>
                    </span>
                  </div>
                </div>

                {isOpen && (
                  <div className="compact-row-detail">
                    {ms.lastRevisionNote && ms.status === 'ESCROW_PAID' && (
                      <div className="alert alert-error" role="alert" style={{ marginBottom: 12 }}>
                        <strong>Doanh nghiệp yêu cầu chỉnh sửa:</strong> {ms.lastRevisionNote}
                      </div>
                    )}

                    {ms.deliverableUrl && (
                      <p>
                        <strong>Sản phẩm đã bàn giao:</strong>{' '}
                        <a href={ms.deliverableUrl} target="_blank" rel="noreferrer">
                          {ms.deliverableUrl}
                        </a>
                        {ms.deliverableNote && <> — {ms.deliverableNote}</>}
                      </p>
                    )}

                    {canSubmit && ms.status === 'ESCROW_PAID' && (
                      <form
                        className="form-grid"
                        style={{ marginTop: 10 }}
                        onSubmit={(e) => {
                          e.preventDefault();
                          void submitDeliverable(ms.id);
                        }}
                      >
                        <label className="form-field form-field-full">
                          Đường dẫn sản phẩm bàn giao (GitHub Release / Demo / Drive URL)
                          <input
                            type="url"
                            required
                            placeholder="https://github.com/uth-labodc/project/releases/tag/v1.0.0"
                            value={draft.url}
                            onChange={(e) =>
                              setDrafts((prev) => ({
                                ...prev,
                                [ms.id]: { ...draft, url: e.target.value },
                              }))
                            }
                          />
                        </label>
                        <label className="form-field form-field-full">
                          Ghi chú bàn giao gửi Doanh nghiệp
                          <textarea
                            required
                            rows={2}
                            placeholder="Tóm tắt các tính năng đã hoàn thiện, hướng dẫn kiểm thử nghiệm thu..."
                            value={draft.note}
                            onChange={(e) =>
                              setDrafts((prev) => ({
                                ...prev,
                                [ms.id]: { ...draft, note: e.target.value },
                              }))
                            }
                          />
                        </label>
                        <div className="form-field-full btn-group" style={{ marginTop: 0 }}>
                          <button
                            type="submit"
                            className="button button-primary"
                            disabled={busyId === ms.id}
                          >
                            {busyId === ms.id
                              ? 'Đang nộp sản phẩm...'
                              : 'Nộp sản phẩm cho Doanh nghiệp nghiệm thu'}
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
