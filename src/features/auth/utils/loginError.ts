export function getLoginErrorMessage(error: unknown): string {
  const failure = error as { code?: string; response?: { status?: number; data?: { message?: string } | string }; message?: string } | null;
  const status = failure?.response?.status;
  const data = failure?.response?.data;
  const serverMessage = typeof data === 'object' ? data?.message : undefined;
  if (status === 401) return serverMessage || 'Tên đăng nhập hoặc mật khẩu không chính xác.';
  if (status === 403) return serverMessage || 'Kết nối đăng nhập bị máy chủ từ chối. Vui lòng tải lại trang và kiểm tra địa chỉ truy cập.';
  if (status && status >= 500) return 'Máy chủ đăng nhập đang gặp lỗi. Vui lòng thử lại sau.';
  if (serverMessage) return serverMessage;
  if (failure?.code === 'ECONNABORTED' || failure?.code === 'ETIMEDOUT') return 'Máy chủ phản hồi quá chậm. Vui lòng thử lại.';
  if (failure?.code === 'ERR_NETWORK' || failure?.code === 'ERR_CONNECTION_REFUSED') return 'Không kết nối được máy chủ đăng nhập. Kiểm tra backend và tải lại trang.';
  if (error instanceof Error && !failure?.response) return error.message;
  return 'Không thể đăng nhập. Vui lòng thử lại.';
}
