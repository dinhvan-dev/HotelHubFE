import type { AxiosRequestConfig } from 'axios';
import { http, API_ENDPOINTS } from '../../../services';
import type { ApiResponse } from '../../../types/api.types';
import type {
  HousekeepingTaskResponse,
  CreateTaskRequest,
  CompleteTaskRequest,
  RoomCleaningSummaryResponse,
} from '../types/housekeeping.types';

export const housekeepingApi = {
  getTaskById: (taskId: string): Promise<ApiResponse<HousekeepingTaskResponse>> =>
    http.get<HousekeepingTaskResponse>(API_ENDPOINTS.HOUSEKEEPING.TASK_BY_ID(taskId)),
  getTasks: (
    params?: {
      status?: string;
      floor?: number;
    },
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<HousekeepingTaskResponse[]>> => {
    return http.get<HousekeepingTaskResponse[]>(API_ENDPOINTS.HOUSEKEEPING.TASKS, {
      ...config,
      params,
    });
  },

  createTask: (
    data: CreateTaskRequest,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<HousekeepingTaskResponse>> => {
    return http.post<HousekeepingTaskResponse>(API_ENDPOINTS.HOUSEKEEPING.TASKS, data, config);
  },

  startCleaning: (
    taskId: string,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<HousekeepingTaskResponse>> => {
    return http.patch<HousekeepingTaskResponse>(
      API_ENDPOINTS.HOUSEKEEPING.TASK_START(taskId),
      undefined,
      config
    );
  },

  completeCleaning: (
    taskId: string,
    data?: CompleteTaskRequest,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<HousekeepingTaskResponse>> => {
    return http.patch<HousekeepingTaskResponse>(
      API_ENDPOINTS.HOUSEKEEPING.TASK_COMPLETE(taskId),
      data,
      config
    );
  },

  getCleaningSummary: (
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<RoomCleaningSummaryResponse>> => {
    return http.get<RoomCleaningSummaryResponse>(API_ENDPOINTS.HOUSEKEEPING.SUMMARY, config);
  },
};
