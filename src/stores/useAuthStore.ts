import { create } from 'zustand';
import type { RoleType } from '../constants/roles';
import { normalizeRoles } from '../constants/roles';
import { tokenStorage, AUTH_UNAUTHORIZED_EVENT } from '../services';

export interface UserInfo {
  id: string;
  username: string;
  fullName: string;
  email: string;
  phone?: string;
  phoneNumber?: string;
  role: RoleType; // Role chính (backward-compatibility)
  roles: RoleType[]; // Danh sách toàn bộ role từ Backend Spring Boot
}

export interface AuthState {
  user: UserInfo | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isSessionExpired: boolean;

  // Actions
  setAuth: (user: Omit<UserInfo, 'roles'> & { roles?: RoleType[] }, accessToken: string, refreshToken?: string) => void;
  updateUser: (partial: Partial<UserInfo>) => void;
  logout: () => void;
  setSessionExpired: (expired: boolean) => void;
}

const EMPTY_ROLES: RoleType[] = [];

const getInitialUser = (): UserInfo | null => {
  const user = tokenStorage.getUserInfo<UserInfo>();
  if (!user) return null;
  const roles = normalizeRoles([...(Array.isArray(user.roles) ? user.roles : []), user.role]);
  if (!roles.length) return null;
  return {
    ...user,
    role: roles[0],
    roles: roles as RoleType[],
  };
};

export const useAuthStore = create<AuthState>((set, get) => ({
  user: getInitialUser(),
  accessToken: tokenStorage.getAccessToken(),
  refreshToken: tokenStorage.getRefreshToken(),
  isAuthenticated: tokenStorage.hasValidToken(),
  isSessionExpired: false,

  setAuth: (userData, accessToken, refreshToken) => {
    const roles = normalizeRoles([...(userData.roles || []), userData.role]);
    if (!roles.length) throw new Error('Không nhận diện được vai trò tài khoản.');
    const fullUser: UserInfo = {
      ...userData,
      role: roles[0],
      roles,
    };

    tokenStorage.setUserInfo(fullUser);
    tokenStorage.setTokens(accessToken, refreshToken);

    set({
      user: fullUser,
      accessToken,
      refreshToken: refreshToken || null,
      isAuthenticated: true,
      isSessionExpired: false,
    });
  },

  updateUser: (partial) => {
    const current = get().user;
    if (!current) return;
    const updated = { ...current, ...partial };
    tokenStorage.setUserInfo(updated);
    set({ user: updated });
  },

  logout: () => {
    tokenStorage.clear();
    set({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isSessionExpired: false,
    });
  },

  setSessionExpired: (isSessionExpired) => {
    set({ isSessionExpired });
  },
}));

// =========================================================================
// PURE SELECTORS (Tương thích 100% React Compiler & Tránh Re-render thừa)
// =========================================================================
export const selectIsAuthenticated = (state: AuthState): boolean => state.isAuthenticated;
export const selectCurrentUser = (state: AuthState): UserInfo | null => state.user;
export const selectIsSessionExpired = (state: AuthState): boolean => state.isSessionExpired;

export const selectUserRoles = (state: AuthState): RoleType[] => {
  return state.user?.roles || EMPTY_ROLES;
};

export const selectHasRole = (requiredRoles: RoleType | RoleType[]) => (state: AuthState): boolean => {
  const userRoles = selectUserRoles(state);
  const targetRoles = Array.isArray(requiredRoles) ? requiredRoles : [requiredRoles];
  return targetRoles.some((role) => userRoles.includes(role));
};

export const selectIsAdmin = (state: AuthState): boolean => {
  return selectUserRoles(state).includes('ADMIN');
};

export const selectIsManager = (state: AuthState): boolean => {
  const roles = selectUserRoles(state);
  return roles.includes('ADMIN') || roles.includes('MANAGER');
};

export const selectIsReceptionist = (state: AuthState): boolean => {
  const roles = selectUserRoles(state);
  return roles.includes('ADMIN') || roles.includes('MANAGER') || roles.includes('RECEPTIONIST');
};

// =========================================================================
// EVENT LISTENERS: ĐỒNG BỘ ĐĂNG XUẤT ĐA TAB & INTERCEPTOR TIMEOUT
// =========================================================================
if (typeof window !== 'undefined') {
  // 1. Nhận sự kiện từ axiosClient khi Refresh Token thất bại
  window.addEventListener(AUTH_UNAUTHORIZED_EVENT, () => {
    if (useAuthStore.getState().isAuthenticated) {
      useAuthStore.getState().setSessionExpired(true);
      useAuthStore.getState().logout();
    }
  });

  // 2. Nhận sự kiện Storage Event khi người dùng đăng xuất ở một tab khác
  window.addEventListener('storage', (event) => {
    // Chỉ kích hoạt khi token của HotelHub bị xóa hoặc thay đổi từ tab khác
    if (event.key === 'hotelhub_access_token' || event.key === 'access_token') {
      const isCurrentlyAuth = useAuthStore.getState().isAuthenticated;
      if (!event.newValue && isCurrentlyAuth) {
        // Tab khác vừa đăng xuất -> Cập nhật trạng thái an toàn
        useAuthStore.getState().setSessionExpired(true);
        useAuthStore.getState().logout();
      }
    }
  });
}
