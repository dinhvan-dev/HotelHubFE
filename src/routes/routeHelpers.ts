import { getRoleHome, hasPermission, WORKSPACE_NAV } from '../constants/access';
import { normalizeRoles } from '../constants/roles';
import type { RoleType } from '../constants/roles';

/**
 * Bộ lọc bảo mật chống tấn công Open Redirect Vulnerability.
 * Tuyệt đối không cho phép chuyển hướng sang domain bên ngoài hoặc protocol nguy hiểm (javascript:, data:).
 */
export function getSafeRedirectUrl(targetUrl: string | null | undefined, fallback: string = '/dashboard'): string {
  if (!targetUrl) return fallback;

  const trimmed = targetUrl.trim();

  // Bắt buộc phải bắt đầu bằng 1 dấu '/' và KHÔNG ĐƯỢC bắt đầu bằng '//' (Protocol-relative URL)
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) {
    return fallback;
  }

  // Chặn tuyệt đối các chuỗi chứa giao thức bên ngoài
  if (trimmed.includes('://') || trimmed.toLowerCase().startsWith('javascript:')) {
    return fallback;
  }

  return trimmed;
}

/**
 * Định tuyến mặc định thông minh theo vai trò nghiệp vụ (Smart Role Default Route).
 * Giúp nhân viên vào thẳng trang làm việc chính của họ sau khi đăng nhập.
 */
export function getDefaultRouteForRole(userRoles?: RoleType[] | RoleType | string[] | string): string {
  return getRoleHome(normalizeRoles(userRoles));
}

export function getLoginDestination(roles: RoleType[], requested?: string | null): string {
  const home = getRoleHome(roles);
  const target = getSafeRedirectUrl(requested, home);
  const path = target.split(/[?#]/)[0];
  if (path === '/dashboard' || path === '/login' || path === '/register') return home;
  const item = WORKSPACE_NAV.find(item => item.path === path);
  if (item) return hasPermission(roles, item.permission) ? target : home;
  if (path.startsWith('/dashboard')) return home;
  // Staff enter their operational workspace; guests can resume a public booking journey.
  if (home.startsWith('/dashboard')) return home;
  return ['/', '/rooms', '/booking', '/account', '/payment/callback'].includes(path) ? target : home;
}
