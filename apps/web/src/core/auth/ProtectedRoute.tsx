import React, { useState } from 'react';
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { UserRole } from '@labodc/shared-types';
import { getHomePathForRole, useAuth } from './AuthContext';

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
}

interface NavItem {
  to: string;
  label: string;
  icon: IconName;
  matchPath: string;
  matchParam?: { key: string; value: string; isDefault?: boolean };
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

type IconName =
  | 'dashboard'
  | 'building'
  | 'folder'
  | 'wallet'
  | 'check'
  | 'receipt'
  | 'archive'
  | 'users'
  | 'clipboard'
  | 'star'
  | 'award'
  | 'user'
  | 'search'
  | 'send'
  | 'shield'
  | 'activity'
  | 'layers';

const NavIcon: React.FC<{ name: IconName }> = ({ name }) => {
  const paths: Record<IconName, React.ReactNode> = {
    dashboard: <path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z" />,
    building: <path d="M4 21V5a2 2 0 012-2h8a2 2 0 012 2v16M9 7h2m-2 4h2m-2 4h2m5 6h4V11a2 2 0 00-2-2h-2" />,
    folder: <path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" />,
    wallet: <path d="M3 7a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V7zm14 5h.01" />,
    check: <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />,
    receipt: <path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3zm3 5h6m-6 4h6m-6 4h4" />,
    archive: <path d="M4 7h16v12a2 2 0 01-2 2H6a2 2 0 01-2-2V7zm-1-4h18v4H3V3zm7 9h4" />,
    users: <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2m8-10a4 4 0 100-8 4 4 0 000 8zm12 10v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />,
    clipboard: <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 7h6m-6 4h4" />,
    star: <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />,
    award: <path d="M12 15a6 6 0 100-12 6 6 0 000 12zm-3.5-1.5L7 22l5-3 5 3-1.5-8.5" />,
    user: <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2m8-10a4 4 0 100-8 4 4 0 000 8z" />,
    search: <path d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z" />,
    send: <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />,
    shield: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />,
    activity: <path d="M22 12h-4l-3 9L9 3l-3 9H2" />,
    layers: <path d="M12 2L2 7l10 5 10-5-10-5zm0 10L2 7m10 5l10-5M2 12l10 5 10-5M2 17l10 5 10-5" />,
  };
  return (
    <svg
      className="nav-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
};

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles }) => {
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const [policyModal, setPolicyModal] = useState<'ESCROW' | 'WORKFLOW' | 'SECURITY' | null>(null);

  if (!isAuthenticated || !user) {
    return <Navigate replace to="/login" />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate replace to="/403-forbidden" />;
  }

  const navGroups = getNavGroups(user.role);
  const searchParams = new URLSearchParams(location.search);

  const isActive = (item: NavItem): boolean => {
    if (location.pathname !== item.matchPath) return false;
    if (!item.matchParam) return true;
    const current = searchParams.get(item.matchParam.key);
    if (!current && item.matchParam.isDefault) return true;
    return current === item.matchParam.value;
  };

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
          {navGroups.map((group) => (
            <div key={group.title} className="nav-group">
              <div className="nav-group-label">{group.title}</div>
              {group.items.map((item) => (
                <Link
                  key={item.to}
                  className={isActive(item) ? 'side-nav-link active' : 'side-nav-link'}
                  to={item.to}
                >
                  <NavIcon name={item.icon} />
                  <span>{item.label}</span>
                </Link>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <span className="avatar" aria-hidden="true">{initials(user.fullName || user.email)}</span>
            <span className="sidebar-user-copy">
              <strong>{user.fullName || 'Người dùng LabODC'}</strong>
              <small>{getRoleLabel(user.role)}</small>
            </span>
          </div>
          <button className="sidebar-logout" type="button" onClick={() => void logout()}>
            Đăng xuất
          </button>
        </div>
      </aside>
      <div className="app-workarea">
        <header className="app-topbar">
          <Link className="mobile-brand" to={getHomePath(user.role)}>
            <span className="brand-mark" aria-hidden="true">L</span>
            <strong>LabODC</strong>
          </Link>
          <button className="topbar-logout" type="button" onClick={() => void logout()}>
            Đăng xuất
          </button>
        </header>
        <div className="app-content">
          <Outlet />
        </div>
        <footer className="app-footer" aria-label="Thông tin và chính sách hệ thống">
          <span className="footer-brand">
            LabODC · UTH Collaboration
            <span style={{ fontWeight: 400, color: 'var(--muted)' }}>
              © 2026 ĐH Giao thông Vận tải TP.HCM
            </span>
          </span>
          <div className="footer-links">
            <button
              type="button"
              className="footer-link-btn"
              onClick={() => setPolicyModal('ESCROW')}
            >
              Chính sách 70/20/10 &amp; Ký quỹ
            </button>
            <button
              type="button"
              className="footer-link-btn"
              onClick={() => setPolicyModal('WORKFLOW')}
            >
              Quy trình vận hành
            </button>
            <button
              type="button"
              className="footer-link-btn"
              onClick={() => setPolicyModal('SECURITY')}
            >
              Điều khoản &amp; Bảo mật
            </button>
          </div>
        </footer>
      </div>

      {policyModal && (
        <div
          className="policy-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setPolicyModal(null)}
        >
          <div className="policy-modal" onClick={(e) => e.stopPropagation()}>
            <div className="policy-modal-header">
              <h2>
                {policyModal === 'ESCROW'
                  ? 'Chính sách Ký quỹ Escrow & Phân bổ 70/20/10'
                  : policyModal === 'WORKFLOW'
                    ? 'Quy trình Vận hành Dự án LabODC'
                    : 'Điều khoản Sử dụng & Bảo mật Dữ liệu'}
              </h2>
              <button
                type="button"
                className="button button-outline button-sm"
                onClick={() => setPolicyModal(null)}
              >
                Đóng
              </button>
            </div>
            {policyModal === 'ESCROW' && (
              <div>
                <p>
                  Mọi khoản tài trợ của Doanh nghiệp đều được ký quỹ bảo vệ theo từng cột mốc qua cổng thanh toán PayOS và đối soát tự động trên sổ cái bất biến:
                </p>
                <ul>
                  <li><strong>70% Nhóm Sinh viên:</strong> Phân bổ theo tỷ lệ đóng góp thực tế của từng thành viên, do Trưởng nhóm đề xuất và Mentor xác nhận.</li>
                  <li><strong>20% Giảng viên Mentor:</strong> Thù lao hướng dẫn chuyên môn, kiểm duyệt sản phẩm và đánh giá sinh viên.</li>
                  <li><strong>10% Quỹ vận hành Lab ODC:</strong> Duy trì hạ tầng, kiểm định chất lượng và công khai minh bạch định kỳ.</li>
                  <li>Chỉ giải ngân khi Doanh nghiệp nghiệm thu cột mốc; có quy trình xử lý tranh chấp và biên lai điện tử đầy đủ.</li>
                </ul>
              </div>
            )}
            {policyModal === 'WORKFLOW' && (
              <div>
                <p>Vòng đời chuẩn của một dự án thực tế tại LabODC (UTH):</p>
                <ul>
                  <li><strong>1. Xác thực &amp; Thẩm định:</strong> Doanh nghiệp hoàn thiện KYC → Lab Admin xác thực → Duyệt và công bố đề xuất dự án.</li>
                  <li><strong>2. Tuyển chọn &amp; Lập nhóm:</strong> Sinh viên nộp hồ sơ kèm thư giới thiệu → Mentor phỏng vấn/duyệt → Thành lập nhóm &amp; bổ nhiệm Trưởng nhóm.</li>
                  <li><strong>3. Giao nhận công việc:</strong> Mentor tạo và giao việc → Sinh viên bắt đầu thực hiện, đính kèm tài liệu/link PR → Mentor duyệt hoàn thành.</li>
                  <li><strong>4. Bàn giao &amp; Nghiệm thu:</strong> Trưởng nhóm hoặc Mentor nộp sản phẩm cột mốc → Doanh nghiệp nghiệm thu &amp; tách quỹ 70/20/10 → Đóng dự án.</li>
                </ul>
              </div>
            )}
            {policyModal === 'SECURITY' && (
              <div>
                <p>Hệ thống áp dụng các tiêu chuẩn bảo mật nghiêm ngặt cho dữ liệu doanh nghiệp và sinh viên:</p>
                <ul>
                  <li><strong>Phân quyền 6 vai trò (RBAC) &amp; Row-Level Access Control:</strong> Thành viên chỉ truy cập được công việc được giao cho mình hoặc chưa phân công.</li>
                  <li><strong>Tài liệu riêng tư:</strong> Tệp đính kèm lưu trữ chế độ Private Authenticated trên Cloudinary với liên kết tải có thời hạn.</li>
                  <li><strong>Nhật ký kiểm toán:</strong> Toàn bộ thao tác xác thực, duyệt đề xuất và bút toán tài chính đều được ghi vết phục vụ đối soát.</li>
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const getHomePath = getHomePathForRole;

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

const getNavGroups = (role: UserRole): NavGroup[] => {
  if (role === UserRole.SYSTEM_ADMIN) {
    return [
      {
        title: 'Quản trị hệ thống',
        items: [
          {
            to: '/system-admin?tab=overview',
            label: 'Tổng quan & Nhật ký',
            icon: 'dashboard',
            matchPath: '/system-admin',
            matchParam: { key: 'tab', value: 'overview', isDefault: true },
          },
          {
            to: '/system-admin?tab=governance',
            label: 'Tài khoản & 70/20/10',
            icon: 'shield',
            matchPath: '/system-admin',
            matchParam: { key: 'tab', value: 'governance' },
          },
          {
            to: '/system-admin?tab=operations',
            label: 'Dashboard Vận hành',
            icon: 'activity',
            matchPath: '/system-admin',
            matchParam: { key: 'tab', value: 'operations' },
          },
        ],
      },
      {
        title: 'Điều phối & Tài chính',
        items: [
          {
            to: '/lab-admin?tab=proposals',
            label: 'Duyệt Dự án & KYC',
            icon: 'folder',
            matchPath: '/lab-admin',
          },
          {
            to: '/finance?tab=payos',
            label: 'Thanh toán & Escrow',
            icon: 'wallet',
            matchPath: '/finance',
          },
        ],
      },
    ];
  }

  if (role === UserRole.LAB_ADMIN) {
    return [
      {
        title: 'Thẩm định & Điều phối',
        items: [
          {
            to: '/lab-admin?tab=proposals',
            label: 'Hàng đợi Dự án',
            icon: 'folder',
            matchPath: '/lab-admin',
            matchParam: { key: 'tab', value: 'proposals', isDefault: true },
          },
          {
            to: '/lab-admin?tab=kyc',
            label: 'Xác thực Doanh nghiệp',
            icon: 'building',
            matchPath: '/lab-admin',
            matchParam: { key: 'tab', value: 'kyc' },
          },
          {
            to: '/lab-admin?tab=changes',
            label: 'Yêu cầu thay đổi',
            icon: 'layers',
            matchPath: '/lab-admin',
            matchParam: { key: 'tab', value: 'changes' },
          },
        ],
      },
      {
        title: 'Báo cáo & Đánh giá',
        items: [
          {
            to: '/lab-admin/reports?section=reports',
            label: 'Báo cáo tiến độ',
            icon: 'clipboard',
            matchPath: '/lab-admin/reports',
            matchParam: { key: 'section', value: 'reports', isDefault: true },
          },
          {
            to: '/lab-admin/reports?section=evaluations',
            label: 'Đánh giá sinh viên',
            icon: 'star',
            matchPath: '/lab-admin/reports',
            matchParam: { key: 'section', value: 'evaluations' },
          },
          {
            to: '/lab-admin/reports?section=contributions',
            label: 'Ghi nhận đóng góp',
            icon: 'award',
            matchPath: '/lab-admin/reports',
            matchParam: { key: 'section', value: 'contributions' },
          },
        ],
      },
      {
        title: 'Tài chính & Quỹ Lab',
        items: [
          {
            to: '/finance?tab=payos',
            label: 'Thanh toán PayOS',
            icon: 'wallet',
            matchPath: '/finance',
            matchParam: { key: 'tab', value: 'payos', isDefault: true },
          },
          {
            to: '/finance?tab=escrow',
            label: 'Nghiệm thu 70/20/10',
            icon: 'check',
            matchPath: '/finance',
            matchParam: { key: 'tab', value: 'escrow' },
          },
          {
            to: '/finance?tab=payout',
            label: 'Giải ngân & Biên lai',
            icon: 'receipt',
            matchPath: '/finance',
            matchParam: { key: 'tab', value: 'payout' },
          },
          {
            to: '/finance?tab=closure',
            label: 'Đóng dự án & Quỹ Lab',
            icon: 'archive',
            matchPath: '/finance',
            matchParam: { key: 'tab', value: 'closure' },
          },
        ],
      },
    ];
  }

  if (role === UserRole.ENTERPRISE) {
    return [
      {
        title: 'Doanh nghiệp & Dự án',
        items: [
          {
            to: '/enterprise',
            label: 'Hồ sơ Doanh nghiệp',
            icon: 'building',
            matchPath: '/enterprise',
          },
          {
            to: '/enterprise/proposals',
            label: 'Đề xuất & Dự án',
            icon: 'folder',
            matchPath: '/enterprise/proposals',
          },
          {
            to: '/enterprise/reports?section=reports',
            label: 'Báo cáo tiến độ',
            icon: 'clipboard',
            matchPath: '/enterprise/reports',
            matchParam: { key: 'section', value: 'reports', isDefault: true },
          },
          {
            to: '/enterprise/reports?section=evaluations',
            label: 'Đánh giá kết quả',
            icon: 'star',
            matchPath: '/enterprise/reports',
            matchParam: { key: 'section', value: 'evaluations' },
          },
        ],
      },
      {
        title: 'Tài chính & Nghiệm thu',
        items: [
          {
            to: '/finance?tab=payos',
            label: 'Thanh toán PayOS',
            icon: 'wallet',
            matchPath: '/finance',
            matchParam: { key: 'tab', value: 'payos', isDefault: true },
          },
          {
            to: '/finance?tab=escrow',
            label: 'Nghiệm thu 70/20/10',
            icon: 'check',
            matchPath: '/finance',
            matchParam: { key: 'tab', value: 'escrow' },
          },
          {
            to: '/finance?tab=settlement',
            label: 'Quyết toán & Khiếu nại',
            icon: 'receipt',
            matchPath: '/finance',
            matchParam: { key: 'tab', value: 'settlement' },
          },
          {
            to: '/finance?tab=closure',
            label: 'Đóng dự án & Quỹ 10%',
            icon: 'archive',
            matchPath: '/finance',
            matchParam: { key: 'tab', value: 'closure' },
          },
        ],
      },
    ];
  }

  if (role === UserRole.MENTOR) {
    return [
      {
        title: 'Tuyển chọn ứng viên',
        items: [
          {
            to: '/mentor/applications?section=invitations',
            label: 'Lời mời hướng dẫn',
            icon: 'send',
            matchPath: '/mentor/applications',
            matchParam: { key: 'section', value: 'invitations', isDefault: true },
          },
          {
            to: '/mentor/applications?section=candidates',
            label: 'Xét duyệt ứng viên',
            icon: 'users',
            matchPath: '/mentor/applications',
            matchParam: { key: 'section', value: 'candidates' },
          },
        ],
      },
      {
        title: 'Triển khai nhóm',
        items: [
          {
            to: '/mentor/teams?section=overview',
            label: 'Đội hình & Leader',
            icon: 'users',
            matchPath: '/mentor/teams',
            matchParam: { key: 'section', value: 'overview', isDefault: true },
          },
          {
            to: '/mentor/teams?section=tasks',
            label: 'Giao việc & Duyệt Task',
            icon: 'clipboard',
            matchPath: '/mentor/teams',
            matchParam: { key: 'section', value: 'tasks' },
          },
          {
            to: '/mentor/teams?section=deliverables',
            label: 'Bàn giao cột mốc DN',
            icon: 'check',
            matchPath: '/mentor/teams',
            matchParam: { key: 'section', value: 'deliverables' },
          },
        ],
      },
      {
        title: 'Báo cáo & Đánh giá',
        items: [
          {
            to: '/mentor/reports?section=reports',
            label: 'Báo cáo tiến độ',
            icon: 'clipboard',
            matchPath: '/mentor/reports',
            matchParam: { key: 'section', value: 'reports', isDefault: true },
          },
          {
            to: '/mentor/reports?section=evaluations',
            label: 'Đánh giá sinh viên',
            icon: 'star',
            matchPath: '/mentor/reports',
            matchParam: { key: 'section', value: 'evaluations' },
          },
          {
            to: '/mentor/reports?section=contributions',
            label: 'Đóng góp & Quỹ 70%',
            icon: 'award',
            matchPath: '/mentor/reports',
            matchParam: { key: 'section', value: 'contributions' },
          },
        ],
      },
    ];
  }

  return [
    {
      title: 'Cá nhân & Tuyển dụng',
      items: [
        {
          to: '/talent',
          label: 'Hồ sơ sinh viên',
          icon: 'user',
          matchPath: '/talent',
        },
        {
          to: '/talent/projects',
          label: 'Khám phá dự án',
          icon: 'search',
          matchPath: '/talent/projects',
        },
        {
          to: '/talent/applications',
          label: 'Đơn ứng tuyển',
          icon: 'send',
          matchPath: '/talent/applications',
        },
      ],
    },
    {
      title: 'Làm việc nhóm',
      items: [
        {
          to: '/talent/team',
          label: 'Công việc & Timeline',
          icon: 'clipboard',
          matchPath: '/talent/team',
        },
        {
          to: '/talent/reports?section=reports',
          label: 'Báo cáo tiến độ',
          icon: 'layers',
          matchPath: '/talent/reports',
          matchParam: { key: 'section', value: 'reports', isDefault: true },
        },
        {
          to: '/talent/reports?section=evaluations',
          label: 'Đánh giá từ Mentor',
          icon: 'star',
          matchPath: '/talent/reports',
          matchParam: { key: 'section', value: 'evaluations' },
        },
        ...(role === UserRole.TALENT_LEADER
          ? [
              {
                to: '/talent/reports?section=contributions',
                label: 'Phân bổ Quỹ 70%',
                icon: 'award' as IconName,
                matchPath: '/talent/reports',
                matchParam: { key: 'section', value: 'contributions' },
              },
            ]
          : []),
      ],
    },
  ];
};

const getSectionLabel = (pathname: string, params: URLSearchParams): string => {
  const tab = params.get('tab');
  const section = params.get('section');
  if (pathname === '/finance') {
    if (tab === 'escrow') return 'Nghiệm thu & Chia quỹ 70/20/10';
    if (tab === 'settlement') return 'Quyết toán & Biên lai';
    if (tab === 'payout') return 'Giải ngân & Biên lai';
    if (tab === 'closure') return 'Đóng dự án & Quỹ Lab';
    return 'Thanh toán PayOS';
  }
  if (pathname.includes('reports')) {
    if (section === 'evaluations') return 'Đánh giá sinh viên';
    if (section === 'contributions') return 'Đóng góp & Phân bổ quỹ';
    return 'Báo cáo tiến độ';
  }
  if (pathname === '/mentor/teams') {
    if (section === 'tasks') return 'Giao việc & Duyệt Task';
    if (section === 'deliverables') return 'Bàn giao cột mốc cho Doanh nghiệp';
    return 'Đội hình nhóm & Leader';
  }
  if (pathname === '/mentor/applications') {
    if (section === 'candidates') return 'Xét duyệt ứng viên';
    return 'Lời mời hướng dẫn';
  }
  if (pathname === '/system-admin') {
    if (tab === 'governance') return 'Quản lý Tài khoản & Chính sách 70/20/10';
    if (tab === 'operations') return 'Dashboard Vận hành & SLA';
    return 'Tổng quan Quản trị & Nhật ký';
  }
  if (pathname.includes('proposals')) return 'Đề xuất & Dự án';
  if (pathname.includes('projects')) return 'Khám phá dự án';
  if (pathname.includes('applications')) return 'Đơn ứng tuyển';
  if (pathname.includes('lab-admin')) return 'Thẩm định & Điều phối Lab';
  if (pathname.includes('enterprise')) return 'Hồ sơ Doanh nghiệp';
  if (pathname.includes('talent')) return 'Không gian Sinh viên';
  return 'Bảng điều khiển';
};

const initials = (value: string): string =>
  value
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
