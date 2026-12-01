import { http, API_ENDPOINTS } from '../../../services';
import type { ApiResponse } from '../../../types/api.types';
import type { LoginRequest, RegisterRequest, AuthResponse } from '../types/auth.types';

export const authApi = {
  login: (data: LoginRequest): Promise<ApiResponse<AuthResponse>> => {
    return http.post<AuthResponse>(API_ENDPOINTS.AUTH.LOGIN, data);
  },

  register: (data: RegisterRequest): Promise<ApiResponse<AuthResponse>> => {
    return http.post<AuthResponse>(API_ENDPOINTS.AUTH.REGISTER, data);
  },

  refreshToken: (refreshToken: string): Promise<ApiResponse<AuthResponse>> => {
    return http.post<AuthResponse>(API_ENDPOINTS.AUTH.REFRESH_TOKEN, { refreshToken });
  },
};
