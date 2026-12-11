import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { reportApi } from '../features/report/services/reportApi';
import { propertyApi } from '../features/property/services/propertyApi';
import { RevenueMetricsCard } from '../features/report/components/RevenueMetricsCard';
import { OccupancyChart } from '../features/report/components/OccupancyChart';
import { RevPARStats } from '../features/report/components/RevPARStats';
import { RoomTypeRevenueTable } from '../features/report/components/RoomTypeRevenueTable';
import { ReportFilterBar } from '../features/report/components/ReportFilterBar';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Button } from '../components/ui/Button';
import { useDocumentTitle } from '../hooks';
import { AlertCircle, RefreshCw } from 'lucide-react';
import type {
  DailyReportItem,
  ReportMetrics,
  RevenueByRoomType,
} from '../features/report/types/report.types';

export const ReportsPage: React.FC = () => {
  useDocumentTitle('Báo Cáo & Thống Kê Doanh Thu');

  const [daysRange, setDaysRange] = useState<number>(7);

  // 1. Lấy chỉ số tổng quan (Overview Metrics) theo chu kỳ ngày được chọn
  const {
    data: metricsRes,
    isLoading: isLoadingMetrics,
    isError: isErrorMetrics,
    refetch: refetchMetrics,
    isRefetching: isRefetchingMetrics,
  } = useQuery({
    queryKey: ['reportMetrics', daysRange],
    queryFn: () => reportApi.getOverviewMetrics({ days: daysRange }),
  });

  // 2. Lấy biểu đồ chuỗi thời gian (Daily Occupancy & Revenue)
  const {
    data: dailyRes,
    isLoading: isLoadingDaily,
    refetch: refetchDaily,
  } = useQuery({
    queryKey: ['occupancyReport', daysRange],
    queryFn: () => reportApi.getOccupancyReport({ days: daysRange }),
  });

  // 3. Lấy phân bổ doanh thu theo hạng phòng
  const {
    data: roomTypeRes,
    isLoading: isLoadingRoomType,
    refetch: refetchRoomType,
  } = useQuery({
    queryKey: ['roomTypeRevenue'],
    queryFn: () => reportApi.getRevenueByRoomType(),
  });

  // 4. Lấy dữ liệu kiểm đếm phòng thực tế từ cơ sở dữ liệu (thay thế số liệu tĩnh)
  const {
    data: roomSummaryRes,
    refetch: refetchRoomSummary,
  } = useQuery({
    queryKey: ['roomSummaryReport'],
    queryFn: () => propertyApi.getRoomSummary(),
  });

  const handleRefreshAll = () => {
    refetchMetrics();
    refetchDaily();
    refetchRoomType();
    refetchRoomSummary();
  };

  const isInitialLoading = (isLoadingMetrics || isLoadingDaily || isLoadingRoomType) && !metricsRes;

  if (isInitialLoading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center space-y-3">
        <LoadingSpinner size="lg" text="Đang tổng hợp dữ liệu báo cáo doanh thu & công suất buồng phòng..." />
      </div>
    );
  }

  if (isErrorMetrics && !metricsRes?.data) {
    return (
      <div className="rounded-3xl bg-white border border-rose-200 p-8 sm:p-12 text-center space-y-4 max-w-lg mx-auto my-12 shadow-sm animate-fadeIn">
        <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
          <AlertCircle className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-black text-slate-800">Không thể tải báo cáo kinh doanh</h2>
        <p className="text-xs text-slate-500 leading-relaxed">
          Đã xảy ra sự cố khi kết nối tới máy chủ phân tích báo cáo. Vui lòng đảm bảo bạn đã đăng nhập với tài khoản Quản trị viên (Admin/Manager/Accountant).
        </p>
        <div className="pt-2">
          <Button variant="primary" onClick={handleRefreshAll} className="gap-2 font-bold">
            <RefreshCw className="w-4 h-4" /> Thử tải lại dữ liệu
          </Button>
        </div>
      </div>
    );
  }

  // Sử dụng dữ liệu API thật nếu có, ngược lại dùng giá trị mặc định 0 an toàn
  const rawMetrics: ReportMetrics = metricsRes?.data || {
    totalRevenue: 0,
    occupancyRate: 0,
    adr: 0,
    revPar: 0,
    totalBookings: 0,
    cancelledBookings: 0,
    revenueGrowth: 0,
    occupancyGrowth: 0,
  };

  const dailyData: DailyReportItem[] =
    dailyRes?.data && dailyRes.data.length > 0
      ? dailyRes.data
      : [];

  const roomTypeData: RevenueByRoomType[] =
    roomTypeRes?.data && roomTypeRes.data.length > 0
      ? roomTypeRes.data
      : [];

  const totalRooms = roomSummaryRes?.data?.totalRooms || 0;
  const availableRooms = roomSummaryRes?.data?.vacantClean ?? totalRooms;

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* 1. Header (Ẩn khi in ấn báo cáo) */}
      <div className="print:hidden">
        <h1 className="text-2xl font-black text-slate-800">Báo Cáo & Thống Kê Doanh Thu</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Theo dõi các chỉ số quan trọng về doanh thu và lưu trú: ADR, RevPAR, Occupancy Rate & Phân bổ hạng phòng
        </p>
      </div>

      {/* Header cho bản in ấn PDF/Máy in */}
      <div className="hidden print:block text-center border-b pb-4 mb-4">
        <h2 className="text-xl font-bold">HOTELHUB LUXURY RESORT & PMS</h2>
        <p className="text-xs">BÁO CÁO KINH DOANH VÀ CÔNG SUẤT BUỒNG PHÒNG</p>
        <p className="text-[10px] text-slate-500 mt-1">Kỳ báo cáo: {daysRange} ngày gần nhất</p>
      </div>

      {/* 2. Thanh lọc thời gian & Xuất dữ liệu CSV */}
      <ReportFilterBar
        daysRange={daysRange}
        onDaysRangeChange={setDaysRange}
        metrics={rawMetrics}
        dailyData={dailyData}
        onRefresh={handleRefreshAll}
        isLoading={isLoadingMetrics || isRefetchingMetrics || isLoadingDaily}
      />

      {/* 3. Thẻ KPI Doanh Thu 4 Chỉ Số Vàng (ADR, RevPAR, Occupancy, Revenue) */}
      <RevenueMetricsCard
        totalRevenue={rawMetrics.totalRevenue}
        occupancyRate={rawMetrics.occupancyRate}
        adr={rawMetrics.adr}
        revPar={rawMetrics.revPar}
        revenueGrowth={rawMetrics.revenueGrowth}
        occupancyGrowth={rawMetrics.occupancyGrowth}
      />

      {/* 4. Khung Biểu Đồ SVG Kép & Thẻ RevPAR Chi Tiết */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <OccupancyChart data={dailyData} />
        </div>

        <div>
          <RevPARStats
            adr={rawMetrics.adr}
            occupancyRate={rawMetrics.occupancyRate}
            totalRooms={totalRooms}
            availableRooms={availableRooms}
          />
        </div>
      </div>

      {/* 5. Bảng Phân Bổ Doanh Thu Theo Từng Hạng Phòng */}
      <RoomTypeRevenueTable
        data={roomTypeData}
        totalHotelRevenue={rawMetrics.totalRevenue}
      />
    </div>
  );
};
