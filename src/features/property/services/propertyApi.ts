import type { AxiosRequestConfig } from 'axios';
import { http, API_ENDPOINTS } from '../../../services';
import type { ApiResponse, PageResponse } from '../../../types/api.types';
import type {
  RoomCategoryResponse,
  RoomCategoryCreateRequest,
  RoomCategoryUpdateRequest,
  RoomTypeResponse,
  RoomTypeCreateRequest,
  RoomTypeUpdateRequest,
  RoomResponse,
  FloorPlanResponse,
  RoomSummaryResponse,
  CreateRoomRequest,
  RoomImageUploadResponse,
  PublicRoomShowcaseResponse,
  ResortZone,
  ResortZoneKind,
} from '../types/room.types';
import type { RoomStatusType } from '../../../constants/roomStatus';
import type { RoomViewType } from '../../../constants/roomView';

export const propertyApi = {
  getResortZones: () => http.get<ResortZone[]>(API_ENDPOINTS.PROPERTY.RESORT_ZONES),

  createResortZone: (data: { name: string; kind: ResortZoneKind }) =>
    http.post<ResortZone>(API_ENDPOINTS.PROPERTY.RESORT_ZONES, data),

  renameResortZone: (id: string, name: string) =>
    http.patch<ResortZone>(API_ENDPOINTS.PROPERTY.RESORT_ZONE_BY_ID(id), { name }),

  // 0. Quản lý Hạng phòng (Room Categories)
  getRoomCategories: (config?: AxiosRequestConfig): Promise<ApiResponse<RoomCategoryResponse[]>> =>
    http.get<RoomCategoryResponse[]>(API_ENDPOINTS.PROPERTY.ROOM_CATEGORIES, config),

  getAdminRoomCategories: (
    params?: { page?: number; size?: number },
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<PageResponse<RoomCategoryResponse>>> =>
    http.get<PageResponse<RoomCategoryResponse>>(API_ENDPOINTS.PROPERTY.ADMIN_ROOM_CATEGORIES, {
      ...config,
      params: { page: params?.page ?? 0, size: params?.size ?? 50 },
    }),

  getRoomCategoryById: (id: string, config?: AxiosRequestConfig): Promise<ApiResponse<RoomCategoryResponse>> =>
    http.get<RoomCategoryResponse>(API_ENDPOINTS.PROPERTY.ROOM_CATEGORY_BY_ID(id), config),

  createRoomCategory: (
    data: RoomCategoryCreateRequest,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<RoomCategoryResponse>> =>
    http.post<RoomCategoryResponse>(API_ENDPOINTS.PROPERTY.ROOM_CATEGORIES, data, config),

  updateRoomCategory: (
    id: string,
    data: RoomCategoryUpdateRequest,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<RoomCategoryResponse>> =>
    http.put<RoomCategoryResponse>(API_ENDPOINTS.PROPERTY.ROOM_CATEGORY_BY_ID(id), data, config),

  deleteRoomCategory: (id: string, config?: AxiosRequestConfig): Promise<ApiResponse<void>> =>
    http.delete<void>(API_ENDPOINTS.PROPERTY.ROOM_CATEGORY_BY_ID(id), config),

  // 1. Quản lý Loại phòng (Room Types)
  getRoomTypeById: (id: string): Promise<ApiResponse<RoomTypeResponse>> =>
    http.get<RoomTypeResponse>(API_ENDPOINTS.PROPERTY.ROOM_TYPE_BY_ID(id)),
  getPublicRoomsByRoomType: (
    roomTypeId: string,
    viewType?: RoomViewType,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<PublicRoomShowcaseResponse[]>> =>
    http.get<PublicRoomShowcaseResponse[]>(API_ENDPOINTS.PROPERTY.ROOM_TYPE_PUBLIC_ROOMS(roomTypeId), {
      ...config,
      params: viewType ? { viewType } : undefined,
    }),
  getRoomTypeByCode: (code: string): Promise<ApiResponse<RoomTypeResponse>> =>
    http.get<RoomTypeResponse>(API_ENDPOINTS.PROPERTY.ROOM_TYPE_BY_CODE(code)),
  filterRoomTypes: (params: {
    roomCategoryId?: string;
    adults: number;
    children?: number;
    minPrice?: number;
    maxPrice?: number;
  }): Promise<ApiResponse<RoomTypeResponse[]>> =>
    http.get<RoomTypeResponse[]>(API_ENDPOINTS.PROPERTY.ROOM_TYPE_FILTER, { params }),
  getRoomTypes: (
    roomCategoryId?: string,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<RoomTypeResponse[]>> => {
    return http.get<RoomTypeResponse[]>(API_ENDPOINTS.PROPERTY.ROOM_TYPES, {
      ...config,
      params: roomCategoryId ? { roomCategoryId } : undefined,
    });
  },

  createRoomType: (
    data: RoomTypeCreateRequest,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<RoomTypeResponse>> => {
    return http.post<RoomTypeResponse>(API_ENDPOINTS.PROPERTY.ROOM_TYPES, data, config);
  },

  updateRoomType: (
    id: string,
    data: RoomTypeUpdateRequest,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<RoomTypeResponse>> => {
    return http.put<RoomTypeResponse>(API_ENDPOINTS.PROPERTY.ROOM_TYPE_BY_ID(id), data, config);
  },

  deleteRoomType: (id: string, config?: AxiosRequestConfig): Promise<ApiResponse<void>> => {
    return http.delete<void>(API_ENDPOINTS.PROPERTY.ROOM_TYPE_BY_ID(id), config);
  },

  // 2. Sơ đồ phòng & Thống kê
  getFloorPlan: (
    params?: {
      status?: RoomStatusType;
      roomTypeId?: string;
      floor?: number;
    },
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<FloorPlanResponse[]>> => {
    return http.get<FloorPlanResponse[]>(API_ENDPOINTS.PROPERTY.FLOOR_PLAN, {
      ...config,
      params,
    });
  },

  getRoomSummary: (config?: AxiosRequestConfig): Promise<ApiResponse<RoomSummaryResponse>> => {
    return http.get<RoomSummaryResponse>(API_ENDPOINTS.PROPERTY.ROOM_SUMMARY, config);
  },

  // 3. Tìm kiếm & Chi tiết phòng
  getAvailableRooms: (
    roomTypeId: string,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<RoomResponse[]>> => {
    return http.get<RoomResponse[]>(API_ENDPOINTS.PROPERTY.AVAILABLE_ROOMS, {
      ...config,
      params: { roomTypeId },
    });
  },

  getRoomById: (id: string, config?: AxiosRequestConfig): Promise<ApiResponse<RoomResponse>> => {
    return http.get<RoomResponse>(API_ENDPOINTS.PROPERTY.ROOM_BY_ID(id), config);
  },

  getRoomByNumber: (
    roomNumber: string,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<RoomResponse>> => {
    return http.get<RoomResponse>(API_ENDPOINTS.PROPERTY.ROOM_BY_NUMBER(roomNumber), config);
  },

  searchRooms: (
    params?: {
      status?: RoomStatusType;
      floor?: number;
      roomTypeId?: string;
      zoneId?: string;
      page?: number;
      size?: number;
    },
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<PageResponse<RoomResponse>>> => {
    return http.get<PageResponse<RoomResponse>>(API_ENDPOINTS.PROPERTY.ROOMS, {
      ...config,
      params,
    });
  },

  // 4. Quản trị & Cập nhật phòng
  createRoom: (
    data: CreateRoomRequest,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<RoomResponse>> => {
    return http.post<RoomResponse>(API_ENDPOINTS.PROPERTY.ROOMS, data, config);
  },

  updateRoom: (
    id: string,
    data: CreateRoomRequest,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<RoomResponse>> => {
    return http.put<RoomResponse>(API_ENDPOINTS.PROPERTY.ROOM_BY_ID(id), data, config);
  },

  updateRoomStatus: (
    id: string,
    request: { status: RoomStatusType; note?: string },
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<RoomResponse>> => {
    return http.patch<RoomResponse>(API_ENDPOINTS.PROPERTY.ROOM_STATUS(id), request, config);
  },

  deleteRoom: (id: string, config?: AxiosRequestConfig): Promise<ApiResponse<void>> => {
    return http.delete<void>(API_ENDPOINTS.PROPERTY.ROOM_BY_ID(id), config);
  },

  // 5. Tải ảnh phòng & thư viện ảnh lên máy chủ
  uploadRoomImage: (
    file: File,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<RoomImageUploadResponse>> => {
    const formData = new FormData();
    formData.append('file', file);
    return http.post<RoomImageUploadResponse>(API_ENDPOINTS.PROPERTY.UPLOAD_ROOM_IMAGE, formData, {
      timeout: 30000,
      ...config,
    });
  },

  uploadRoomImagesBatch: (
    files: File[],
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<RoomImageUploadResponse[]>> => {
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));
    return http.post<RoomImageUploadResponse[]>(API_ENDPOINTS.PROPERTY.UPLOAD_ROOM_IMAGES_BATCH, formData, {
      timeout: 60000,
      ...config,
    });
  },
};
