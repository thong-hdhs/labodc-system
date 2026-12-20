import { SystemAdminDashboardPage } from './features/system-admin/SystemAdminDashboardPage';
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthProvider, getHomePathForRole, useAuth } from './core/auth/AuthContext';
import { ProtectedRoute } from './core/auth/ProtectedRoute';
import { LoginPage } from './core/auth/LoginPage';
import { UserRole } from '@labodc/shared-types';
import { TalentProfilePage } from './features/talent/TalentProfilePage';
import { EnterpriseProfilePage } from './features/enterprise/EnterpriseProfilePage';
import { EnterpriseProposalPage } from './features/enterprise/EnterpriseProposalPage';
import { LabReviewQueuePage } from './features/project-admin/LabReviewQueuePage';
import { PayosSandboxSpikePage } from './features/finance/PayosSandboxSpikePage';
import { TalentProjectsPage } from './features/talent/TalentProjectsPage';
import { TalentApplicationsPage } from './features/talent/TalentApplicationsPage';
import { MentorApplicationsPage } from './features/mentor/MentorApplicationsPage';
import { MentorTeamsPage } from './features/mentor/MentorTeamsPage';
import { TalentTeamTasksPage } from './features/talent/TalentTeamTasksPage';
import { ProgressReportsPage } from './features/reports/ProgressReportsPage';

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<ProtectedRoute allowedRoles={[UserRole.SYSTEM_ADMIN]} />}>
            <Route path="/system-admin" element={<SystemAdminDashboardPage />} />
          </Route>
          <Route
            element={
              <ProtectedRoute
                allowedRoles={[UserRole.LAB_ADMIN, UserRole.SYSTEM_ADMIN]}
              />
            }
          >
            <Route path="/lab-admin" element={<LabReviewQueuePage />} />
          </Route>
          <Route element={<ProtectedRoute allowedRoles={[UserRole.LAB_ADMIN]} />}>
            <Route path="/lab-admin/reports" element={<ProgressReportsPage />} />
          </Route>
          <Route element={<ProtectedRoute allowedRoles={[UserRole.ENTERPRISE]} />}>
            <Route path="/enterprise" element={<EnterpriseProfilePage />} />
            <Route path="/enterprise/proposals" element={<EnterpriseProposalPage />} />
            <Route path="/enterprise/reports" element={<ProgressReportsPage />} />
          </Route>
          <Route
            element={
              <ProtectedRoute
                allowedRoles={[
                  UserRole.ENTERPRISE,
                  UserRole.LAB_ADMIN,
                  UserRole.SYSTEM_ADMIN,
                ]}
              />
            }
          >
            <Route path="/finance" element={<PayosSandboxSpikePage />} />
            <Route path="/finance/payos-spike" element={<FinanceReturnRedirect />} />
          </Route>
          <Route
            element={
              <ProtectedRoute
                allowedRoles={[UserRole.TALENT, UserRole.TALENT_LEADER]}
              />
            }
          >
            <Route path="/talent" element={<TalentProfilePage />} />
            <Route path="/talent/projects" element={<TalentProjectsPage />} />
            <Route path="/talent/applications" element={<TalentApplicationsPage />} />
            <Route path="/talent/team" element={<TalentTeamTasksPage />} />
            <Route path="/talent/reports" element={<ProgressReportsPage />} />
          </Route>
          <Route element={<ProtectedRoute allowedRoles={[UserRole.MENTOR]} />}>
            <Route
              path="/mentor/applications"
              element={<MentorApplicationsPage />}
            />
            <Route path="/mentor/teams" element={<MentorTeamsPage />} />
            <Route path="/mentor/reports" element={<ProgressReportsPage />} />
          </Route>
          <Route path="/403-forbidden" element={<ForbiddenPage />} />
          <Route path="*" element={<Navigate replace to="/login" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;

const FinanceReturnRedirect: React.FC = () => {
  const location = useLocation();
  return <Navigate replace to={`/finance${location.search}`} />;
};

const ForbiddenPage: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const homePath = user ? getHomePathForRole(user.role) : '/login';

  const handleLogoutRedirect = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <main className="forbidden-shell">
      <section className="forbidden-card" aria-labelledby="forbidden-title">
        <div className="forbidden-code" aria-hidden="true">
          403
        </div>
        <h1 id="forbidden-title" style={{ margin: 0, fontSize: 24 }}>
          Không có quyền truy cập
        </h1>
        <p style={{ margin: 0, color: 'var(--muted)' }}>
          Tài khoản hiện tại không được phân quyền mở khu vực này. Vui lòng quay về bảng điều khiển của bạn hoặc đổi tài khoản phù hợp.
        </p>
        <div className="action-bar" style={{ justifyContent: 'center', marginTop: 8 }}>
          <Link className="button button-primary" to={homePath}>
            Về trang chính
          </Link>
          {user && (
            <button
              type="button"
              className="button button-secondary"
              onClick={() => void handleLogoutRedirect()}
            >
              Đăng xuất
            </button>
          )}
        </div>
      </section>
    </main>
  );
};