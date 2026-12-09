import React from 'react';
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { UserRole } from '@labodc/shared-types';
import { useAuth } from './AuthContext';

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles }) => {
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();

  if (!isAuthenticated || !user) {
    return <Navigate replace to="/login" />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate replace to="/403-forbidden" />;
  }

  const navItems = getNavItems(user.role);

  return (
    <div className="app-shell">
      <aside className="app-sidebar" aria-label="Điều hướng chính">
        <Link className="brand" to={getHomePath(user.role)} aria-label="LabODC trang chủ">
          <span className="brand-mark" aria-hidden="true">L</span>
          <span>
            <strong>LabODC</strong>
            <small>UTH Collaboration</small>
          </span>
        </Link>
        <nav className="side-nav">
          {navItems.map((item) => (
            <Link
              key={item.to}
              className={location.pathname === item.to ? 'side-nav-link active' : 'side-nav-link'}
              to={item.to}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="sidebar-user">
          <span className="avatar" aria-hidden="true">{initials(user.fullName || user.email)}</span>
          <span className="sidebar-user-copy">
            <strong>{user.fullName || 'Người dùng LabODC'}</strong>
            <small>{getRoleLabel(user.role)}</small>
          </span>
        </div>
      </aside>
      <div className="app-workarea">
        <header className="app-topbar">
          <Link className="mobile-brand" to={getHomePath(user.role)}>
            <span className="brand-mark" aria-hidden="true">L</span>
            <strong>LabODC</strong>
          </Link>
          <span className="topbar-context">{getSectionLabel(location.pathname)}</span>
          <button className="topbar-logout" type="button" onClick={logout}>Đăng xuất</button>
        </header>
        <div className="app-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

const getHomePath = (role: UserRole): string => {
  if (role === UserRole.SYSTEM_ADMIN) return '/system-admin';
  if (role === UserRole.LAB_ADMIN) return '/lab-admin';
  if (role === UserRole.ENTERPRISE) return '/enterprise';
  if (role === UserRole.MENTOR) return '/mentor/applications';
  return '/talent';
};

const getRoleLabel = (role: UserRole): string => {
  const labels: Record<UserRole, string> = {
    [UserRole.SYSTEM_ADMIN]: 'Quản trị hệ thống',
    [UserRole.LAB_ADMIN]: 'Lab Admin',
    [UserRole.ENTERPRISE]: 'Doanh nghiệp',
    [UserRole.MENTOR]: 'Mentor',
    [UserRole.TALENT_LEADER]: 'Talent Leader',
    [UserRole.TALENT]: 'Sinh viên Talent',
  };
  return labels[role];
};

const getNavItems = (role: UserRole): Array<{ to: string; label: string }> => {
  if (role === UserRole.SYSTEM_ADMIN) {
    return [
      { to: '/system-admin', label: 'Tổng quan' },
      { to: '/lab-admin', label: 'Hàng đợi Lab' },
      { to: '/finance/payos-spike', label: 'Thanh toán' },
      { to: '/lab-admin/reports', label: 'Báo cáo' },
    ];
  }
  if (role === UserRole.LAB_ADMIN) {
    return [
      { to: '/lab-admin', label: 'Hàng đợi xét duyệt' },
      { to: '/lab-admin/reports', label: 'Báo cáo tiến độ' },
      { to: '/finance/payos-spike', label: 'Thanh toán' },
    ];
  }
  if (role === UserRole.ENTERPRISE) {
    return [
      { to: '/enterprise', label: 'Hồ sơ doanh nghiệp' },
      { to: '/enterprise/proposals', label: 'Đề xuất dự án' },
      { to: '/finance/payos-spike', label: 'Thanh toán PayOS' },
    ];
  }
  if (role === UserRole.MENTOR) {
    return [
      { to: '/mentor/applications', label: 'Đơn Mentor' },
      { to: '/mentor/teams', label: 'Team của tôi' },
      { to: '/mentor/reports', label: 'Báo cáo' },
    ];
  }
  return [
    { to: '/talent', label: 'Hồ sơ cá nhân' },
    { to: '/talent/projects', label: 'Khám phá dự án' },
    { to: '/talent/applications', label: 'Đơn ứng tuyển' },
    { to: '/talent/team', label: 'Team và công việc' },
    { to: '/talent/reports', label: 'Báo cáo' },
  ];
};

const getSectionLabel = (pathname: string): string => {
  if (pathname.includes('proposals')) return 'Đề xuất dự án';
  if (pathname.includes('projects')) return 'Dự án';
  if (pathname.includes('applications')) return 'Đơn ứng tuyển';
  if (pathname.includes('reports')) return 'Báo cáo';
  if (pathname.includes('finance')) return 'Tài chính';
  if (pathname.includes('lab-admin')) return 'Vận hành Lab';
  if (pathname.includes('system-admin')) return 'Tổng quan quản trị';
  if (pathname.includes('enterprise')) return 'Doanh nghiệp';
  if (pathname.includes('talent')) return 'Không gian Talent';
  if (pathname.includes('mentor')) return 'Không gian Mentor';
  return 'Bảng điều khiển';
};

const initials = (value: string): string =>
  value
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');