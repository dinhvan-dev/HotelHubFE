import type { ISODateString } from '../types/api.types';

const HOTEL_TIMEZONE = 'Asia/Ho_Chi_Minh';

/**
 * Phân tích chuỗi ngày YYYY-MM-DD một cách an toàn mà không bị lỗi lệch múi giờ (Off-by-one day)
 * Khi khách ở múi giờ âm (Mỹ GMT-5), new Date("2026-10-28") sẽ bị lùi về 2026-10-27.
 * Hàm này đảm bảo ngày lịch luôn được giữ nguyên vẹn.
 */
function parseSafeDate(date: string | Date | null | undefined): Date | null {
  if (!date) return null;
  if (date instanceof Date) {
    return isNaN(date.getTime()) ? null : date;
  }

  // Nếu là định dạng chỉ có ngày YYYY-MM-DD
  if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
    const [year, month, day] = date.split('-').map(Number);
    // Tạo Date ở 12:00 trưa theo giờ địa phương để tránh bất kỳ hiện tượng lệch múi giờ nào
    return new Date(year, month - 1, day, 12, 0, 0);
  }

  const parsed = new Date(date);
  return isNaN(parsed.getTime()) ? null : parsed;
}

/**
 * Format chuỗi ngày sang định dạng tiếng Việt: dd/MM/yyyy
 * Cố định múi giờ Việt Nam (Asia/Ho_Chi_Minh)
 * Ví dụ: "2026-10-28" -> "28/10/2026"
 */
export function formatDate(date: string | Date | null | undefined): string {
  const d = parseSafeDate(date);
  if (!d) return '';

  return new Intl.DateTimeFormat('vi-VN', {
    timeZone: HOTEL_TIMEZONE,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(d);
}

/**
 * Format ngày giờ đầy đủ: dd/MM/yyyy HH:mm
 * Cố định múi giờ Việt Nam (Asia/Ho_Chi_Minh)
 * Ví dụ: "2026-10-28T09:30:00Z" -> "28/10/2026 16:30" (GMT+7)
 */
export function formatDateTime(date: string | Date | null | undefined): string {
  const d = parseSafeDate(date);
  if (!d) return '';

  return new Intl.DateTimeFormat('vi-VN', {
    timeZone: HOTEL_TIMEZONE,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(d);
}

/**
 * Format giờ phút: HH:mm
 * Cố định múi giờ Việt Nam (Asia/Ho_Chi_Minh)
 */
export function formatTime(date: string | Date | null | undefined): string {
  const d = parseSafeDate(date);
  if (!d) return '';

  return new Intl.DateTimeFormat('vi-VN', {
    timeZone: HOTEL_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(d);
}

/**
 * Chuyển đổi Date sang định dạng API Spring Boot: YYYY-MM-DD
 * Luôn tính theo ngày của múi giờ của resort
 */
export function formatDateForApi(date: Date = new Date()): ISODateString {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: HOTEL_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(date) as ISODateString;
}

/**
 * Lấy ngày hôm nay theo múi giờ của resort (YYYY-MM-DD)
 */
export function getTodayString(): ISODateString {
  return formatDateForApi(new Date());
}

/**
 * Lấy ngày mai theo múi giờ của resort (YYYY-MM-DD)
 */
export function getTomorrowString(): ISODateString {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return formatDateForApi(tomorrow);
}

/**
 * Tính số đêm lưu trú giữa ngày Check-in và ngày Check-out
 * Đảm bảo tính toán chính xác ngày lịch thuần túy, tối thiểu 1 đêm
 */
export function calculateNights(
  checkIn: string | Date | null | undefined,
  checkOut: string | Date | null | undefined
): number {
  if (!checkIn || !checkOut) return 1;
  const d1 = parseSafeDate(checkIn);
  const d2 = parseSafeDate(checkOut);
  if (!d1 || !d2) return 1;

  const utc1 = Date.UTC(d1.getFullYear(), d1.getMonth(), d1.getDate());
  const utc2 = Date.UTC(d2.getFullYear(), d2.getMonth(), d2.getDate());

  const diffDays = Math.floor((utc2 - utc1) / (1000 * 60 * 60 * 24));
  return Math.max(1, diffDays);
}

/**
 * Kiểm tra xem khoảng ngày đến và đi có hợp lệ không (checkOut phải sau checkIn ít nhất 1 đêm)
 */
export function isValidDateRange(checkIn: string, checkOut: string): boolean {
  if (!checkIn || !checkOut) return false;
  const d1 = parseSafeDate(checkIn);
  const d2 = parseSafeDate(checkOut);
  if (!d1 || !d2) return false;
  return d2.getTime() > d1.getTime();
}

/**
 * Format thời gian tương đối thân thiện (VD: "Vừa xong", "5 phút trước", "Hôm qua")
 */
export function formatRelativeTime(date: string | Date | null | undefined): string {
  const d = parseSafeDate(date);
  if (!d) return '';

  const diffSec = Math.floor((Date.now() - d.getTime()) / 1000);
  if (diffSec < 60) return 'Vừa xong';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} phút trước`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} giờ trước`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 7) return `${diffDay} ngày trước`;
  return formatDate(d);
}
