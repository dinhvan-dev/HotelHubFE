import { WORKSPACE_NAV, hasPermission } from '../constants/access';
import React, { useEffect, useRef, useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Hotel,
  LayoutDashboard,
  CalendarCheck2,
  BedDouble,
  Sparkles,
  Receipt,
  Users,
  BarChart3,
  LogOut,
  Menu,
  X,
  Bell,
  AlertTriangle,
  ChevronRight,
  Globe,
} from 'lucide-react';
import { useAuthStore, selectCurrentUser, selectUserRoles, selectIsSessionExpired } from '../stores';
import { cn } from '../utils/classNames';
import { HousekeepingNotifications } from '../features/housekeeping/components/HousekeepingNotifications';

export const DashboardLayout: React.FC = () => {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const menuTrigger = useRef<HTMLButtonElement>(null);
  const closeDrawerButton = useRef<HTMLButtonElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  const user = useAuthStore(selectCurrentUser);
  const userRoles = useAuthStore(selectUserRoles);
  const isSessionExpired = useAuthStore(selectIsSessionExpired);
  const logout = useAuthStore((state) => state.logout);

  // Tự động đóng mobile drawer khi người dùng chuyển trang
  const [prevPathname, setPrevPathname] = useState(location.pathname);
  if (prevPathname !== location.pathname) {
    setPrevPathname(location.pathname);
    if (mobileDrawerOpen) setMobileDrawerOpen(false);
  }

  useEffect(() => {
    if (mobileDrawerOpen) closeDrawerButton.current?.focus();
  }, [mobileDrawerOpen]);

  const effectiveRoles = userRoles;
  const housekeepingOnly = effectiveRoles.includes('HOUSEKEEPER') && !effectiveRoles.some(role => ['ADMIN', 'MANAGER', 'RECEPTIONIST', 'ACCOUNTANT'].includes(role));
  const icons = { overview: LayoutDashboard, frontoffice: BedDouble, bookings: CalendarCheck2,
    housekeeping: Sparkles, billing: Receipt, guests: Users, reports: BarChart3 };
  const isAdmin = effectiveRoles.includes('ADMIN');
  const adminMergedPaths = new Set(['/dashboard/property', '/dashboard/staff']);
  const filteredNavItems = WORKSPACE_NAV
    .filter(item => hasPermission(effectiveRoles, item.permission))
    .filter(item => !(isAdmin && adminMergedPaths.has(item.path)))
    .map(item => ({ ...item, icon: icons[item.icon] }));

  const getWorkspaceTitle = () => {
    const path = location.pathname;
    if (path === '/dashboard/admin') return 'Quản trị hệ thống';
    if (path === '/dashboard/property') return 'Phòng & hạng phòng';
    if (path === '/dashboard/staff') return 'Đội ngũ vận hành';
    if (path === '/dashboard/management') return 'Điều hành khách sạn';
    if (path.startsWith('/dashboard/frontoffice')) {
      return 'Bàn Làm Việc Lễ Tân — Sơ Đồ Phòng (Room Rack)';
    }
    if (path.startsWith('/dashboard/housekeeping')) {
      return 'Điều Phối Buồng Phòng & Minibar';
    }
    if (path.startsWith('/dashboard/billing')) {
      return 'Trung Tâm Thu Ngân & Quản Lý Hóa Đơn';
    }
    if (path.startsWith('/dashboard/bookings')) {
      return 'Quản Lý Đơn Đặt Phòng';
    }
    if (path.startsWith('/dashboard/guests')) {
      return 'Quản Lý Hồ Sơ Khách Hàng (CRM)';
    }
    if (path.startsWith('/dashboard/reports')) {
      return 'Báo Cáo & Thống Kê Doanh Thu (Executive BI)';
    }

    if (effectiveRoles.includes('ADMIN')) {
      return 'Quản Trị Hệ Thống (System Console)';
    }
    if (effectiveRoles.includes('MANAGER')) {
      return 'Bảng Điều Hành Kinh Doanh (Management)';
    }
    return 'Bảng Điều Khiển Trung Tâm';
  };

  const getRoleLabel = () => {
    const r = user?.role || effectiveRoles[0];
    switch (r) {
      case 'ADMIN':
        return 'Quản trị viên';
      case 'MANAGER':
        return 'Quản lý khách sạn';
      case 'RECEPTIONIST':
        return 'Nhân viên Lễ tân';
      case 'HOUSEKEEPER':
        return 'Nhân viên Buồng phòng';
      case 'ACCOUNTANT':
        return 'Nhân viên Kế toán';
      default:
        return 'Nhân viên';
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const closeDrawer = () => {
    setMobileDrawerOpen(false);
    menuTrigger.current?.focus();
  };

  const renderNavLinks = () => (
    <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto" aria-label="Phân hệ vận hành">
      {filteredNavItems.map((item) => {
        const Icon = item.icon;
        const isActive = location.pathname === item.path;
        return (
          <Link
            key={item.path}
            to={item.path}
            aria-current={isActive ? 'page' : undefined}
            title={item.name}
            className={cn(
              'flex items-center min-h-11 gap-3 px-3.5 py-2.5 rounded-sm text-sm font-medium transition-colors',
              isActive
                ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
                : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
            )}
          >
            <Icon
              className="w-5 h-5 shrink-0"
              aria-hidden="true"
            />
            <span className="flex-1 truncate">{item.name}</span>
            {isActive && <ChevronRight className="w-4 h-4 opacity-75" />}
          </Link>
        );
      })}
    </nav>
  );

  const renderUserCard = () => (
    <div className="p-4 border-t border-slate-800 bg-slate-900/60 shrink-0">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-500/30 text-blue-400 flex items-center justify-center font-bold text-sm shrink-0">
            {(user?.fullName || user?.username || 'U')[0].toUpperCase()}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-semibold text-white truncate leading-tight">
              {user?.fullName || user?.username}
            </span>
            <span className="text-[11px] font-medium text-blue-400 truncate mt-0.5">
              {getRoleLabel()}
            </span>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="p-2 text-slate-400 hover:text-rose-400 rounded-xl hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
          title="Đăng xuất khỏi hệ thống"
          aria-label="Đăng xuất"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="pms-shell min-h-0 flex flex-col">
      {/* 1. STICKY ALERT BAR: Cảnh báo hết hạn phiên đa tab không che khuất màn hình */}
      {isSessionExpired && (
        <div className="bg-amber-500 text-slate-950 px-4 py-2.5 text-xs sm:text-sm font-medium flex items-center justify-between sticky top-0 z-50 shadow-md">
          <div className="flex items-center gap-2 max-w-4xl truncate">
            <AlertTriangle className="w-4 h-4 shrink-0 text-slate-950 animate-pulse" />
            <span className="truncate">
              Phiên đăng nhập đã kết thúc ở tab khác. Giao diện đang ở chế độ xem an toàn để bạn sao chép lại thông tin chưa lưu.
            </span>
          </div>
          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="px-3 py-1 bg-slate-950 text-white rounded-lg text-xs font-semibold hover:bg-slate-800 transition-colors shrink-0 ml-3 cursor-pointer"
          >
            Đăng nhập lại
          </button>
        </div>
      )}

      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* 2. SIDEBAR CHO DESKTOP */}
        <aside className={cn('pms-sidebar hidden flex-col w-64 text-white shrink-0', !housekeepingOnly && 'lg:flex')}>
          <div className="h-16 flex items-center px-6 gap-3 border-b border-slate-800">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-sm shadow-blue-500/30">
              <Hotel className="w-5 h-5" />
            </div>
            <div>
              <p className="font-[var(--font-heading)] font-medium text-xl leading-none text-white">HotelHub</p>
              <span className="text-xs text-slate-300">Vận hành khách sạn</span>
            </div>
          </div>

          {renderNavLinks()}
          {renderUserCard()}
        </aside>

        {/* 3. OFF-CANVAS SLIDING DRAWER CHO MOBILE & TABLET */}
        {mobileDrawerOpen && (
          <div
            className="fixed inset-0 z-40 bg-slate-950/60 lg:hidden backdrop-blur-xs transition-opacity animate-fadeIn"
            onClick={closeDrawer}
            aria-hidden="true"
          />
        )}

        <div
          id="pms-mobile-nav"
          inert={!mobileDrawerOpen}
          onKeyDown={(event) => { if (event.key === 'Escape') closeDrawer(); }}
          className={cn(
            'pms-sidebar fixed inset-y-0 left-0 z-50 w-72 max-w-full text-white flex flex-col transform transition-transform duration-250 lg:hidden',
            mobileDrawerOpen ? 'translate-x-0' : '-translate-x-full'
          )}
        >
          <div className="h-16 flex items-center justify-between px-6 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center text-white">
                <Hotel className="w-4 h-4" />
              </div>
              <span className="font-bold text-base">HotelHub PMS</span>
            </div>
            <button
              ref={closeDrawerButton}
              onClick={closeDrawer}
              className="grid place-items-center size-11 rounded-sm text-slate-300 hover:text-white hover:bg-slate-800"
              aria-label="Đóng menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {renderNavLinks()}
          {renderUserCard()}
        </div>

        {/* 4. MAIN CONTENT WRAPPER */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Topbar */}
          <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 shadow-2xs">
            <div className="flex items-center gap-3">
              <button
                ref={menuTrigger}
                onClick={() => setMobileDrawerOpen(true)}
                className="lg:hidden grid place-items-center h-11 w-11 text-slate-600 rounded-sm hover:bg-slate-100 cursor-pointer"
                aria-label="Mở menu điều hướng"
                aria-expanded={mobileDrawerOpen}
                aria-controls="pms-mobile-nav"
              >
                <Menu className="w-5 h-5" />
              </button>

              <div className="text-sm font-bold text-slate-800 hidden sm:flex items-center gap-2.5">
                <span>{getWorkspaceTitle()}</span>
                <span className="text-slate-300">•</span>
                <span className="text-xs text-blue-700 bg-blue-50 border border-blue-200/60 px-2.5 py-0.5 rounded-full font-extrabold">
                  {getRoleLabel()}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Lối tắt xem Cổng khách hàng công khai */}
              <Link
                to="/"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 hover:text-slate-900 transition-colors"
                title="Mở Website Resort dành cho khách"
              >
                <Globe className="w-3.5 h-3.5 text-blue-600" />
                <span>Xem Website Resort</span>
              </Link>

              {effectiveRoles.includes('HOUSEKEEPER') && user?.id ? (
                <HousekeepingNotifications userId={user.id} />
              ) : <button
                className="relative p-2 text-slate-500 hover:text-slate-700 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="Thông báo"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-600 rounded-full" />
              </button>}

              <div className="h-5 w-[1px] bg-slate-200 hidden sm:block" />

              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                  {(user?.fullName || user?.username || 'U')[0].toUpperCase()}
                </div>
                <div className="hidden md:flex flex-col text-left">
                  <span className="text-xs font-bold text-slate-800 leading-tight">
                    {user?.fullName || user?.username}
                  </span>
                  <span className="text-[10px] text-slate-400">{user?.email || 'nhanvien@hotelhub.com'}</span>
                </div>
              </div>
              {housekeepingOnly && user && (
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Đăng xuất"
                  title="Đăng xuất"
                  className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
                >
                  <LogOut className="size-4" aria-hidden="true" />
                  <span className="hidden lg:inline">Đăng xuất</span>
                </button>
              )}
            </div>
          </header>

          {/* Nội dung trang */}
          <main className={cn('flex-1 min-h-0 p-4 sm:p-6 lg:p-8 overflow-y-auto', housekeepingOnly && 'w-full max-w-4xl mx-auto')}>
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
};
