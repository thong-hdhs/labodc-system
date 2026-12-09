import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { UserRole } from '@labodc/shared-types';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const loggedInUser = await login(email, password);
      switch (loggedInUser.role) {
        case UserRole.SYSTEM_ADMIN:
          navigate('/system-admin');
          break;
        case UserRole.LAB_ADMIN:
          navigate('/lab-admin');
          break;
        case UserRole.ENTERPRISE:
          navigate('/enterprise');
          break;
        case UserRole.MENTOR:
          navigate('/mentor/applications');
          break;
        default:
          navigate('/talent');
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Đăng nhập thất bại';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">
      <section className="login-story" aria-label="Giới thiệu LabODC">
        <LinkBrand />
        <div className="login-story-copy">
          <p className="eyebrow">Kết nối thực tế - Phát triển cùng nhau</p>
          <h1>Dự án doanh nghiệp.<br />Kinh nghiệm sinh viên.</h1>
          <p>LabODC là không gian vận hành minh bạch cho doanh nghiệp, mentor và sinh viên UTH.</p>
        </div>
        <div className="login-stats" aria-label="Thống kê nền tảng">
          <div><strong>70%</strong><span>Nhóm Talent</span></div>
          <div><strong>20%</strong><span>Mentor</span></div>
          <div><strong>10%</strong><span>Vận hành Lab</span></div>
        </div>
      </section>
      <section className="login-panel" aria-label="Đăng nhập">
        <div className="login-card">
          <p className="eyebrow">Cổng truy cập LabODC</p>
          <h2>Chào mừng trở lại</h2>
          <p className="login-lead">Đăng nhập để tiếp tục công việc và dự án của bạn.</p>
          {error && <div className="alert alert-error" role="alert">{error}</div>}
          <form onSubmit={handleSubmit} className="login-form">
            <label>
              Email
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ten@congty.vn"
              />
            </label>
            <label>
              Mật khẩu
              <span className="password-field">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu"
                />
                <button
                  className="password-toggle"
                  type="button"
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((visible) => !visible)}
                >
                  {showPassword ? (
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 10.7a2 2 0 002.7 2.7M9.9 4.2A10.8 10.8 0 0112 4c5.5 0 9.5 5.2 9.5 8a12 12 0 01-2.1 3.4M6.2 6.2A11.8 11.8 0 002.5 12c0 2.8 4 8 9.5 8a9.5 9.5 0 004-.9" /></svg>
                  ) : (
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12s4-8 9.5-8 9.5 8 9.5 8-4 8-9.5 8-9.5-8-9.5-8z" /><circle cx="12" cy="12" r="3" /></svg>
                  )}
                </button>
              </span>
            </label>
            <button className="button button-primary button-full" type="submit" disabled={loading}>
              {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
};

const LinkBrand = () => (
  <div className="login-brand" aria-label="LabODC">
    <span className="brand-mark" aria-hidden="true">L</span>
    <span><strong>LabODC</strong><small>UTH Collaboration</small></span>
  </div>
);