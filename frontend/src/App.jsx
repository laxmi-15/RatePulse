import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ProtectedRoute } from './components/RouteGuards';
import SidebarLayout from './components/SidebarLayout';
import { ThemeProvider } from './context/ThemeContext';

// Public Pages
import Login from './pages/Login';
import Register from './pages/Register';

// Admin Pages
import AdminDashboard from './pages/AdminDashboard';
import AdminStores from './pages/AdminStores';
import AdminUsers from './pages/AdminUsers';
import AdminAddStore from './pages/AdminAddStore';
import AdminAddUser from './pages/AdminAddUser';
import AdminUserDetails from './pages/AdminUserDetails';

// User Pages
import UserDashboard from './pages/UserDashboard';
import ChangePassword from './pages/ChangePassword';

// Store Owner Pages
import OwnerDashboard from './pages/OwnerDashboard';

// Root Redirect component depending on authenticated user role
function RootRedirect() {
  const { user, loading } = useAuth();

  if (loading) return null; // App will render its global loading spinner

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role === 'ADMIN') {
    return <Navigate to="/admin/dashboard" replace />;
  } else if (user.role === 'STORE_OWNER') {
    return <Navigate to="/owner/dashboard" replace />;
  } else {
    return <Navigate to="/dashboard" replace />;
  }
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected Routes Wrapper */}
            <Route element={<ProtectedRoute />}>
              {/* Sidebar Shell Layout Wrapper */}
              <Route element={<SidebarLayout />}>
                {/* Admin Specific Routes */}
                <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
                  <Route path="/admin/dashboard" element={<AdminDashboard />} />
                  <Route path="/admin/stores" element={<AdminStores />} />
                  <Route path="/admin/users" element={<AdminUsers />} />
                  <Route path="/admin/add-store" element={<AdminAddStore />} />
                  <Route path="/admin/add-user" element={<AdminAddUser />} />
                  <Route path="/admin/users/:id" element={<AdminUserDetails />} />
                </Route>

                {/* Normal User Routes */}
                <Route element={<ProtectedRoute allowedRoles={['USER']} />}>
                  <Route path="/dashboard" element={<UserDashboard />} />
                  <Route path="/change-password" element={<ChangePassword />} />
                </Route>

                {/* Store Owner Routes */}
                <Route element={<ProtectedRoute allowedRoles={['STORE_OWNER']} />}>
                  <Route path="/owner/dashboard" element={<OwnerDashboard />} />
                  <Route path="/owner/change-password" element={<ChangePassword />} />
                </Route>
              </Route>
            </Route>

            {/* Root Endpoint Redirect logic */}
            <Route path="/" element={<RootRedirect />} />

            {/* Catch-all Route redirect */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
