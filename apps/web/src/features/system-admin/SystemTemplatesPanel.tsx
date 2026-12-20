import React, { useEffect, useState } from 'react';
import { useAuth } from '../../core/auth/AuthContext';
import { API_BASE } from '../../core/config/api';

interface SystemTemplateItem {
  id: string;
  name: string;
  kind: 'TASK' | 'MILESTONE' | 'REPORT';
  version: string;
  approvalStatus: 'APPROVED' | 'ARCHIVED' | 'DEMO/NOT_APPROVED';
  documentName: string;
  requiredFields: string[];
}

export const SystemTemplatesPanel: React.FC = () => {
  const { accessToken } = useAuth();
  const [templates, setTemplates] = useState<SystemTemplateItem[]>([]);
  const [tplId, setTplId] = useState('');
  const [tplName, setTplName] = useState('');
  const [tplKind, setTplKind] = useState<'TASK' | 'MILESTONE' | 'REPORT'>('TASK');
  const [tplVersion, setTplVersion] = useState('1.0.0');
  const [tplFields, setTplFields] = useState('title, description, dueAt, deliverable');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const loadTemplates = async () => {
    if (!accessToken) return;
    const res = await fetch(`${API_BASE}/templates`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (res.ok) {
      setTemplates(await res.json());
    }
  };

  useEffect(() => {
    void loadTemplates();
  }, [accessToken]);

  const handleSaveTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessToken) return;
    setStatusMsg(null);
    setErrorMsg(null);
    setBusy(true);
    try {
      const res = await fetch(`${API_BASE}/system-admin/templates`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          id: tplId.trim(),
          name: tplName.trim(),
          kind: tplKind,
          version: tplVersion.trim(),
          documentName: `${tplId.trim().toLowerCase()}-template.csv`,
          requiredFields: tplFields
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          approvalStatus: 'APPROVED',
        }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.message || 'Không thể lưu biểu mẫu chuẩn.');
      setStatusMsg(`Đã lưu biểu mẫu chuẩn ${body.id} (v${body.version}).`);
      setTplId('');
      setTplName('');
      await loadTemplates();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Lưu biểu mẫu thất bại.');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleStatus = async (tpl: SystemTemplateItem) => {
    if (!accessToken) return;
    const nextStatus = tpl.approvalStatus === 'ARCHIVED' ? 'APPROVED' : 'ARCHIVED';
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch(
        `${API_BASE}/system-admin/templates/${encodeURIComponent(tpl.id)}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ status: nextStatus }),
        },
      );
      if (!res.ok) throw new Error('Không thể đổi trạng thái biểu mẫu.');
      setStatusMsg(`Đã cập nhật ${tpl.id} sang ${nextStatus}.`);
      await loadTemplates();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Lỗi cập nhật biểu mẫu.');
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadCsv = async (tpl: SystemTemplateItem) => {
    if (!accessToken) return;
    const res = await fetch(
      `${API_BASE}/templates/${encodeURIComponent(tpl.id)}/download`,
      { headers: { Authorization: `Bearer ${accessToken}` } },
    );
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = tpl.documentName.endsWith('.csv')
      ? tpl.documentName
      : `${tpl.id.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="section-card">
      <div className="section-card-header">
        <h2>Quản trị biểu mẫu chuẩn Excel/CSV ({templates.length})</h2>
      </div>

      {statusMsg && <div className="alert alert-success">{statusMsg}</div>}
      {errorMsg && <div className="alert alert-error">{errorMsg}</div>}

      <form
        onSubmit={handleSaveTemplate}
        className="form-grid"
        style={{ border: 0, boxShadow: 'none', padding: 0, marginBottom: 18, background: 'transparent' }}
      >
        <div className="form-field">
          <label htmlFor="tpl-id">Mã biểu mẫu *</label>
          <input
            id="tpl-id"
            required
            placeholder="VD: SPRINT-CHECKLIST"
            value={tplId}
            onChange={(e) => setTplId(e.target.value)}
          />
        </div>
        <div className="form-field">
          <label htmlFor="tpl-name">Tên biểu mẫu *</label>
          <input
            id="tpl-name"
            required
            placeholder="VD: Bảng phân rã công việc Sprint"
            value={tplName}
            onChange={(e) => setTplName(e.target.value)}
          />
        </div>
        <div className="form-field">
          <label htmlFor="tpl-kind">Phân loại</label>
          <select
            id="tpl-kind"
            value={tplKind}
            onChange={(e) => setTplKind(e.target.value as 'TASK' | 'MILESTONE' | 'REPORT')}
          >
            <option value="TASK">TASK (Phân rã công việc)</option>
            <option value="MILESTONE">MILESTONE (Cột mốc nghiệm thu)</option>
            <option value="REPORT">REPORT (Báo cáo tiến độ)</option>
          </select>
        </div>
        <div className="form-field">
          <label htmlFor="tpl-version">Phiên bản *</label>
          <input
            id="tpl-version"
            required
            value={tplVersion}
            onChange={(e) => setTplVersion(e.target.value)}
          />
        </div>
        <div className="form-field form-field-full">
          <label htmlFor="tpl-fields">Các cột bắt buộc (phân tách bằng dấu phẩy)</label>
          <input
            id="tpl-fields"
            value={tplFields}
            onChange={(e) => setTplFields(e.target.value)}
          />
        </div>
        <div className="form-field-full action-bar" style={{ marginTop: 0 }}>
          <button type="submit" className="button button-primary button-sm" disabled={busy}>
            Lưu &amp; Phát hành biểu mẫu
          </button>
        </div>
      </form>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Mã</th>
              <th>Tên biểu mẫu</th>
              <th>Loại</th>
              <th>Phiên bản</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {templates.length === 0 && (
              <tr>
                <td colSpan={6} className="compact-empty">
                  Chưa có biểu mẫu chuẩn nào trong hệ thống.
                </td>
              </tr>
            )}
            {templates.map((tpl) => (
              <tr key={tpl.id}>
                <td className="mono-code">{tpl.id}</td>
                <td><strong>{tpl.name}</strong></td>
                <td><span className="status-badge badge-info">{tpl.kind}</span></td>
                <td className="mono-code">v{tpl.version}</td>
                <td>
                  <span
                    className={`status-badge ${
                      tpl.approvalStatus === 'APPROVED'
                        ? 'badge-success'
                        : tpl.approvalStatus === 'ARCHIVED'
                          ? 'badge-neutral'
                          : 'badge-warning'
                    }`}
                  >
                    {tpl.approvalStatus === 'APPROVED'
                      ? 'Đang áp dụng'
                      : tpl.approvalStatus === 'ARCHIVED'
                        ? 'Đã lưu trữ'
                        : 'Bản nháp / Chưa duyệt'}
                  </span>
                </td>
                <td>
                  <div className="btn-group" style={{ marginTop: 0 }}>
                    <button
                      type="button"
                      className="button button-outline button-sm"
                      onClick={() => void handleDownloadCsv(tpl)}
                    >
                      Tải mẫu CSV
                    </button>
                    <button
                      type="button"
                      className="button button-secondary button-sm"
                      disabled={busy}
                      onClick={() => void handleToggleStatus(tpl)}
                    >
                      {tpl.approvalStatus === 'ARCHIVED' ? 'Kích hoạt' : 'Lưu trữ'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};
