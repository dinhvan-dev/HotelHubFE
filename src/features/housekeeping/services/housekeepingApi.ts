import type { AxiosRequestConfig } from 'axios';
import { http, API_ENDPOINTS } from '../../../services';
import type { ApiResponse } from '../../../types/api.types';
import type { UserResponse } from '../../auth/types/auth.types';
import type {
  HousekeepingTaskResponse,
  CreateTaskRequest,
  CompleteTaskRequest,
  RoomCleaningSummaryResponse,
  AssignTaskRequest,
  MinibarProduct,
} from '../types/housekeeping.types';

export const housekeepingApi = {
  getStaff: () => http.get<UserResponse[]>('/api/users/staff', { params: { role: 'HOUSEKEEPER' } }),
  assignTask: (taskId: string, request: AssignTaskRequest) =>
    http.patch<HousekeepingTaskResponse>(API_ENDPOINTS.HOUSEKEEPING.TASK_ASSIGN(taskId), request),
  cancelTask: (taskId: string) =>
    http.patch<HousekeepingTaskResponse>(API_ENDPOINTS.HOUSEKEEPING.TASK_CANCEL(taskId)),
  getMinibarCatalog: () =>
    http.get<MinibarProduct[]>(API_ENDPOINTS.HOUSEKEEPING.MINIBAR_CATALOG),
  getMinibarChecks: (bookingId: string) =>
    http.get<HousekeepingTaskResponse[]>(API_ENDPOINTS.HOUSEKEEPING.MINIBAR_CHECKS(bookingId)),
  requestMinibarChecks: (bookingId: string) =>
    http.post<HousekeepingTaskResponse[]>(API_ENDPOINTS.HOUSEKEEPING.MINIBAR_CHECKS(bookingId)),
  postMinibarCharges: (taskId: string) =>
    http.patch<HousekeepingTaskResponse>(API_ENDPOINTS.HOUSEKEEPING.TASK_POST_MINIBAR(taskId)),
  getTaskById: (taskId: string): Promise<ApiResponse<HousekeepingTaskResponse>> =>
    http.get<HousekeepingTaskResponse>(API_ENDPOINTS.HOUSEKEEPING.TASK_BY_ID(taskId)),
  getTasks: (
    params?: {
      status?: string;
      floor?: number;
      zoneId?: string;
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
