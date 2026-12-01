export const APP_CONFIG = {
  HOTEL_NAME: 'HotelHub PMS',
  HOTEL_DESCRIPTION: 'Hệ thống Quản lý và Vận hành Khách sạn Hiện đại',
  HOTLINE: '1900 8888',
  SUPPORT_EMAIL: 'support@hotelhub.com',
  DEFAULT_CHECK_IN_TIME: '14:00',
  DEFAULT_CHECK_OUT_TIME: '12:00',
  DEFAULT_PAGE_SIZE: 20,
  BOOKING_LOCK_DURATION_MINUTES: 5,
  BOOKING_LOCK_DURATION_MS: 5 * 60 * 1000,
  DEPOSIT_PERCENTAGE: 0.3, // 30% tiền cọc giữ chỗ
} as const;

export const DATE_FORMATS = {
  DISPLAY_DATE: 'dd/MM/yyyy',
  DISPLAY_DATETIME: 'dd/MM/yyyy HH:mm',
  API_DATE: 'yyyy-MM-dd',
} as const;
