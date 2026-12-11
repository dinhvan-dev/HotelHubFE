import { AdminOverview } from '../pages/AdminOverview';
import { PropertyManagementPage } from '../pages/PropertyManagementPage';
import { StaffManagementPage } from '../pages/StaffManagementPage';
import { GuestAccountPage } from '../pages/GuestAccountPage';
import { ACCESS, getRoleHome } from '../constants/access';
import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { GuestLayout } from '../layouts/GuestLayout';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { AuthLayout } from '../layouts/AuthLayout';
import { ProtectedRoute } from './ProtectedRoute';
import { RoleBasedRoute } from './RoleBasedRoute';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { NotFoundPage } from '../pages/NotFoundPage';
import { useAuthStore, selectUserRoles } from '../stores';

// =========================================================================
// 1. PUBLIC & AUTH PAGES (Tải nhanh cho khách vãng lai)
// =========================================================================
import { HomePage } from '../pages/HomePage';
import { ResortPage } from '../pages/ResortPage';
import { RoomsPage } from '../pages/RoomsPage';
import { RoomDetailPage } from '../pages/RoomDetailPage';
import { BookingPage } from '../pages/BookingPage';
import { LoginForm } from '../features/auth/components/LoginForm';
import { RegisterForm } from '../features/auth/components/RegisterForm';
import { PaymentResult } from '../features/billing/components/PaymentResult';

// =========================================================================
// 2. INTERNAL PMS DASHBOARD PAGES (Code-Splitting để giảm dung lượng ban đầu)
// =========================================================================
const DashboardOverview = lazy(() =>
  import('../pages/DashboardOverview').then((m) => ({ default: m.DashboardOverview }))
);
const FrontOfficePage = lazy(() =>
  import('../pages/FrontOfficePage').then((m) => ({ default: m.FrontOfficePage }))
);
const BookingsListPage = lazy(() =>
  import('../pages/BookingsListPage').then((m) => ({ default: m.BookingsListPage }))
);
const HousekeepingPage = lazy(() =>
  import('../pages/HousekeepingPage').then((m) => ({ default: m.HousekeepingPage }))
);
const BillingPage = lazy(() =>
  import('../pages/BillingPage').then((m) => ({ default: m.BillingPage }))
);
const GuestsPage = lazy(() =>
  import('../pages/GuestsPage').then((m) => ({ default: m.GuestsPage }))
);
const ReportsPage = lazy(() =>
  import('../pages/ReportsPage').then((m) => ({ default: m.ReportsPage }))
);

/**
 * Cổng thông tin trang chủ gốc (/):
 * Hiển thị Cổng thông tin Resort công khai (HomePage).
 * Khi Nhân viên nội bộ hoặc Quản trị viên (ADMIN) truy cập, GuestLayout sẽ tự động hiển thị
 * Thanh thông báo Xem trước (Preview Mode) kèm nút "Quay lại Không gian Quản trị" để dễ dàng làm việc.
 */
const RootIndexRoute: React.FC = () => {
  return <HomePage />;
};

/**
 * Điều hướng thông minh trang chủ Dashboard theo vai trò người dùng (Smart Role-Based Landing).
 */
const DashboardIndexRedirect: React.FC = () => {
  const userRoles = useAuthStore(selectUserRoles);

  const target = getRoleHome(userRoles);
  return <Navigate to={target} replace />;
};

export const AppRoutes: React.FC = () => {
  const { search, hash } = useLocation();
  const pageLoadingFallback = (
    <div className="min-h-[50vh] flex items-center justify-center">
      <LoadingSpinner size="lg" text="Đang tải dữ liệu phân hệ..." />
    </div>
  );

  return (
    <Routes>
      {/* 1. Phân hệ Khách hàng vãng lai (Public Guest Portal) */}
      <Route element={<GuestLayout />}>
        <Route path="/" element={<RootIndexRoute />} />
        <Route path="/rooms" element={<RoomsPage />} />
        <Route path="/rooms/:roomTypeId" element={<RoomDetailPage />} />
        <Route path="/resort" element={<ResortPage />} />
        <Route path="/hotel" element={<Navigate to={{ pathname: '/resort', search, hash }} replace />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/account" element={<GuestAccountPage />} />
        </Route>
        <Route path="/booking" element={<BookingPage />} />
        <Route path="/payment/callback" element={<PaymentResult />} />
      </Route>

      {/* 2. Phân hệ Xác thực (Auth Portal) */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginForm />} />
        <Route path="/register" element={<RegisterForm />} />
      </Route>

      {/* 3. Phân hệ Quản trị & Vận hành nội bộ (Internal PMS Dashboard) */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route element={<RoleBasedRoute allowedRoles={ACCESS.property} />}>
            <Route path="/dashboard/property" element={<PropertyManagementPage />} />
          </Route>
          <Route element={<RoleBasedRoute allowedRoles={ACCESS.staff} />}>
            <Route path="/dashboard/staff" element={<StaffManagementPage />} />
          </Route>
          <Route element={<RoleBasedRoute allowedRoles={ACCESS.admin} />}>
            <Route path="/dashboard/admin" element={<AdminOverview />} />
          </Route>
          <Route element={<RoleBasedRoute allowedRoles={ACCESS.overview} />}>
            <Route
              path="/dashboard/management"
              element={
                <Suspense fallback={pageLoadingFallback}>
                  <DashboardOverview />
                </Suspense>
              }
            />
          </Route>
          {/* Màn hình tổng quan với Smart Role Redirect */}
          <Route
            path="/dashboard"
            element={
              <Suspense fallback={pageLoadingFallback}>
                <DashboardIndexRedirect />
              </Suspense>
            }
          />

          {/* Lễ tân (Front Office, Bookings, Guest CRM) */}
          <Route element={<RoleBasedRoute allowedRoles={ACCESS.frontoffice} />}>
            <Route
              path="/dashboard/frontoffice"
              element={
                <Suspense fallback={pageLoadingFallback}>
                  <FrontOfficePage />
                </Suspense>
              }
            />
            <Route
              path="/dashboard/bookings"
              element={
                <Suspense fallback={pageLoadingFallback}>
                  <BookingsListPage />
                </Suspense>
              }
            />
            <Route
              path="/dashboard/guests"
              element={
                <Suspense fallback={pageLoadingFallback}>
                  <GuestsPage />
                </Suspense>
              }
            />
          </Route>

          {/* Buồng phòng (Housekeeping) */}
          <Route element={<RoleBasedRoute allowedRoles={ACCESS.housekeeping} />}>
            <Route
              path="/dashboard/housekeeping"
              element={
                <Suspense fallback={pageLoadingFallback}>
                  <HousekeepingPage />
                </Suspense>
              }
            />
          </Route>

          {/* Thu ngân & Hóa đơn (Billing) */}
          <Route element={<RoleBasedRoute allowedRoles={ACCESS.billing} />}>
            <Route
              path="/dashboard/billing"
              element={
                <Suspense fallback={pageLoadingFallback}>
                  <BillingPage />
                </Suspense>
              }
            />
          </Route>

          {/* Báo cáo & Thống kê (Reports) */}
          <Route element={<RoleBasedRoute allowedRoles={ACCESS.reports} />}>
            <Route
              path="/dashboard/reports"
              element={
                <Suspense fallback={pageLoadingFallback}>
                  <ReportsPage />
                </Suspense>
              }
            />
          </Route>
        </Route>
      </Route>

      {/* 4. Trang 404 Không Tồn Tại (Context-Aware) */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};
