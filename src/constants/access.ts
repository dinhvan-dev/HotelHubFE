import type { RoleType } from './roles';

const managers: RoleType[] = ['ADMIN', 'MANAGER'];
const reception: RoleType[] = [...managers, 'RECEPTIONIST'];
export const ACCESS = {
  overview: managers,
  admin: ['ADMIN'] as RoleType[],
  property: managers,
  staff: managers,
  createCleaningTask: reception,
  frontoffice: reception,
  bookings: reception,
  guests: reception,
  housekeeping: [...reception, 'HOUSEKEEPER'] as RoleType[],
  billing: [...reception, 'ACCOUNTANT'] as RoleType[],
  reports: [...managers, 'ACCOUNTANT'] as RoleType[],
  checkIn: reception,
  checkOut: reception,
  addCharge: reception,
  manageRooms: managers,
  cleanRooms: [...managers, 'HOUSEKEEPER'] as RoleType[],
  refund: managers,
  manageBlacklist: managers,
  manageRoles: ['ADMIN'] as RoleType[],
} satisfies Record<string, RoleType[]>;
export type Permission = keyof typeof ACCESS;
export function hasPermission(roles: readonly string[], permission: Permission): boolean {
  return ACCESS[permission].some(role => roles.includes(role));
}
// Priority applies only to the landing page; permissions are combined across roles.
export const ROLE_HOME: Record<RoleType, string> = {
  ADMIN: '/dashboard/admin', MANAGER: '/dashboard/management',
  RECEPTIONIST: '/dashboard/frontoffice', HOUSEKEEPER: '/dashboard/housekeeping',
  ACCOUNTANT: '/dashboard/billing', GUEST: '/',
};
export function getRoleHome(roles: readonly string[]): string {
  const role = (Object.keys(ROLE_HOME) as RoleType[]).find(role => roles.includes(role));
  return role ? ROLE_HOME[role] : '/';
}
export const WORKSPACE_NAV = [
  { name: 'Quản trị hệ thống', path: '/dashboard/admin', permission: 'admin', icon: 'guests' },
  { name: 'Điều hành khách sạn', path: '/dashboard/management', permission: 'overview', icon: 'overview' },
  { name: 'Phòng & hạng phòng', path: '/dashboard/property', permission: 'property', icon: 'frontoffice' },
  { name: 'Đội ngũ vận hành', path: '/dashboard/staff', permission: 'staff', icon: 'guests' },
  { name: 'Bàn lễ tân', path: '/dashboard/frontoffice', permission: 'frontoffice', icon: 'frontoffice' },
  { name: 'Đặt phòng', path: '/dashboard/bookings', permission: 'bookings', icon: 'bookings' },
  { name: 'Buồng phòng', path: '/dashboard/housekeeping', permission: 'housekeeping', icon: 'housekeeping' },
  { name: 'Thu ngân & bảng kê', path: '/dashboard/billing', permission: 'billing', icon: 'billing' },
  { name: 'Hồ sơ khách hàng', path: '/dashboard/guests', permission: 'guests', icon: 'guests' },
  { name: 'Báo cáo', path: '/dashboard/reports', permission: 'reports', icon: 'reports' },
] as const;
