import { adaptGuest } from '../../../services/apiAdapters';
import type { AxiosRequestConfig } from 'axios';
import { http, API_ENDPOINTS } from '../../../services';
import type { ApiResponse, PageResponse } from '../../../types/api.types';
import type { BookingResponse } from '../../booking/types/booking.types';
import type {
  GuestResponse,
  GuestSearchCriteria,
  GuestCreateRequest,
  GuestUpdateRequest,
} from '../types/guest.types';

export const guestApi = {
  getMyGuestProfile: (): Promise<ApiResponse<GuestResponse | null>> =>
    http
      .get<GuestResponse | null>(API_ENDPOINTS.GUEST.ME)
      .then((response) => ({
        ...response,
        data: response.data ? adaptGuest(response.data) : response.data,
      })),
  deleteGuest: (id: string): Promise<ApiResponse<void>> => http.delete<void>(API_ENDPOINTS.GUEST.BY_ID(id)),
  getGuestBookings: (id: string): Promise<ApiResponse<BookingResponse[]>> =>
    http.get<BookingResponse[]>(API_ENDPOINTS.GUEST.BOOKINGS(id)),
  lookupGuestByPhone: (phoneNumber: string): Promise<ApiResponse<GuestResponse>> =>
    http.get<GuestResponse>(API_ENDPOINTS.GUEST.LOOKUP_PHONE, { params: { phoneNumber } }),
  createGuest: (
    data: GuestCreateRequest,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<GuestResponse>> => {
    return http.post<GuestResponse>(API_ENDPOINTS.GUEST.BASE, data, config);
  },

  updateGuest: (
    id: string,
    data: GuestUpdateRequest,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<GuestResponse>> => {
    return http.put<GuestResponse>(API_ENDPOINTS.GUEST.BY_ID(id), data, config);
  },

  getGuestById: (
    id: string,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<GuestResponse>> => {
    return http.get<GuestResponse>(API_ENDPOINTS.GUEST.BY_ID(id), config).then(response => ({ ...response, data: response.data ? adaptGuest(response.data) : response.data }));
  },

  searchGuests: (
    criteria?: GuestSearchCriteria,
    page = 0,
    size = 20,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<PageResponse<GuestResponse>>> => {
    return http.get<PageResponse<GuestResponse>>(API_ENDPOINTS.GUEST.BASE, {
      ...config,
      params: { ...criteria, page, size },
    }).then(response => ({ ...response, data: response.data ? { ...response.data, items: response.data.items.map(adaptGuest) } : response.data }));
  },

  lookupGuest: (
    idType: string,
    idNumber: string,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<GuestResponse>> => {
    return http.get<GuestResponse>(API_ENDPOINTS.GUEST.LOOKUP, {
      ...config,
      params: { idType, idNumber },
    });
  },

  toggleBlacklist: (
    id: string,
    reason: string,
    blacklisted: boolean,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<GuestResponse>> => {
    if (blacklisted) {
      return http.patch<GuestResponse>(API_ENDPOINTS.GUEST.BLACKLIST(id), { reason }, config);
    } else {
      return http.delete<GuestResponse>(API_ENDPOINTS.GUEST.BLACKLIST(id), config);
    }
  },
};
