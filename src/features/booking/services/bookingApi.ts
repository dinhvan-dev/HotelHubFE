import type { AxiosRequestConfig } from 'axios';
import { adaptAvailability, adaptBooking, type AvailabilityDto } from '../../../services/apiAdapters';
import { http, API_ENDPOINTS, createIdempotentConfig } from '../../../services';
import type { ApiResponse, PageResponse } from '../../../types/api.types';
import type {
  RoomAvailabilityResponse,
  BookingCreateRequest,
  GuestBookingCreateRequest,
  BookingResponse,
  BookingDetailResponse,
  BookingSearchCriteria,
  AutoAssignSuggestionResponse,
} from '../types/booking.types';
import type { BookingStatusType } from '../constants/bookingStatus';

function adaptBookingPage(response: ApiResponse<PageResponse<BookingResponse>>) {
  return { ...response, data: response.data ? { ...response.data, items: response.data.items.map(adaptBooking) } : response.data };
}
function adaptBookingDetail(response: ApiResponse<BookingDetailResponse>) {
  return { ...response, data: response.data ? adaptBooking(response.data) : response.data };
}

export const bookingApi = {
  markNoShow: (id: string, note: string): Promise<ApiResponse<BookingDetailResponse>> =>
    http.post<BookingDetailResponse>(API_ENDPOINTS.BOOKING.NO_SHOW(id), { note }),
  checkAvailability: (
    checkInDate: string,
    checkOutDate: string,
    roomCategoryId?: string,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<RoomAvailabilityResponse[]>> => {
    return http.get<AvailabilityDto[]>(API_ENDPOINTS.BOOKING.AVAILABILITY, {
      ...config,
      params: {
        checkInDate,
        checkOutDate,
        ...(roomCategoryId ? { roomCategoryId } : {}),
      },
    }).then(response => ({ ...response, data: response.data?.map(adaptAvailability) }));
  },

  createBooking: (
    data: BookingCreateRequest,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<BookingDetailResponse>> => {
    const idempotentConfig = createIdempotentConfig(undefined, config);
    return http.post<BookingDetailResponse>(API_ENDPOINTS.BOOKING.BASE, data, idempotentConfig).then(adaptBookingDetail);
  },

  // Self-service cho tài khoản Khách hàng (GUEST)
  createMyBooking: (
    data: GuestBookingCreateRequest,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<BookingDetailResponse>> => {
    const idempotentConfig = createIdempotentConfig(undefined, config);
    return http.post<BookingDetailResponse>(API_ENDPOINTS.BOOKING.MY_BASE, data, idempotentConfig).then(adaptBookingDetail);
  },

  confirmAssistantDraft: (
    id: string,
    booking: GuestBookingCreateRequest,
    expectedTotal: number,
  ): Promise<ApiResponse<BookingDetailResponse>> =>
    http.post<BookingDetailResponse>(API_ENDPOINTS.ASSISTANT.CONFIRM_BOOKING_DRAFT(id), {
      booking, expectedTotal, confirmed: true,
    }).then(adaptBookingDetail),

  getCheckInNotices: () => http.get<Array<{ bookingId: string; bookingCode: string; roomNumber: string; message: string }>>(API_ENDPOINTS.BOOKING.CHECK_IN_NOTICES),

  getMyBookings: (
    params?: { page?: number; size?: number; status?: BookingStatusType },
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<PageResponse<BookingResponse>>> => {
    return http.get<PageResponse<BookingResponse>>(API_ENDPOINTS.BOOKING.MY_BASE, {
      ...config,
      params: {
        page: params?.page ?? 0,
        size: params?.size ?? 20,
        status: params?.status,
      },
    }).then(adaptBookingPage);
  },

  getMyBookingById: (
    id: string,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<BookingDetailResponse>> => {
    return http.get<BookingDetailResponse>(API_ENDPOINTS.BOOKING.MY_BY_ID(id), config).then(adaptBookingDetail);
  },

  cancelMyBooking: (
    id: string,
    reason: string,
    expectedRefund: number,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<BookingDetailResponse>> => {
    return http.post<BookingDetailResponse>(API_ENDPOINTS.BOOKING.MY_CANCEL(id), { reason, expectedRefund }, config).then(adaptBookingDetail);
  },

  getSuggestedRooms: (
    id: string,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<AutoAssignSuggestionResponse>> => {
    return http.get<AutoAssignSuggestionResponse>(API_ENDPOINTS.BOOKING.SUGGESTED_ROOMS(id), config);
  },

  getBookings: (
    paramsOrPage?: (BookingSearchCriteria & { page?: number; size?: number }) | number,
    size?: number,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<PageResponse<BookingResponse>>> => {
    if (typeof paramsOrPage === 'number') {
      return http.get<PageResponse<BookingResponse>>(API_ENDPOINTS.BOOKING.BASE, {
        ...config,
        params: { page: paramsOrPage, size: size ?? 20 },
      }).then(adaptBookingPage);
    }
    const params = paramsOrPage || {};
    return http.get<PageResponse<BookingResponse>>(API_ENDPOINTS.BOOKING.BASE, {
      ...config,
      params: {
        page: params.page ?? 0,
        size: params.size ?? 20,
        keyword: params.keyword,
        status: params.status,
        checkInDateFrom: params.checkInDateFrom,
        checkInDateTo: params.checkInDateTo,
      },
    }).then(adaptBookingPage);
  },

  getBookingById: (
    id: string,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<BookingDetailResponse>> => {
    return http.get<BookingDetailResponse>(API_ENDPOINTS.BOOKING.BY_ID(id), config).then(adaptBookingDetail);
  },

  getBookingByCode: (
    code: string,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<BookingDetailResponse>> => {
    return http.get<BookingDetailResponse>(API_ENDPOINTS.BOOKING.BY_CODE(code), config).then(adaptBookingDetail);
  },

  cancelBooking: (
    id: string,
    reason: string,
    expectedRefund: number,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<BookingDetailResponse>> => {
    return http.post<BookingDetailResponse>(API_ENDPOINTS.BOOKING.CANCEL(id), { reason, expectedRefund }, config).then(adaptBookingDetail);
  },
};
