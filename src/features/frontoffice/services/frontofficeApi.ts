import type { AxiosRequestConfig } from 'axios';
import { http, API_ENDPOINTS, createIdempotentConfig } from '../../../services';
import { guestApi } from '../../guest/services/guestApi';
import { bookingApi } from '../../booking/services/bookingApi';
import type { ApiResponse } from '../../../types/api.types';
import type { BookingDetailResponse } from '../../booking/types/booking.types';
import type {
  CheckInPayload,
  CheckOutPayload,
  ExtraChargePayload,
  WalkInCheckInPayload,
} from '../types/frontoffice.types';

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
   * Tự động: Khởi tạo/Tìm khách hàng -> Tạo Đơn đặt giữ phòng -> Gán phòng vật lý -> Hoàn tất Check-in
   */
  walkInCheckIn: async (payload: WalkInCheckInPayload): Promise<ApiResponse<BookingDetailResponse>> => {
    // Bước 1: Tra cứu hoặc tạo mới hồ sơ khách lưu trú
    let guestId: string | undefined;
    try {
      const lookupRes = await guestApi.lookupGuest(payload.idType, payload.idNumber);
      if (lookupRes.success && lookupRes.data?.id) {
        guestId = lookupRes.data.id;
      }
    } catch {
      // Bỏ qua nếu khách chưa có trong hệ thống CRM
    }

    if (!guestId) {
      const createGuestRes = await guestApi.createGuest({
        fullName: payload.guestName,
        idType: payload.idType,
        idNumber: payload.idNumber,
        phoneNumber: payload.phone,
        email: payload.email,
      });

      if (!createGuestRes.success || !createGuestRes.data?.id) {
        throw new Error(createGuestRes.message || 'Không thể tạo mới hồ sơ khách hàng');
      }
      guestId = createGuestRes.data.id;
    }

    // Bước 2: Tính toán ngày lưu trú (Hôm nay -> +nights đêm)
    const today = new Date();
    const checkOut = new Date();
    checkOut.setDate(today.getDate() + (payload.nights || 1));

    const checkInDateStr = today.toISOString().split('T')[0];
    const checkOutDateStr = checkOut.toISOString().split('T')[0];

    // Bước 3: Tạo đơn đặt phòng vãng lai (WALK_IN)
    const bookingRes = await bookingApi.createBooking({
      guestId,
      checkInDate: checkInDateStr,
      checkOutDate: checkOutDateStr,
      items: [
        {
          roomTypeId: payload.roomTypeId,
          adults: 2,
          children: 0,
        },
      ],
      sourceType: 'DIRECT',
      specialRequests: payload.note || 'Khách vãng lai nhận phòng trực tiếp tại quầy Lễ tân',
    });

    if (!bookingRes.success || !bookingRes.data?.id) {
      throw new Error(bookingRes.message || 'Không thể khởi tạo đơn đặt phòng vãng lai');
    }

    const booking = bookingRes.data;
    const bookingItemId = booking.items?.[0]?.id;

    if (!bookingItemId) {
      throw new Error('Đơn đặt phòng không có mục phòng hợp lệ để gán số phòng');
    }

    // Bước 4: Thực hiện gán phòng vật lý và Check-in
    return frontofficeApi.checkIn(booking.id, {
      roomAssignments: [
        {
          bookingItemId,
          roomId: payload.roomId,
        },
      ],
      note: payload.note,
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
