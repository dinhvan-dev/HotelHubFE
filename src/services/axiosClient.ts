import axios, { type AxiosRequestConfig, type InternalAxiosRequestConfig } from 'axios';
import { isCredentialRequest } from './authRequestPolicy';
import { tokenStorage } from './tokenStorage';
import type { ApiResponse } from '../types/api.types';

// Sử dụng relative path '/hotelhub' để tận dụng 100% Vite Dev Proxy (loại bỏ hoàn toàn lỗi CORS).
// Khi deploy Production, có thể truyền VITE_API_BASE_URL (ví dụ: 'https://api.hotelhub.vn/hotelhub')
const baseURL = import.meta.env.VITE_API_BASE_URL || '/hotelhub';

export const AUTH_UNAUTHORIZED_EVENT = 'hotelhub:auth:unauthorized';

export const axiosClient = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

/**
 * Xử lý đăng xuất cưỡng chế an toàn, chống lặp vô tận và lưu lại trang đang thao tác
 */
const handleForceLogout = () => {
  tokenStorage.clear();

  // Bắn Custom Event để các React Store / Component phản ứng mềm mại (Soft reset)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(AUTH_UNAUTHORIZED_EVENT));

    const currentPath = window.location.pathname;
    // Tránh redirect lặp vô hạn nếu đang ở chính trang /login
    if (!currentPath.startsWith('/login')) {
      const redirectParam = encodeURIComponent(currentPath + window.location.search);
      window.location.href = `/login?redirect=${redirectParam}`;
    }
  }
};

// =========================================================================
// 1. REQUEST INTERCEPTOR: TỰ ĐỘNG GẮN BEARER TOKEN
// =========================================================================
axiosClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = tokenStorage.getAccessToken();
    if (isCredentialRequest(config.url)) {
      config.headers.delete('Authorization');
    } else if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    if (typeof FormData !== 'undefined' && config.data instanceof FormData && config.headers) {
      config.headers.delete('Content-Type');
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// =========================================================================
// 2. RESPONSE INTERCEPTOR: CHỐNG INFINITE 401 LOOP & THUNDERING HERD
// =========================================================================
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value: string) => void;
  reject: (reason: unknown) => void;
}> = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((promise) => {
    if (error) {
      promise.reject(error);
    } else if (token) {
      promise.resolve(token);
    }
  });
  failedQueue = [];
};

axiosClient.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (!originalRequest) {
      return Promise.reject(error);
    }

    // A rejected login is not an expired session and must never trigger token refresh.
    if (isCredentialRequest(originalRequest.url)) return Promise.reject(error);

    // Chỉ can thiệp khi gặp mã 401 và request chưa được thử lại
    if (error.response?.status === 401 && !originalRequest._retry) {
      // Đánh dấu ngay lập tức để request này không bao giờ tái kích hoạt refresh token
      originalRequest._retry = true;

      // Nếu đang có 1 request khác đi refresh token, đẩy request này vào hàng đợi
      if (isRefreshing) {
        return new Promise<string>((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${token}`;
            }
            return axiosClient(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      isRefreshing = true;

      const refreshToken = tokenStorage.getRefreshToken();
      if (!refreshToken) {
        isRefreshing = false;
        handleForceLogout();
        return Promise.reject(error);
      }

      try {
        // Dùng axios thuần để gọi refresh-token, tránh rơi vào interceptor của axiosClient
        const refreshResponse = await axios.post(`${baseURL}/api/auth/refresh-token`, {
          refreshToken,
        });

        const newToken = refreshResponse.data?.data?.accessToken;
        const newRefreshToken = refreshResponse.data?.data?.refreshToken;

        if (newToken) {
          tokenStorage.setTokens(newToken, newRefreshToken || refreshToken);

          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
          }

          processQueue(null, newToken);
          return axiosClient(originalRequest);
        } else {
          throw new Error('Không thể cấp mới Access Token');
        }
      } catch (refreshErr) {
        processQueue(refreshErr, null);
        handleForceLogout();
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

// =========================================================================
// 3. IDEMPOTENCY HELPER (FINTECH SAFETY CHO BILLING / BOOKING)
// =========================================================================
export const createIdempotentConfig = (key?: string, config?: AxiosRequestConfig): AxiosRequestConfig => {
  const requestedKey = config?.headers?.['Idempotency-Key'];
  const idempotencyKey =
    key || (typeof requestedKey === 'string' ? requestedKey : undefined)
    || (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `hotelhub_${Date.now()}`);

  return {
    ...config,
    headers: {
      ...config?.headers,
      'Idempotency-Key': idempotencyKey,
    },
  };
};

// =========================================================================
// 4. HTTP HELPER: WRAPPER HỖ TRỢ TYPE AN TOÀN VÀ ABORT CONTROLLER (SIGNAL)
// =========================================================================
export const http = {
  get: <T>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> => {
    return axiosClient.get(url, config) as unknown as Promise<ApiResponse<T>>;
  },

  post: <T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<ApiResponse<T>> => {
    return axiosClient.post(url, data, config) as unknown as Promise<ApiResponse<T>>;
  },

  put: <T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<ApiResponse<T>> => {
    return axiosClient.put(url, data, config) as unknown as Promise<ApiResponse<T>>;
  },

  patch: <T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<ApiResponse<T>> => {
    return axiosClient.patch(url, data, config) as unknown as Promise<ApiResponse<T>>;
  },

  delete: <T>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> => {
    return axiosClient.delete(url, config) as unknown as Promise<ApiResponse<T>>;
  },
};
