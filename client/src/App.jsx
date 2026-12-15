import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { App as AntdApp, ConfigProvider } from 'antd';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import ProtectedRoute from './components/layout/ProtectedRoute';

import HomePage from './pages/HomePage';
import PropertiesPage from './pages/PropertiesPage';
import PropertyDetailsPage from './pages/PropertyDetailsPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import MessagesPage from './pages/MessagesPage';

import WishlistPage from './pages/tenant/WishlistPage';
import TenantEnquiriesPage from './pages/tenant/TenantEnquiriesPage';
import TenantBookingsPage from './pages/tenant/TenantBookingsPage';

import OwnerDashboardPage from './pages/owner/OwnerDashboardPage';
import OwnerPropertiesPage from './pages/owner/OwnerPropertiesPage';
import PropertyFormPage from './pages/owner/PropertyFormPage';
import OwnerLeadsPage from './pages/owner/OwnerLeadsPage';

import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminVerificationsPage from './pages/admin/AdminVerificationsPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminRecordsPage from './pages/admin/AdminRecordsPage';

export default function App() {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#4f46e5',
          borderRadius: 10,
          fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        },
      }}
    >
      <AntdApp>
        <AuthProvider>
          <SocketProvider>
            <BrowserRouter>
              <div className="flex min-h-screen flex-col bg-slate-50">
                <Navbar />
                <main className="flex-1">
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/properties" element={<PropertiesPage />} />
                    <Route path="/properties/:id" element={<PropertyDetailsPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />

                    <Route
                      path="/messages"
                      element={
                        <ProtectedRoute roles={['tenant', 'owner']}>
                          <MessagesPage />
                        </ProtectedRoute>
                      }
                    />

                    {/* Tenant Routes */}
                    <Route
                      path="/wishlist"
                      element={
                        <ProtectedRoute roles={['tenant', 'owner', 'admin']}>
                          <WishlistPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/tenant/enquiries"
                      element={
                        <ProtectedRoute roles={['tenant']}>
                          <TenantEnquiriesPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/tenant/bookings"
                      element={
                        <ProtectedRoute roles={['tenant']}>
                          <TenantBookingsPage />
                        </ProtectedRoute>
                      }
                    />

                    {/* Property Owner Routes */}
                    <Route
                      path="/owner/dashboard"
                      element={
                        <ProtectedRoute roles={['owner', 'admin']}>
                          <OwnerDashboardPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/owner/properties"
                      element={
                        <ProtectedRoute roles={['owner', 'admin']}>
                          <OwnerPropertiesPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/owner/properties/new"
                      element={
                        <ProtectedRoute roles={['owner', 'admin']}>
                          <PropertyFormPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/owner/properties/:id/edit"
                      element={
                        <ProtectedRoute roles={['owner', 'admin']}>
                          <PropertyFormPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/owner/leads"
                      element={
                        <ProtectedRoute roles={['owner', 'admin']}>
                          <OwnerLeadsPage />
                        </ProtectedRoute>
                      }
                    />

                    {/* Administrator Routes */}
                    <Route
                      path="/admin/dashboard"
                      element={
                        <ProtectedRoute roles={['admin']}>
                          <AdminDashboardPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/verifications"
                      element={
                        <ProtectedRoute roles={['admin']}>
                          <AdminVerificationsPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/users"
                      element={
                        <ProtectedRoute roles={['admin']}>
                          <AdminUsersPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/records"
                      element={
                        <ProtectedRoute roles={['admin']}>
                          <AdminRecordsPage />
                        </ProtectedRoute>
                      }
                    />

                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </main>
                <Footer />
              </div>
            </BrowserRouter>
          </SocketProvider>
        </AuthProvider>
      </AntdApp>
    </ConfigProvider>
  );
}
