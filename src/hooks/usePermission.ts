import { hasPermission, type Permission } from '../constants/access';
import { useAuthStore, selectUserRoles, selectCurrentUser } from '../stores';
import type { RoleType } from '../constants/roles';

export function usePermission() {
  const user = useAuthStore(selectCurrentUser);
  const roles = useAuthStore(selectUserRoles);

  const hasRole = (...allowedRoles: RoleType[]): boolean => {
    if (!user) return false;
    return allowedRoles.some((r) => roles.includes(r));
  };

  // 1. Phân quyền cấp bậc người dùng (Role Hierarchy)
  const isAdmin = roles.includes('ADMIN');
  const isManager = roles.includes('MANAGER') || isAdmin;
  const isReceptionist = roles.includes('RECEPTIONIST') || isManager;
  const isHousekeeper = roles.includes('HOUSEKEEPER');
  const isAccountant = roles.includes('ACCOUNTANT') || isManager;
  const isGuest = roles.includes('GUEST');

  // 2. Quyền hạn theo hành vi giao diện (Action-Based UX Guards)
  // Các cờ boolean này là derived state thuần túy, không tạo thêm hàm mới làm re-render component
  const canCheckIn = !!user && hasPermission(roles, 'checkIn');
  const canCheckOut = !!user && hasPermission(roles, 'checkOut');
  const canManageBilling = !!user && hasPermission(roles, 'billing');
  const canViewReports = !!user && hasPermission(roles, 'reports');
  const canManageRooms = !!user && hasPermission(roles, 'manageRooms');
  const canCleanRooms = !!user && hasPermission(roles, 'cleanRooms');

  return {
    user,
    roles,
    can: (permission: Permission) => !!user && hasPermission(roles, permission),
    hasRole,
    // Role flags
    isAdmin,
    isManager,
    isReceptionist,
    isHousekeeper,
    isAccountant,
    isGuest,
    // Action flags
    canCheckIn,
    canCheckOut,
    canManageBilling,
    canViewReports,
    canManageRooms,
    canCleanRooms,
  };
}
