import axios from 'axios';
import type { ApiErrorResponse } from '../types/api.types';

/**
 * Trích xuất thông báo lỗi tiếng Việt dễ hiểu từ response của Backend Spring Boot
 */
export function getErrorMessage(error: unknown, defaultMessage: string = 'Đã có lỗi xảy ra. Vui lòng thử lại!'): string {
  if (!error) return defaultMessage;

  // Lỗi từ Axios response
  if (axios.isAxiosError(error)) {
    const responseData = error.response?.data as ApiErrorResponse | undefined;

    // 1. Nếu có message trực tiếp từ ApiResponse của Spring Boot
    if (responseData?.message) {
      return responseData.message;
    }

    // 2. Lỗi mạng (Network Error / Backend chưa bật)
    if (error.code === 'ERR_NETWORK' || !error.response) {
      return 'Không thể kết nối đến máy chủ backend (ERR_NETWORK). Vui lòng kiểm tra server Spring Boot!';
    }

    // 3. Các mã trạng thái HTTP tiêu chuẩn
    switch (error.response.status) {
      case 400:
        return 'Yêu cầu không hợp lệ. Vui lòng kiểm tra lại thông tin!';
      case 401:
        return 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại!';
      case 403:
        return 'Bạn không có quyền thực hiện thao tác này!';
      case 404:
        return 'Không tìm thấy dữ liệu yêu cầu trên hệ thống!';
      case 409:
        return 'Xung đột dữ liệu hoặc phòng đã có người đặt trước!';
      case 500:
        return 'Lỗi máy chủ nội bộ. Vui lòng liên hệ quản trị viên!';
      default:
        return `Lỗi HTTP ${error.response.status}: ${error.response.statusText || defaultMessage}`;
    }
  }

  // Lỗi JavaScript thông thường
  if (error instanceof Error) {
    return error.message;
  }

  return defaultMessage;
}

/**
 * Trích xuất danh sách lỗi validate theo từng trường (Field Errors)
 * Phục vụ gán lỗi trực tiếp vào các ô Input của React Hook Form
 */
export function getFieldValidationErrors(error: unknown): Record<string, string> {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ApiErrorResponse | undefined;
    if (data?.data && typeof data.data === 'object' && !Array.isArray(data.data)) {
      return data.data;
    }
  }
  return {};
}

/**
 * Kiểm tra xem lỗi có phải do mất kết nối mạng hay không
 */
export function isNetworkError(error: unknown): boolean {
  return axios.isAxiosError(error) && (!error.response || error.code === 'ERR_NETWORK');
}
