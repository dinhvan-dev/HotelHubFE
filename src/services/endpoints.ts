/**
 * Helper mã hóa an toàn tham số URL, phòng tránh lỗi truyền undefined hoặc ký tự đặc biệt
 */
const enc = (val: string | number, paramName = 'id'): string => {
  if (val === undefined || val === null || String(val).trim() === '' || String(val) === 'undefined') {
    console.warn(`[API_ENDPOINTS] Cảnh báo: Tham số URL '${paramName}' không hợp lệ:`, val);
    return 'invalid';
  }
  return encodeURIComponent(String(val).trim());
};

export const API_ENDPOINTS = {
  // 1. Phân hệ Xác thực & Phân quyền (Auth)
  AUTH: {
    LOGIN: '/api/auth/login',
    REGISTER: '/api/auth/register',
    REFRESH_TOKEN: '/api/auth/refresh-token',
  },

  // 2. Quản lý Tài khoản & Nhân sự (User & Staff)
  USERS: {
    ME: '/api/users/me',
    CHANGE_PASSWORD: '/api/users/me/change-password',
    STAFF_LIST: '/api/users/staff',
    ALL_STAFF: '/api/users/staff/all',
    UPDATE_PROFILE: (username: string) => `/api/users/${enc(username, 'username')}/profile`,
    CREATE_STAFF: '/api/users/staff',
    BY_USERNAME: (username: string) => `/api/users/${enc(username, 'username')}`,
    UPDATE_ROLES: (username: string) => `/api/users/${enc(username, 'username')}/roles`,
    UPDATE_STATUS: (username: string) => `/api/users/${enc(username, 'username')}/status`,
    DELETE: (id: string) => `/api/users/${enc(id, 'userId')}`,
  },

  // 3. Quản lý Thuộc tính & Phòng ốc (Property)
  PROPERTY: {
    RESORT_ZONES: '/api/v1/resort-zones',
    RESORT_ZONE_BY_ID: (id: string) => `/api/v1/resort-zones/${id}`,
    ROOM_CATEGORIES: '/api/v1/room-categories',
    ADMIN_ROOM_CATEGORIES: '/api/v1/room-categories/admin',
    ROOM_CATEGORY_BY_ID: (id: string) => `/api/v1/room-categories/${enc(id, 'roomCategoryId')}`,
    ROOM_TYPES: '/api/v1/room-types',
    ADMIN_ROOM_TYPES: '/api/v1/room-types/admin',
    ROOM_TYPE_BY_ID: (id: string) => `/api/v1/room-types/${enc(id, 'roomTypeId')}`,
    ROOM_TYPE_PUBLIC_ROOMS: (id: string) => `/api/v1/room-types/${enc(id, 'roomTypeId')}/rooms`,
    ROOM_TYPE_BY_CODE: (code: string) => `/api/v1/room-types/code/${enc(code, 'roomTypeCode')}`,
    ROOM_TYPE_FILTER: '/api/v1/room-types/filter',
    ROOMS: '/api/v1/rooms',
    ROOM_BY_ID: (id: string) => `/api/v1/rooms/${enc(id, 'roomId')}`,
    ROOM_BY_NUMBER: (roomNumber: string) => `/api/v1/rooms/number/${enc(roomNumber, 'roomNumber')}`,
    ROOM_STATUS: (id: string) => `/api/v1/rooms/${enc(id, 'roomId')}/status`,
    FLOOR_PLAN: '/api/v1/rooms/floor-plan',
    ROOM_SUMMARY: '/api/v1/rooms/summary',
    AVAILABLE_ROOMS: '/api/v1/rooms/available',
    UPLOAD_ROOM_IMAGE: '/api/v1/property-media/room-images',
    UPLOAD_ROOM_IMAGES_BATCH: '/api/v1/property-media/room-images/batch',
  },

  // 4. Quản lý Đặt phòng (Booking)
  BOOKING: {
    BASE: '/api/v1/bookings',
    MY_BASE: '/api/v1/bookings/my',
    CHECK_IN_NOTICES: '/api/v1/bookings/my/check-in-notices',
    MY_BY_ID: (id: string) => `/api/v1/bookings/my/${enc(id, 'bookingId')}`,
    MY_CANCEL: (id: string) => `/api/v1/bookings/my/${enc(id, 'bookingId')}/cancel`,
    BY_ID: (id: string) => `/api/v1/bookings/${enc(id, 'bookingId')}`,
    BY_CODE: (code: string) => `/api/v1/bookings/code/${enc(code, 'bookingCode')}`,
    AVAILABILITY: '/api/v1/bookings/availability',
    SUGGESTED_ROOMS: (id: string) => `/api/v1/bookings/${enc(id, 'bookingId')}/suggested-rooms`,
    CHECK_IN: (id: string) => `/api/v1/bookings/${enc(id, 'bookingId')}/check-in`,
    CHECK_OUT: (id: string) => `/api/v1/bookings/${enc(id, 'bookingId')}/check-out`,
    CANCEL: (id: string) => `/api/v1/bookings/${enc(id, 'bookingId')}/cancel`,
    NO_SHOW: (id: string) => `/api/v1/bookings/${enc(id, 'bookingId')}/no-show`,
  },

  ASSISTANT: {
    CHAT: '/api/v1/assistant/chat',
    CONVERSATIONS: '/api/v1/assistant/conversations',
    CONVERSATION: (id: string) => `/api/v1/assistant/conversations/${enc(id, 'conversationId')}`,
    MESSAGES: (id: string) => `/api/v1/assistant/conversations/${enc(id, 'conversationId')}/messages`,
    BOOKING_DRAFTS: '/api/v1/assistant/booking-drafts',
    BOOKING_DRAFT: (id: string) => `/api/v1/assistant/booking-drafts/${encodeURIComponent(id)}`,
    CONFIRM_BOOKING_DRAFT: (id: string) => `/api/v1/assistant/booking-drafts/${encodeURIComponent(id)}/confirm`,
  },

  // 5. Thu ngân & Thanh toán VNPAY (Billing)
  BILLING: {
    CHARGES: '/api/v1/billing/charges',
    PAYMENTS: '/api/v1/billing/payments',
    BILLS: (bookingCode: string) => `/api/v1/billing/bills/${enc(bookingCode, 'bookingCode')}`,
    DEPOSITS: '/api/v1/billing/deposits',
    REFUNDS: '/api/v1/billing/refunds',
    VNPAY_CREATE_URL: '/api/v1/billing/vnpay/create-payment-url',
    VNPAY_RETURN: '/api/v1/billing/vnpay-return',
    SHIFT_REPORT: '/api/v1/billing/shift-report',
  },

  // 5b. Ví điện tử khách hàng (Guest Wallet)
  WALLET: {
    ME: '/api/v1/wallet/me',
    MY_TRANSACTIONS: '/api/v1/wallet/me/transactions',
    TOP_UP_VNPAY: '/api/v1/wallet/me/top-up/vnpay',
  },

  // 6. Buồng phòng (Housekeeping)
  HOUSEKEEPING: {
    TASKS: '/api/v1/housekeeping/tasks',
    TASK_BY_ID: (taskId: string) => `/api/v1/housekeeping/tasks/${enc(taskId, 'taskId')}`,
    TASK_START: (taskId: string) => `/api/v1/housekeeping/tasks/${enc(taskId, 'taskId')}/start`,
    TASK_COMPLETE: (taskId: string) => `/api/v1/housekeeping/tasks/${enc(taskId, 'taskId')}/complete`,
    TASK_ASSIGN: (taskId: string) => `/api/v1/housekeeping/tasks/${enc(taskId, 'taskId')}/assign`,
    TASK_CANCEL: (taskId: string) => `/api/v1/housekeeping/tasks/${enc(taskId, 'taskId')}/cancel`,
    TASK_POST_MINIBAR: (taskId: string) => `/api/v1/housekeeping/tasks/${enc(taskId, 'taskId')}/post-minibar`,
    MINIBAR_CATALOG: '/api/v1/housekeeping/minibar/catalog',
    MINIBAR_CHECKS: (bookingId: string) => `/api/v1/housekeeping/bookings/${enc(bookingId, 'bookingId')}/minibar-checks`,
    SUMMARY: '/api/v1/housekeeping/summary',
  },

  // 7. Hồ sơ Khách hàng (Guest CRM)
  GUEST: {
    BASE: '/api/v1/guests',
    ME: '/api/v1/guests/me',
    BY_ID: (id: string) => `/api/v1/guests/${enc(id, 'guestId')}`,
    LOOKUP: '/api/v1/guests/lookup',
    LOOKUP_PHONE: '/api/v1/guests/lookup/phone',
    BLACKLIST: (id: string) => `/api/v1/guests/${enc(id, 'guestId')}/blacklist`,
    BOOKINGS: (id: string) => `/api/v1/guests/${enc(id, 'guestId')}/bookings`,
  },

  // 8. Báo cáo & Thống kê (Reports)
  REPORT: {
    OCCUPANCY: '/api/v1/reports/occupancy',
    REVENUE: '/api/v1/reports/revenue',
    ROOM_TYPE_REVENUE: '/api/v1/reports/revenue-by-room-type',
  },
} as const;
