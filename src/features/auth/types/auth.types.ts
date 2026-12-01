import type { RoleType } from '../../../constants/roles';

export interface LoginRequest {
  username?: string;
  email?: string;
  password?: string;
}

export interface RegisterRequest {
  username: string;
  fullName: string;
  email: string;
  password: string;
  phoneNumber?: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn?: number;
  userId: string;
  username: string;
  fullName: string;
  email: string;
  phoneNumber?: string;
  role?: RoleType;
  roles?: string[];
}

export interface UserResponse {
  id: string;
  username: string;
  email: string;
  fullName: string;
  phoneNumber?: string;
  status: 'ACTIVE' | 'INACTIVE' | 'LOCKED';
  roles: RoleType[];
}
