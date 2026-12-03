import type { AxiosRequestConfig } from 'axios';
import { http, API_ENDPOINTS, createIdempotentConfig } from '../../../services';
import { guestApi } from '../../guest/services/guestApi';
import { bookingApi } from '../../booking/services/bookingApi';
import { formatDateForApi } from '../../../utils/formatDate';
import type { ApiResponse } from '../../../types/api.types';
import type { BookingDetailResponse, BookingItemRequest } from '../../booking/types/booking.types';
import type {
  CheckInPayload,
  CheckOutPayload,
  ExtraChargePayload,
  WalkInCheckInPayload,
} from '../types/frontoffice.types';

export interface CounterBookingPayload {
  guestId?: string;
  guestName: string;
  idType: 'CITIZEN_ID' | 'PASSPORT' | 'DRIVER_LICENSE';
  idNumber: string;
  phone: string;
  email?: string;
  checkInDate: string;
  checkOutDate: string;
  items: Array<{
    roomTypeId: string;
    roomId: string;
    adults: number;
    children: number;
  }>;
  depositAmount?: number;
  note?: string;
  checkInImmediately?: boolean;
}

async function resolveOrCreateCounterGuest(payload: {
  guestId?: string;
  guestName: string;
  idType: 'CITIZEN_ID' | 'PASSPORT' | 'DRIVER_LICENSE';
  idNumber: string;
  phone: string;
  email?: string;
}): Promise<string> {
  if (payload.guestId) {
    return payload.guestId;
  }

  let guestId: string | undefined;
  try {
    const lookupRes = await guestApi.lookupGuest(payload.idType, payload.idNumber);
    if (lookupRes.success && lookupRes.data?.id) {
      guestId = lookupRes.data.id;
    }
  } catch {
    // Chưa có khách theo số giấy tờ -> thử tra thêm theo số điện thoại
  }

  if (!guestId) {
    try {
      const phoneRes = await guestApi.lookupGuestByPhone(payload.phone);
      if (phoneRes.success && phoneRes.data?.id) {
        guestId = phoneRes.data.id;
      }
    } catch {
      // Bỏ qua nếu khách chưa có trong CRM
    }
  }

  if (!guestId) {
    const createGuestRes = await guestApi.createGuest({
      fullName: payload.guestName,
      idType: payload.idType,
      idNumber: payload.idNumber,
      phoneNumber: payload.phone,
      email: payload.email || undefined,
    });

    if (!createGuestRes.success || !createGuestRes.data?.id) {
      throw new Error(createGuestRes.message || 'Không thể tạo mới hồ sơ khách hàng');
    }
    guestId = createGuestRes.data.id;
  }

  return guestId;
}

