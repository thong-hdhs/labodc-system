import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../core/auth/AuthContext';
import { API_BASE } from '../../core/config/api';

interface EnterpriseProfileForm {
  id?: string;
  companyName: string;
  taxCode: string;
  industry: string;
  address: string;
  website: string;
  description: string;
  representativeName: string;
  contactEmail: string;
  contactPhone: string;
  verificationStatus?: 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED';
  verificationNote?: string | null;
}

const verificationLabel = (
  status?: 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED',
): { text: string; badgeClass: string } => {
  if (status === 'VERIFIED') {
    return { text: 'Đã xác thực (VERIFIED)', badgeClass: 'badge-success' };
  }
  if (status === 'REJECTED') {
    return { text: 'Bị từ chối (REJECTED)', badgeClass: 'badge-danger' };
  }
  if (status === 'PENDING_VERIFICATION') {
    return { text: 'Chờ Lab xác thực', badgeClass: 'badge-warning' };
  }
  return { text: 'Chưa khởi tạo hồ sơ', badgeClass: 'badge-neutral' };
};

export const EnterpriseProfilePage: React.FC = () => {
  const { user, accessToken } = useAuth();
  const [form, setForm] = useState<EnterpriseProfileForm>({
    companyName: '',
    taxCode: '',
    industry: '',
    address: '',
    website: '',
    description: '',
    representativeName: user?.fullName || '',
    contactEmail: user?.email || '',
    contactPhone: '',
  });
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (!accessToken) return;
    fetch(`${API_BASE}/enterprises/profile/me`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
      .then(async (res) => {
        if (res.ok) {
          const data = await res.json();
          setForm({
            id: data.id,
            companyName: data.companyName || '',
            taxCode: data.taxCode || '',
            industry: data.industry || '',
            address: data.address || '',
            website: data.website || '',
            description: data.description || '',
            representativeName: data.representativeName || '',
            contactEmail: data.contactEmail || '',
            contactPhone: data.contactPhone || '',
            verificationStatus: data.verificationStatus,
            verificationNote: data.verificationNote,
          });
        }
      })
      .catch(() => {
        // Chưa có hồ sơ, cho phép điền mới
      });
  }, [accessToken]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    setErrorMsg(null);
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/enterprises/profile`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(form),
      });

      const body = await res.json();
      if (!res.ok) {
        throw new Error(body.message || 'Cập nhật hồ sơ doanh nghiệp thất bại');
      }

      setForm((prev) => ({
        ...prev,
        id: body.id,
        verificationStatus: body.verificationStatus,
        verificationNote: body.verificationNote,
      }));
      setStatusMsg('Đã lưu hồ sơ pháp nhân doanh nghiệp thành công.');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Lỗi không xác định');
    } finally {
      setLoading(false);
    }
  };

  const badge = verificationLabel(form.verificationStatus);

  return (
    <main className="page-stack">
      <header className="page-header">
        <div>
          <p className="eyebrow">Pháp nhân đối tác</p>
          <h1>Hồ sơ doanh nghiệp</h1>
        </div>
        <div className="header-actions">
          <span className={`status-badge ${badge.badgeClass}`}>{badge.text}</span>
          {form.verificationStatus === 'VERIFIED' && (
            <Link className="button button-primary" to="/enterprise/proposals">
              Tạo đề xuất dự án
            </Link>
          )}
        </div>
      </header>

      <section className="item-card item-card-subtle">
        <div className="kv-grid">
          <div className="kv-item">
            <span>Tài khoản đăng nhập</span>
            <strong>{user?.email}</strong>
          </div>
          <div className="kv-item">
            <span>Trạng thái xác thực (KYC)</span>
            <strong>{badge.text}</strong>
          </div>
        </div>
        {form.verificationNote && (
          <div className="alert alert-info" style={{ marginBottom: 0 }}>
            <strong>Phản hồi từ Lab Admin:</strong> {form.verificationNote}
          </div>
        )}
      </section>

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

      <form onSubmit={handleSave} className="section-card">
        <div className="section-card-header">
          <h2>Thông tin đăng ký doanh nghiệp</h2>
        </div>

        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="ent-company">Tên pháp nhân công ty *</label>
            <input
              id="ent-company"
              type="text"
              required
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              placeholder="Công ty Cổ phần Công nghệ ABC"
            />
          </div>

          <div className="form-field">
            <label htmlFor="ent-tax">Mã số thuế (10 hoặc 10-3 chữ số) *</label>
            <input
              id="ent-tax"
              type="text"
              required
              value={form.taxCode}
              onChange={(e) => setForm({ ...form, taxCode: e.target.value })}
              placeholder="0312345678"
            />
          </div>

          <div className="form-field">
            <label htmlFor="ent-industry">Lĩnh vực hoạt động *</label>
            <input
              id="ent-industry"
              type="text"
              required
              value={form.industry}
              onChange={(e) => setForm({ ...form, industry: e.target.value })}
              placeholder="Phần mềm, Thương mại điện tử, AI..."
            />
          </div>

          <div className="form-field">
            <label htmlFor="ent-website">Website doanh nghiệp</label>
            <input
              id="ent-website"
              type="url"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              placeholder="https://congty.vn"
            />
          </div>

          <div className="form-field form-field-full">
            <label htmlFor="ent-address">Địa chỉ trụ sở *</label>
            <input
              id="ent-address"
              type="text"
              required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Số nhà, đường, quận/huyện, TP. Hồ Chí Minh"
            />
          </div>

          <div className="form-field">
            <label htmlFor="ent-rep">Người đại diện liên hệ *</label>
            <input
              id="ent-rep"
              type="text"
              required
              value={form.representativeName}
              onChange={(e) => setForm({ ...form, representativeName: e.target.value })}
            />
          </div>

          <div className="form-field">
            <label htmlFor="ent-email">Email liên hệ doanh nghiệp *</label>
            <input
              id="ent-email"
              type="email"
              required
              value={form.contactEmail}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
            />
          </div>

          <div className="form-field">
            <label htmlFor="ent-phone">Số điện thoại liên hệ *</label>
            <input
              id="ent-phone"
              type="tel"
              required
              value={form.contactPhone}
              onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
              placeholder="0901234567"
            />
          </div>

          <div className="form-field form-field-full">
            <label htmlFor="ent-desc">Giới thiệu ngắn về doanh nghiệp</label>
            <textarea
              id="ent-desc"
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Mô tả lĩnh vực, sản phẩm chính hoặc định hướng hợp tác với sinh viên..."
            />
          </div>
        </div>

        <div className="action-bar">
          <button type="submit" className="button-primary" disabled={loading}>
            {loading ? 'Đang lưu...' : 'Lưu hồ sơ doanh nghiệp'}
          </button>
          <Link className="button button-secondary" to="/enterprise/proposals">
            Đi tới Đề xuất dự án
          </Link>
        </div>
      </form>
    </main>
  );
};
