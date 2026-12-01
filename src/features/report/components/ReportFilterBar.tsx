import React from 'react';
import { Download, Printer, RefreshCw } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import type { DailyReportItem, ReportMetrics } from '../types/report.types';

interface ReportFilterBarProps {
  daysRange: number;
  onDaysRangeChange: (days: number) => void;
  metrics: ReportMetrics | null;
  dailyData: DailyReportItem[];
  onRefresh: () => void;
  isLoading?: boolean;
}

export const ReportFilterBar: React.FC<ReportFilterBarProps> = ({
  daysRange,
  onDaysRangeChange,
  metrics,
  dailyData,
  onRefresh,
  isLoading,
}) => {
  // Xuất file CSV chuẩn RFC 4180 có chèn tiền tố BOM \uFEFF cho Microsoft Excel Tiếng Việt
  const handleExportCSV = () => {
    const headers = ['Ngày', 'Doanh Thu (VND)', 'Công Suất Phòng (%)'];
    const rows = dailyData.map((d) => [
      `"${d.date}"`,
      d.revenue,
      `"${d.occupancyRate}%"`,
    ]);

    // Thêm phần tổng kết
    const summaryRows = [
      [],
      ['TỔNG KẾT KỲ BÁO CÁO', '', ''],
      ['Tổng doanh thu:', metrics ? metrics.totalRevenue : 0, ''],
      ['Công suất trung bình:', metrics ? `"${metrics.occupancyRate}%"` : '0%', ''],
      ['Giá bình quân ngày (ADR):', metrics ? metrics.adr : 0, ''],
      ['RevPAR:', metrics ? metrics.revPar : 0, ''],
      ['Tổng số đơn phòng:', metrics ? metrics.totalBookings : 0, ''],
    ];

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(',')), ...summaryRows.map((r) => r.join(','))].join('\r\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Bao_cao_doanh_thu_HotelHub_${daysRange}ngay.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between print:hidden">
      {/* 1. Chọn khoảng thời gian */}
      <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-bold text-slate-600 w-full sm:w-auto">
        <button
          type="button"
          onClick={() => onDaysRangeChange(1)}
          className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-lg transition-all ${
            daysRange === 1 ? 'bg-white text-slate-900 shadow-xs' : 'hover:text-slate-900'
          }`}
        >
          Hôm nay
        </button>

        <button
          type="button"
          onClick={() => onDaysRangeChange(7)}
          className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-lg transition-all ${
            daysRange === 7 ? 'bg-white text-blue-700 shadow-xs' : 'hover:text-slate-900'
          }`}
        >
          7 ngày qua
        </button>

        <button
          type="button"
          onClick={() => onDaysRangeChange(30)}
          className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-lg transition-all ${
            daysRange === 30 ? 'bg-white text-blue-700 shadow-xs' : 'hover:text-slate-900'
          }`}
        >
          30 ngày qua (Tháng)
        </button>
      </div>

      {/* 2. Nút Thao tác: Xuất CSV, In ấn, Làm mới */}
      <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
        <Button
          variant="outline"
          size="sm"
          onClick={handleExportCSV}
          disabled={dailyData.length === 0}
          className="font-bold text-xs"
        >
          <Download className="w-3.5 h-3.5 mr-1.5" /> Xuất File CSV (Excel)
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={() => window.print()}
          className="font-bold text-xs"
        >
          <Printer className="w-3.5 h-3.5 mr-1.5" /> In Báo Cáo
        </Button>

        <Button
          variant="secondary"
          size="sm"
          onClick={onRefresh}
          isLoading={isLoading}
          className="font-bold text-xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${isLoading ? 'animate-spin' : ''}`} /> Làm mới
        </Button>
      </div>
    </div>
  );
};
