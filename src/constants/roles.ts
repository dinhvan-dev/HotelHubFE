import { toOptions, type SelectOption } from '../utils/optionsHelper';

export const Roles = {
  ADMIN: 'ADMIN',
  MANAGER: 'MANAGER',
  RECEPTIONIST: 'RECEPTIONIST',
  HOUSEKEEPER: 'HOUSEKEEPER',
  ACCOUNTANT: 'ACCOUNTANT',
  GUEST: 'GUEST',
} as const;

export type RoleType = (typeof Roles)[keyof typeof Roles];

/** Accept Spring Security authorities and domain role names at the API boundary. */
export function normalizeRoles(input: unknown): RoleType[] {
  const values = Array.isArray(input) ? input : [input];
  const normalized = new Set(values.flatMap(value => {
    if (typeof value !== 'string') return [];
    const role = value.trim().toUpperCase().replace(/^ROLE_/, '');
    return Object.values(Roles).includes(role as RoleType) ? [role as RoleType] : [];
  }));
  return Object.values(Roles).filter(role => normalized.has(role));
}

export const ROLE_LABELS: Record<RoleType, string> = {
  [Roles.ADMIN]: 'Quản trị viên hệ thống',
  [Roles.MANAGER]: 'Quản lý khách sạn',
  [Roles.RECEPTIONIST]: 'Nhân viên lễ tân',
  [Roles.HOUSEKEEPER]: 'Nhân viên buồng phòng',
  [Roles.ACCOUNTANT]: 'Nhân viên kế toán',
  [Roles.GUEST]: 'Khách hàng lưu trú',
};

export const ROLE_OPTIONS: SelectOption<RoleType>[] = toOptions(ROLE_LABELS);