export const frontofficeApi = {
  /**
   * 1. Thủ tục Check-in cho đơn đặt phòng có sẵn (Reserved Check-in)
   * Khớp 100% với POST /api/v1/bookings/{id}/check-in
   */
  checkIn: (
    bookingId: string,
    payload: CheckInPayload,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<BookingDetailResponse>> => {
    const idempotentConfig = createIdempotentConfig(undefined, config);
    return http.post<BookingDetailResponse>(
      API_ENDPOINTS.BOOKING.CHECK_IN(bookingId),
      payload,
      idempotentConfig
    );
  },

  /**
   * 2. Thủ tục Check-in Nhanh cho Khách Vãng Lai (Atomic Walk-In Check-in)
   * Tự động: Khởi tạo/Tìm khách hàng -> Tạo Đơn đặt giữ phòng (kèm roomId) -> Hoàn tất Check-in
   */
  walkInCheckIn: async (payload: WalkInCheckInPayload): Promise<ApiResponse<BookingDetailResponse>> => {
    const now = new Date();
    const checkOut = new Date(now);
    checkOut.setDate(checkOut.getDate() + Math.max(1, payload.nights || 1));

    const checkInDateStr = formatDateForApi(now);
    const checkOutDateStr = formatDateForApi(checkOut);

    return frontofficeApi.createCounterBooking({
      guestName: payload.guestName,
      idType: payload.idType,
      idNumber: payload.idNumber,
      phone: payload.phone,
      email: payload.email,
      checkInDate: checkInDateStr,
      checkOutDate: checkOutDateStr,
      items: [
        {
          roomTypeId: payload.roomTypeId,
          roomId: payload.roomId,
          adults: 2,
          children: 0,
        },
      ],
      depositAmount: 0,
      note: payload.note || 'Khách vãng lai nhận phòng trực tiếp tại quầy Lễ tân',
      checkInImmediately: true,
    });
  },

  /**
   * 2b. Tạo đơn đặt phòng tại quầy cho Lễ tân (hỗ trợ cả Walk-in nhận phòng ngay lẫn đặt trước nhiều phòng)
   */
  createCounterBooking: async (
    payload: CounterBookingPayload
  ): Promise<ApiResponse<BookingDetailResponse>> => {
    const guestId = await resolveOrCreateCounterGuest(payload);

    const requestItems: BookingItemRequest[] = payload.items.map((item) => ({
      roomTypeId: item.roomTypeId,
      roomId: item.roomId,
      adults: item.adults,
      children: item.children,
      quantity: 1,
    }));

    const bookingRes = await bookingApi.createBooking({
      guestId,
      checkInDate: payload.checkInDate,
      checkOutDate: payload.checkOutDate,
      items: requestItems,
      sourceType: 'DIRECT',
      depositAmount: payload.depositAmount ?? 0,
      waitForOnlinePayment: false,
      specialRequests:
        payload.note?.trim() ||
        (payload.checkInImmediately
          ? 'Khách vãng lai nhận phòng trực tiếp tại quầy Lễ tân'
          : 'Đơn đặt trực tiếp tại quầy Lễ tân'),
    });

    if (!bookingRes.success || !bookingRes.data?.id) {
      throw new Error(bookingRes.message || 'Không thể khởi tạo đơn đặt phòng tại quầy');
    }

    if (!payload.checkInImmediately) {
      return bookingRes;
    }

    const booking = bookingRes.data;
    const bookingItems = booking.items ?? [];
    if (bookingItems.length === 0) {
      throw new Error('Đơn đặt phòng không có mục phòng hợp lệ để gán số phòng');
    }

    const roomAssignments = bookingItems.map((bi, idx) => ({
      bookingItemId: bi.bookingItemId || bi.id || '',
      roomId: bi.roomId || payload.items[idx]?.roomId || '',
    }));

    if (roomAssignments.some((a) => !a.bookingItemId || !a.roomId)) {
      throw new Error('Thiếu thông tin phòng vật lý để hoàn tất Check-in ngay');
    }

    return frontofficeApi.checkIn(booking.id, {
      roomAssignments,
      note: payload.note?.trim() || 'Khách vãng lai nhận phòng trực tiếp tại quầy Lễ tân',
    });
  },

  /**
   * 3. Thủ tục Check-out trả phòng & tất toán
   * Khớp 100% với POST /api/v1/bookings/{id}/check-out
   */
  checkOut: (
    bookingId: string,
    payload: CheckOutPayload,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<BookingDetailResponse>> => {
    const idempotentConfig = createIdempotentConfig(undefined, config);
    return http.post<BookingDetailResponse>(
      API_ENDPOINTS.BOOKING.CHECK_OUT(bookingId),
      payload,
      idempotentConfig
    );
  },

  /**
   * 4. Thêm phụ phí dịch vụ minibar, giặt ủi, hỏng đồ
   * Khớp 100% với POST /api/v1/billing/charges
   */
  addExtraCharge: (
    payload: ExtraChargePayload,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<unknown>> => {
    const idempotentConfig = createIdempotentConfig(undefined, config);
    return http.post<unknown>(API_ENDPOINTS.BILLING.CHARGES, payload, idempotentConfig);
  },
};
