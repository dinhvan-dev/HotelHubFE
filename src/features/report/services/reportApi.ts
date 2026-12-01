import type { AxiosRequestConfig } from 'axios';
import { http, API_ENDPOINTS } from '../../../services';
import type { ApiResponse } from '../../../types/api.types';
import type { ReportMetrics, DailyReportItem, RevenueByRoomType } from '../types/report.types';

export const reportApi = {
  getOverviewMetrics: (
    params?: { days?: number },
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<ReportMetrics>> => {
    return http.get<ReportMetrics>(API_ENDPOINTS.REPORT.REVENUE, {
      ...config,
      params,
    });
  },

  getOccupancyReport: (
    params?: { days?: number; startDate?: string; endDate?: string },
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<DailyReportItem[]>> => {
    return http.get<DailyReportItem[]>(API_ENDPOINTS.REPORT.OCCUPANCY, {
      ...config,
      params,
    });
  },

  getRevenueByRoomType: (
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<RevenueByRoomType[]>> => {
    return http.get<RevenueByRoomType[]>(API_ENDPOINTS.REPORT.ROOM_TYPE_REVENUE, config);
  },
};
