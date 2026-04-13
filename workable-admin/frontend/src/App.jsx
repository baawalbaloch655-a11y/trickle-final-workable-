import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from './store/authStore';
import { apiClient } from './api/axios';

import { AppShell } from './components/layout/AppShell';
import { LoginPage } from './pages/auth/LoginPage';
import DashboardPage from './features/dashboard/DashboardPage';
import { ToastContainer } from './components/ui/ToastContainer';
import { useIsSuperAdmin, usePermission } from './hooks/usePermission';

import { UsersPage } from './pages/users/UsersPage';
import { UserDetailPage } from './pages/users/UserDetailPage';

import { EmployeesPage } from './pages/employees/EmployeesPage';
import { EmployeeDetailPage } from './pages/employees/EmployeeDetailPage';
import TimeOffPage from './features/time-off/TimeOffPage';
import { ReportsPage } from './pages/reports/ReportsPage';
import { ActivityPage } from './pages/activity/ActivityPage';
import { SettingsPage } from './pages/settings/SettingsPage';
import RolesPermissionsPage from './pages/settings/RolesPermissionsPage';
import WorkSchedulePage from './pages/settings/WorkSchedulePage';
import { EmployeePortalPage } from './features/portal/EmployeePortalPage';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } }
});

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
};

// Redirects super admins to /dashboard, everyone else to /portal
// Shows a brief loader while role is being fetched from /auth/me for old sessions
const SmartRedirect = () => {
  const { user } = useAuthStore();
  // If role hasn't loaded yet (old session being refreshed), wait
  if (!user?.role) {
    return <div className="flex items-center justify-center min-h-screen"><div className="w-6 h-6 border-2 border-purple-600 border-t-transparent rounded-full animate-spin" /></div>;
  }
  const roleName = user.role.name?.toLowerCase() ?? '';
  if (roleName === 'super admin') return <Navigate to="/dashboard" replace />;
  return <Navigate to="/portal" replace />;
};

// Protects the admin dashboard — redirects non-super-admins to /portal
const AdminDashboard = () => {
  const isSuperAdmin = useIsSuperAdmin();
  if (!isSuperAdmin) return <Navigate to="/portal" replace />;
  return <DashboardPage />;
};

// Guards a route by permission key — redirects to /portal if not allowed
const PermissionRoute = ({ permission, children }) => {
  const allowed = usePermission(permission);
  if (!allowed) return <Navigate to="/portal" replace />;
  return children;
};

// Guards a route to super admin only
const SuperAdminRoute = ({ children }) => {
  const isSuperAdmin = useIsSuperAdmin();
  if (!isSuperAdmin) return <Navigate to="/portal" replace />;
  return children;
};

import { showToast } from './store/toastStore';
import { echo } from './utils/echo';

function App() {
  const { user, isAuthenticated, setAuth, token, company } = useAuthStore();

  // If user is authenticated but role was not saved in old session, fetch fresh data
  useEffect(() => {
    if (isAuthenticated && user && !user.role) {
      apiClient.get('/auth/me').then(res => {
        if (res.data?.user) {
          setAuth(res.data.user, token, res.data.company ?? company);
        }
      }).catch(() => {});
    }
  }, [isAuthenticated, user?.id]);

  useEffect(() => {
    const channel = echo.channel('hr-portal');
    channel.listen('.holiday.broadcast', (data) => {
      showToast(`📢 HOLIDAY: ${data.holidayName || 'Announcement'} - ${data.message}`, 'info');
    });

    return () => {
      channel.stopListening('.holiday.broadcast');
    };
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          
          <Route path="/" element={<ProtectedRoute><AppShell /></ProtectedRoute>}>
            <Route index element={<SmartRedirect />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="users" element={<PermissionRoute permission="manage_users"><UsersPage /></PermissionRoute>} />
            <Route path="users/:id" element={<PermissionRoute permission="manage_users"><UserDetailPage /></PermissionRoute>} />
            <Route path="employees" element={<PermissionRoute permission="hr_records"><EmployeesPage /></PermissionRoute>} />
            <Route path="employees/:id" element={<PermissionRoute permission="hr_records"><EmployeeDetailPage /></PermissionRoute>} />
            <Route path="time-off" element={<PermissionRoute permission="approve_timeoff"><TimeOffPage /></PermissionRoute>} />
            <Route path="reports" element={<PermissionRoute permission="reports"><ReportsPage /></PermissionRoute>} />
            <Route path="activity" element={<AdminDashboard />} />
            <Route path="settings" element={<PermissionRoute permission="manage_users"><SettingsPage /></PermissionRoute>} />
            <Route path="settings/roles" element={<PermissionRoute permission="manage_users"><RolesPermissionsPage /></PermissionRoute>} />
            <Route path="settings/work-schedule" element={<SuperAdminRoute><WorkSchedulePage /></SuperAdminRoute>} />
            <Route path="portal" element={<EmployeePortalPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
      <ToastContainer />
    </QueryClientProvider>
  );
}

export default App;
