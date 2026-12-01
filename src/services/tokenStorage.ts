const ACCESS_TOKEN_KEY = 'hotelhub_access_token';
const REFRESH_TOKEN_KEY = 'hotelhub_refresh_token';
const USER_INFO_KEY = 'hotelhub_user_info';

// Backward compatibility keys
const LEGACY_ACCESS_KEY = 'access_token';
const LEGACY_REFRESH_KEY = 'refresh_token';
const LEGACY_USER_KEY = 'user_info';

export const tokenStorage = {
  getAccessToken(): string | null {
    return localStorage.getItem(ACCESS_TOKEN_KEY) || localStorage.getItem(LEGACY_ACCESS_KEY);
  },

  getRefreshToken(): string | null {
    return localStorage.getItem(REFRESH_TOKEN_KEY) || localStorage.getItem(LEGACY_REFRESH_KEY);
  },

  getUserInfo<T>(): T | null {
    const raw = localStorage.getItem(USER_INFO_KEY) || localStorage.getItem(LEGACY_USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  },

  setAccessToken(token: string): void {
    localStorage.setItem(ACCESS_TOKEN_KEY, token);
  },

  setTokens(accessToken: string, refreshToken?: string): void {
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    if (refreshToken) {
      localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    }
  },

  setUserInfo(userInfo: unknown): void {
    localStorage.setItem(USER_INFO_KEY, JSON.stringify(userInfo));
  },

  clear(): void {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_INFO_KEY);
    localStorage.removeItem(LEGACY_ACCESS_KEY);
    localStorage.removeItem(LEGACY_REFRESH_KEY);
    localStorage.removeItem(LEGACY_USER_KEY);
  },

  hasValidToken(): boolean {
    return Boolean(this.getAccessToken());
  },
};
