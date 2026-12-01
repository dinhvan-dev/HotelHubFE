import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, Link } from 'react-router-dom';
import { propertyApi } from '../features/property/services/propertyApi';
import { reportApi } from '../features/report/services/reportApi';
import { bookingApi } from '../features/booking/services/bookingApi';
import { RevenueMetricsCard } from '../features/report/components/RevenueMetricsCard';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { StatusBadge } from '../components/common/StatusBadge';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDate } from '../utils/formatDate';
import { useDocumentTitle, usePermission } from '../hooks';
import {
  BedDouble,
  CheckCircle2,
  AlertTriangle,
  ShieldX,
  PlusCircle,
  LogIn,
  Receipt,
  Sparkles,
  RefreshCw,
  ArrowRight,
} from 'lucide-react';
import { Button } from '../components/ui/Button';

export const DashboardOverview: React.FC = () => {
  const navigate = useNavigate();
  useDocumentTitle('Điều hành khách sạn');
  const { canCheckIn, canManageBilling, canCleanRooms } = usePermission();

  // 1. Tóm tắt tình trạng phòng vật lý (Tự động đồng bộ mỗi 20s)
  const {
    data: summaryRes,
    isLoading: isLoadingSummary,
    refetch: refetchSummary,
    isRefetching: isRefetchingSummary,
  } = useQuery({
    queryKey: ['roomSummary'],
    queryFn: () => propertyApi.getRoomSummary(),
    refetchInterval: 20000,
  });

  // 2. Chỉ số doanh thu tổng quan
  const { data: metricsRes } = useQuery({
    queryKey: ['reportMetrics'],
    queryFn: () => reportApi.getOverviewMetrics(),
  });

  // 3. Đơn đặt phòng gần nhất
  const { data: bookingsRes } = useQuery({
    queryKey: ['recentBookings'],
    queryFn: () => bookingApi.getBookings({ page: 0, size: 5 }),
  });

  const summary = summaryRes?.data || {
    totalRooms: 0,
    vacantClean: 0,
    occupied: 0,
    vacantDirty: 0,
    maintenance: 0,
    occupancyRate: 0,
  };

  const metrics = metricsRes?.data || {
    totalRevenue: 0,
    occupancyRate: summary.occupancyRate || 0,
    adr: 0,
    revPar: ((summary.occupancyRate || 0) / 100) * 0,
  };

  const recentBookings = bookingsRes?.data?.items || [];

  const { vacantClean, occupied, vacantDirty, maintenance, totalRooms } = summary;

  // Tính tỷ lệ % từng trạng thái phòng cho thanh tiến trình tổng quan
  const cleanPct = totalRooms > 0 ? (vacantClean / totalRooms) * 100 : 0;
  const occupiedPct = totalRooms > 0 ? (occupied / totalRooms) * 100 : 0;
  const dirtyPct = totalRooms > 0 ? (vacantDirty / totalRooms) * 100 : 0;
  const maintPct = totalRooms > 0 ? (maintenance / totalRooms) * 100 : 0;

  return (
    <div className="space-y-8 animate-fadeIn">
      {(!summaryRes || !metricsRes) && <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">Một số số liệu chưa tải được. Các chỉ số bằng 0 bên dưới chưa thể dùng để kết luận tình hình kinh doanh.</div>}
      {/* 1. Header & Nút Làm Mới */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Điều hành khách sạn
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Theo dõi trạng thái phòng thời gian thực, tiến độ vận hành và doanh thu khách sạn
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => refetchSummary()}
          isLoading={isRefetchingSummary}
          className="self-start sm:self-auto font-bold"
        >
          <RefreshCw className={`w-4 h-4 mr-1.5 ${isRefetchingSummary ? 'animate-spin' : ''}`} />
          Làm mới dữ liệu
        </Button>
      </div>

      {isLoadingSummary ? (
        <LoadingSpinner text="Đang đồng bộ dữ liệu khách sạn..." />
      ) : (
        <>
          {/* 2. Thanh Thao Tác Nhanh (Quick Actions) */}
          <div className="bg-white p-4 rounded-3xl border border-slate-200/90 shadow-xs">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-3 px-1">
              Lối Tắt Tác Vụ Nhanh
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {canCheckIn && (
                <button
                  type="button"
                  onClick={() => navigate('/dashboard/frontoffice')}
                  className="p-3.5 rounded-2xl bg-blue-50/70 hover:bg-blue-100/70 border border-blue-200/80 text-blue-800 text-xs font-bold flex items-center justify-center gap-2 transition-all hover:scale-[1.01]"
                >
                  <LogIn className="w-4 h-4 text-blue-600" />
                  <span>Quầy Lễ Tân (Matrix)</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => navigate('/booking')}
                className="p-3.5 rounded-2xl bg-emerald-50/70 hover:bg-emerald-100/70 border border-emerald-200/80 text-emerald-800 text-xs font-bold flex items-center justify-center gap-2 transition-all hover:scale-[1.01]"
              >
                <PlusCircle className="w-4 h-4 text-emerald-600" />
                <span>Tạo Đơn Đặt Phòng</span>
              </button>

              {canManageBilling && (
                <button
                  type="button"
                  onClick={() => navigate('/dashboard/billing')}
                  className="p-3.5 rounded-2xl bg-amber-50/70 hover:bg-amber-100/70 border border-amber-200/80 text-amber-800 text-xs font-bold flex items-center justify-center gap-2 transition-all hover:scale-[1.01]"
                >
                  <Receipt className="w-4 h-4 text-amber-600" />
                  <span>Thu Ngân & Hóa Đơn</span>
                </button>
              )}

              {canCleanRooms && (
                <button
                  type="button"
                  onClick={() => navigate('/dashboard/housekeeping')}
                  className="p-3.5 rounded-2xl bg-purple-50/70 hover:bg-purple-100/70 border border-purple-200/80 text-purple-800 text-xs font-bold flex items-center justify-center gap-2 transition-all hover:scale-[1.01]"
                >
                  <Sparkles className="w-4 h-4 text-purple-600" />
                  <span>Điều Phối Buồng Phòng</span>
                </button>
              )}
            </div>
          </div>

          {/* 3. Chỉ Số Vàng Doanh Thu (Revenue Metrics) */}
          <RevenueMetricsCard
            totalRevenue={metrics.totalRevenue}
            occupancyRate={metrics.occupancyRate}
            adr={metrics.adr}
            revPar={metrics.revPar}
          />

          {/* 4. Thẻ Trạng Thái Phòng & Thanh Phân Bổ Phòng Vật Lý */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
              <div>
                <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                  <BedDouble className="w-5 h-5 text-blue-600" />
                  <span>Trạng Thái Buồng Phòng Vật Lý</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Tỷ lệ phân bổ công suất phòng hiện tại trên tổng quy mô {totalRooms} phòng
                </p>
              </div>

              <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                Công suất: {summary.occupancyRate?.toFixed(1)}%
              </span>
            </div>

            {/* Thanh tiến trình phân mảnh màu (Segmented Progress Bar) */}
            <div className="space-y-2">
              <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden flex shadow-inner">
                <div
                  style={{ width: `${cleanPct}%` }}
                  className="bg-emerald-500 h-full transition-all duration-500"
                  title={`Phòng sạch: ${vacantClean} (${cleanPct.toFixed(0)}%)`}
                />
                <div
                  style={{ width: `${occupiedPct}%` }}
                  className="bg-rose-500 h-full transition-all duration-500"
                  title={`Đang có khách: ${occupied} (${occupiedPct.toFixed(0)}%)`}
                />
                <div
                  style={{ width: `${dirtyPct}%` }}
                  className="bg-amber-500 h-full transition-all duration-500"
                  title={`Cần dọn dẹp: ${vacantDirty} (${dirtyPct.toFixed(0)}%)`}
                />
                <div
                  style={{ width: `${maintPct}%` }}
                  className="bg-slate-400 h-full transition-all duration-500"
                  title={`Đang bảo trì: ${maintenance} (${maintPct.toFixed(0)}%)`}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 text-xs pt-1">
                <span className="flex items-center gap-1.5 font-semibold text-emerald-700">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Phòng sạch: {vacantClean}
                </span>
                <span className="flex items-center gap-1.5 font-semibold text-rose-700">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Đang ở: {occupied}
                </span>
                <span className="flex items-center gap-1.5 font-semibold text-amber-700">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Cần dọn: {vacantDirty}
                </span>
                <span className="flex items-center gap-1.5 font-semibold text-slate-600">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-400" /> Bảo trì: {maintenance}
                </span>
              </div>
            </div>

            {/* 5 Hộp thống kê chi tiết */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 pt-2">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                  <BedDouble className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 font-bold uppercase block">Tổng Phòng</span>
                  <span className="text-xl font-black text-slate-900">{totalRooms}</span>
                </div>
              </div>

              <div className="bg-emerald-50/60 p-4 rounded-2xl border border-emerald-200 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[11px] text-emerald-700 font-bold uppercase block">Phòng Sạch</span>
                  <span className="text-xl font-black text-emerald-700">{vacantClean}</span>
                </div>
              </div>

              <div className="bg-rose-50/60 p-4 rounded-2xl border border-rose-200 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                  <BedDouble className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[11px] text-rose-700 font-bold uppercase block">Đang Ở</span>
                  <span className="text-xl font-black text-rose-700">{occupied}</span>
                </div>
              </div>

              <div className="bg-amber-50/60 p-4 rounded-2xl border border-amber-200 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[11px] text-amber-700 font-bold uppercase block">Cần Dọn</span>
                  <span className="text-xl font-black text-amber-700">{vacantDirty}</span>
                </div>
              </div>

              <div className="bg-slate-100/70 p-4 rounded-2xl border border-slate-200 flex items-center gap-3 col-span-2 lg:col-span-1">
                <div className="w-10 h-10 rounded-xl bg-slate-200 text-slate-700 flex items-center justify-center shrink-0">
                  <ShieldX className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 font-bold uppercase block">Bảo Trì</span>
                  <span className="text-xl font-black text-slate-800">{maintenance}</span>
                </div>
              </div>
            </div>
          </div>

          {/* 5. Đơn Đặt Phòng Gần Nhất (Recent Bookings Feed) */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-base text-slate-900">Đơn Đặt Phòng Mới Nhất</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Các giao dịch đặt phòng gần nhất được ghi nhận vào hệ thống
                </p>
              </div>

              <Link
                to="/dashboard/bookings"
                className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 transition-colors"
              >
                <span>Xem tất cả</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200 uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="p-3.5">Mã Đơn</th>
                    <th className="p-3.5">Khách Hàng</th>
                    <th className="p-3.5">Hạng Phòng</th>
                    <th className="p-3.5">Thời Gian</th>
                    <th className="p-3.5">Tổng Tiền</th>
                    <th className="p-3.5">Trạng Thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentBookings.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-3.5">
                        <span className="font-mono font-bold text-blue-600">{b.bookingCode}</span>
                        <span className="text-[10px] text-slate-400 block">{b.sourceType || 'WEBSITE'}</span>
                      </td>
                      <td className="p-3.5 font-bold text-slate-900">{b.customerName || b.guestName}</td>
                      <td className="p-3.5 text-slate-700">{b.roomTypeName}</td>
                      <td className="p-3.5 text-slate-500">
                        {formatDate(b.checkInDate)} ➔ {formatDate(b.checkOutDate)}
                      </td>
                      <td className="p-3.5 font-black text-slate-900">{formatCurrency(b.totalAmount)}</td>
                      <td className="p-3.5">
                        <StatusBadge status={b.status} domain="booking" />
                      </td>
                    </tr>
                  ))}

                  {recentBookings.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-400">
                        Chưa có đơn đặt phòng nào phát sinh hôm nay
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
