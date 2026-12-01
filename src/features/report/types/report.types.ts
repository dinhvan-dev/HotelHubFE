import type { MoneyAmount, ISODateString } from '../../../types/api.types';

export interface ReportMetrics {
  totalRevenue: MoneyAmount;
  occupancyRate: number; // percentage
  adr: MoneyAmount; // Average Daily Rate (Giá phòng trung bình ngày)
  revPar: MoneyAmount; // Revenue Per Available Room (Doanh thu trên phòng sẵn có)
  totalBookings: number;
  cancelledBookings: number;
  revenueGrowth?: number; // Tỷ lệ tăng trưởng doanh thu so với kỳ trước (%)
  occupancyGrowth?: number;
}

export interface DailyReportItem {
  date: ISODateString | string;
  revenue: MoneyAmount;
  occupancyRate: number;
  roomsSold?: number;
}

export interface RevenueByRoomType {
  roomTypeId: string;
  roomTypeCode?: string;
  roomTypeName: string;
  totalRevenue: MoneyAmount;
  totalNightsSold: number;
  occupancyRate?: number;
}
