import React, { FormEvent, useEffect, useState } from 'react';
import { useAuth } from '../../core/auth/AuthContext';
import { API_BASE } from '../../core/config/api';
import { FileAttachmentsPanel } from '../files/FileAttachmentsPanel';

interface TalentProfile {
  userId: string;
  email: string;
  studentId: string;
  fullName: string;
  faculty: string | null;
  major: string | null;
  cohort: string | null;
  bio: string | null;
  skills: string[];
  certifications: string[];
}

interface ProfileForm {
  studentId: string;
  fullName: string;
  faculty: string;
  major: string;
  cohort: string;
  bio: string;
  skills: string;
  certifications: string;
}

const emptyForm = (fullName = ''): ProfileForm => ({
  studentId: '',
  fullName,
  faculty: '',
  major: '',
  cohort: '',
  bio: '',
  skills: '',
  certifications: '',
});

const splitItems = (value: string): string[] =>
  value.split(',').map((item) => item.trim()).filter(Boolean);

export const TalentProfilePage: React.FC = () => {
  const { user, accessToken } = useAuth();
  const [form, setForm] = useState<ProfileForm>(() => emptyForm(user?.fullName));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const loadProfile = async () => {
      if (!accessToken) {
        setError('Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại.');
        setLoading(false);
        return;
      }
      try {
        const response = await fetch(`${API_BASE}/talent/me/profile`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (!response.ok) {
          throw new Error(await readError(response));
        }
        const result = (await response.json()) as { profile: TalentProfile | null };
        const profile = result.profile;
        if (profile) {
          setForm({
            studentId: profile.studentId,
            fullName: profile.fullName,
            faculty: profile.faculty ?? '',
            major: profile.major ?? '',
            cohort: profile.cohort ?? '',
            bio: profile.bio ?? '',
            skills: profile.skills.join(', '),
            certifications: profile.certifications.join(', '),
          });
        }
      } catch (loadError) {
        setError('Không thể tải dữ liệu hồ sơ từ máy chủ lúc này. Vui lòng kiểm tra kết nối dịch vụ hoặc thử lại.');
      } finally {
        setLoading(false);
      }
    };
    void loadProfile();
  }, [accessToken]);

  const saveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!accessToken) return;
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const response = await fetch(`${API_BASE}/talent/me/profile`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          studentId: form.studentId,
          fullName: form.fullName,
          faculty: form.faculty,
          major: form.major,
          cohort: form.cohort,
          bio: form.bio,
          skills: splitItems(form.skills),
          certifications: splitItems(form.certifications),
        }),
      });
      if (!response.ok) throw new Error(await readError(response));
      setNotice('Đã lưu hồ sơ Talent.');
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Không thể lưu hồ sơ.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <main><p role="status">Đang tải hồ sơ...</p></main>;

  return (
    <main className="talent-profile-page">
      <header className="page-header">
        <div>
          <p className="eyebrow">Hồ sơ năng lực</p>
          <h1>Hồ sơ Talent</h1>
        </div>
      </header>
      <p>Email tài khoản: {user?.email}</p>
      {error && <p role="alert">{error}</p>}
      {notice && <p role="status">{notice}</p>}
      <form className="profile-form" onSubmit={saveProfile}>
        <section className="section-card" aria-labelledby="personal-heading">
          <div className="section-card-header"><h2 id="personal-heading">Thông tin cá nhân & Học vấn</h2></div>
          <div className="form-grid">
            <label className="form-field">Mã sinh viên *<input required maxLength={64} value={form.studentId} onChange={(event) => setForm({ ...form, studentId: event.target.value })} /></label>
            <label className="form-field">Họ và tên *<input required maxLength={160} value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} /></label>
            <label className="form-field">Khoa<input maxLength={160} value={form.faculty} onChange={(event) => setForm({ ...form, faculty: event.target.value })} /></label>
            <label className="form-field">Ngành học<input maxLength={160} value={form.major} onChange={(event) => setForm({ ...form, major: event.target.value })} /></label>
            <label className="form-field">Khóa / năm học<input maxLength={80} value={form.cohort} onChange={(event) => setForm({ ...form, cohort: event.target.value })} /></label>
            <label className="form-field form-field-full">Giới thiệu<textarea maxLength={2000} rows={4} value={form.bio} onChange={(event) => setForm({ ...form, bio: event.target.value })} /></label>
          </div>
        </section>
        <section className="section-card" aria-labelledby="skills-heading">
          <div className="section-card-header"><h2 id="skills-heading">Kỹ năng & Chứng chỉ</h2></div>
          <div className="form-grid">
            <label className="form-field">Kỹ năng<input value={form.skills} onChange={(event) => setForm({ ...form, skills: event.target.value })} /><span className="field-helper">Phân cách bằng dấu phẩy</span></label>
            <label className="form-field">Chứng chỉ<input value={form.certifications} onChange={(event) => setForm({ ...form, certifications: event.target.value })} /><span className="field-helper">Phân cách bằng dấu phẩy</span></label>
          </div>
        </section>
        <div className="action-bar"><button type="submit" className="button-primary" disabled={saving}>{saving ? 'Đang lưu...' : 'Lưu hồ sơ'}</button></div>
      </form>

      <section className="section-card" aria-labelledby="files-heading">
        <div className="section-card-header"><h2 id="files-heading">Ảnh đại diện & Hồ sơ năng lực</h2></div>
        <div className="form-grid">
          <section aria-labelledby="avatar-heading"><h3 id="avatar-heading">Ảnh đại diện</h3><FileAttachmentsPanel category="AVATAR" /></section>
          <section aria-labelledby="portfolio-heading"><h3 id="portfolio-heading">Portfolio</h3><FileAttachmentsPanel category="PORTFOLIO" /></section>
        </div>
      </section>
    </main>
  );
};

async function readError(response: Response): Promise<string> {
  const body = await response.json().catch(() => ({} as { message?: string }));
  return body.message || `Yêu cầu thất bại (${response.status}).`;
}
