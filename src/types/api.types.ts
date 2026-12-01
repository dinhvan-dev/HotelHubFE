/**
 * Kiểu định dạng chuỗi ngày YYYY-MM-DD (Tương đương LocalDate của Java)
 * Ví dụ: "2026-10-28"
 */
export type ISODateString = `${number}-${number}-${number}`;

/**
 * Kiểu định dạng chuỗi thời gian đầy đủ chuẩn ISO-8601 (Tương đương Instant / LocalDateTime của Java)
 * Ví dụ: "2026-10-28T09:18:38.123Z"
 */
export type ISODateTimeString = string;

/**
 * Kiểu định dạng số tiền (Đại diện cho BigDecimal từ backend Java)
 * Đơn vị tiền tệ chính thức: VNĐ
 */
export type MoneyAmount = number;

/**
 * Cấu trúc ApiResponse chuẩn trả về từ Spring Boot backend của HotelHub PMS
 */
export interface ApiResponse<T = unknown> {
  success: boolean;
  code: number;
  message: string;
  data: T;
  timestamp: ISODateTimeString;
}

/**
 * Cấu trúc phân trang chuẩn PageResponse<T> tương thích với Spring Data Page
 */
export interface PageResponse<T = unknown> {
  items: T[];
  pageNo: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

/**
 * Tham số phân trang và sắp xếp gửi lên trong Query Params
 */
export interface PaginationParams {
  page?: number;
  size?: number;
  sort?: string; // Ví dụ: "createdAt,desc"
}

/**
 * Cấu trúc lỗi trả về từ GlobalExceptionHandler của backend
 */
export interface ApiErrorResponse {
  success: false;
  code: number;
  message: string;
  data?: Record<string, string> | null; // Danh sách lỗi validate từng trường input
  timestamp: ISODateTimeString;
}

/**
 * Base Entity chứa các trường kiểm toán (Auditing) dùng chung
 */
export interface BaseEntity {
  id: string;
  createdAt?: ISODateTimeString;
  updatedAt?: ISODateTimeString;
  createdBy?: string;
  updatedBy?: string;
}

/**
 * Type Guard kiểm tra một response có đúng định dạng ApiResponse hay không
 */
export function isApiResponse<T = unknown>(obj: unknown): obj is ApiResponse<T> {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'success' in obj &&
    'code' in obj &&
    'message' in obj
  );
}

/**
 * Type Guard kiểm tra lỗi trả về từ server
 */
export function isApiErrorResponse(error: unknown): error is ApiErrorResponse {
  return isApiResponse(error) && error.success === false;
}
