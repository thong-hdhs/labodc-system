import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getHomePathForRole, useAuth } from './AuthContext';
import { UserRole } from '@labodc/shared-types';

type AuthMode = 'LOGIN' | 'REGISTER';

export const LoginPage: React.FC = () => {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<AuthMode>('LOGIN');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<
    UserRole.ENTERPRISE | UserRole.TALENT | UserRole.MENTOR
  >(UserRole.ENTERPRISE);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setEmail('');
    setPassword('');
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const loggedInUser =
        mode === 'LOGIN'
          ? await login(email.trim(), password)
          : await register({
              email: email.trim(),
              password,
              fullName: fullName.trim(),
              role,
            });
      navigate(getHomePathForRole(loggedInUser.role));
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : mode === 'LOGIN'
            ? 'Đăng nhập thất bại'
            : 'Đăng ký thất bại';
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
          <h1>
            Dự án doanh nghiệp.
            <br />
            Kinh nghiệm sinh viên.
          </h1>
          <p>
            LabODC là không gian vận hành minh bạch cho doanh nghiệp, mentor và sinh viên UTH cùng triển khai dự án thực tế.
          </p>
        </div>
        <div className="login-stats" aria-label="Cơ cấu phân bổ minh bạch">
          <div>
            <strong>70%</strong>
            <span>Nhóm Sinh viên</span>
          </div>
          <div>
            <strong>20%</strong>
            <span>Mentor Hướng dẫn</span>
          </div>
          <div>
            <strong>10%</strong>
            <span>Quỹ Vận hành Lab</span>
          </div>
        </div>
      </section>

      <section className="login-panel" aria-label={mode === 'LOGIN' ? 'Đăng nhập' : 'Đăng ký'}>
        <div className="login-card">
          <p className="eyebrow">Cổng truy cập LabODC</p>
          <h2>{mode === 'LOGIN' ? 'Chào mừng trở lại' : 'Tạo tài khoản mới'}</h2>
          <p className="login-lead">
            {mode === 'LOGIN'
              ? 'Đăng nhập để tiếp tục công việc và dự án của bạn.'
              : 'Đăng ký nhanh cho Doanh nghiệp đối tác, Mentor hoặc Sinh viên UTH.'}
          </p>

          <div className="auth-mode-tabs" role="tablist" aria-label="Chế độ xác thực">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'LOGIN'}
              className={`auth-mode-tab ${mode === 'LOGIN' ? 'active' : ''}`}
              onClick={() => switchMode('LOGIN')}
            >
              Đăng nhập
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'REGISTER'}
              className={`auth-mode-tab ${mode === 'REGISTER' ? 'active' : ''}`}
              onClick={() => switchMode('REGISTER')}
            >
              Đăng ký
            </button>
          </div>

          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="login-form" autoComplete="off">
            {mode === 'REGISTER' && (
              <>
                <label>
                  Họ và tên / Tên người đại diện
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Nguyễn Văn A"
                  />
                </label>

                <label>
                  Vai trò tham gia
                  <select
                    value={role}
                    onChange={(e) =>
                      setRole(
                        e.target.value as
                          | UserRole.ENTERPRISE
                          | UserRole.TALENT
                          | UserRole.MENTOR,
                      )
                    }
                  >
                    <option value={UserRole.ENTERPRISE}>Doanh nghiệp đối tác</option>
                    <option value={UserRole.TALENT}>Sinh viên tham gia (Talent)</option>
                    <option value={UserRole.MENTOR}>Mentor hướng dẫn</option>
                  </select>
                </label>
              </>
            )}

            <label htmlFor="login-email">
              Email
              <input
                id="login-email"
                name="labodc_email"
                type="email"
                required
                autoComplete="off"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={
                  mode === 'LOGIN'
                    ? 'Nhập địa chỉ email của bạn'
                    : role === UserRole.ENTERPRISE
                      ? 'lienhe@congty.vn'
                      : role === UserRole.MENTOR
                        ? 'giangvien@uth.edu.vn'
                        : 'sinhvien@student.uth.edu.vn'
                }
              />
            </label>

            <div className="form-field">
              <label htmlFor="login-password">Mật khẩu</label>
              <span className="password-field">
                <input
                  id="login-password"
                  name="labodc_password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={mode === 'REGISTER' ? 8 : undefined}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'REGISTER' ? 'Tối thiểu 8 ký tự' : 'Nhập mật khẩu'}
                />
                <button
                  className="password-toggle"
                  type="button"
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((visible) => !visible)}
                >
                  {showPassword ? (
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M3 3l18 18M10.6 10.7a2 2 0 002.7 2.7M9.9 4.2A10.8 10.8 0 0112 4c5.5 0 9.5 5.2 9.5 8a12 12 0 01-2.1 3.4M6.2 6.2A11.8 11.8 0 002.5 12c0 2.8 4 8 9.5 8a9.5 9.5 0 004-.9" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M2.5 12s4-8 9.5-8 9.5 8 9.5 8-4 8-9.5 8-9.5-8-9.5-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </span>
            </div>

            <button className="button button-primary button-full" type="submit" disabled={loading}>
              {loading
                ? mode === 'LOGIN'
                  ? 'Đang đăng nhập...'
                  : 'Đang tạo tài khoản...'
                : mode === 'LOGIN'
                  ? 'Đăng nhập'
                  : 'Đăng ký & Bắt đầu'}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
};

const LinkBrand = () => (
  <div className="login-brand" aria-label="LabODC">
    <span className="brand-mark" aria-hidden="true">
      L
    </span>
    <span>
      <strong>LabODC</strong>
      <small>UTH Collaboration</small>
    </span>
  </div>
);
