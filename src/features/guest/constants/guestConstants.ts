import { toOptions, type SelectOption } from '../../../utils/optionsHelper';

export const IdType = {
  CITIZEN_ID: 'CITIZEN_ID',
  PASSPORT: 'PASSPORT',
  DRIVER_LICENSE: 'DRIVER_LICENSE',
} as const;

export type IdTypeValue = (typeof IdType)[keyof typeof IdType];

export const ID_TYPE_LABELS: Record<IdTypeValue, string> = {
  [IdType.CITIZEN_ID]: 'Căn cước công dân (CCCD)',
  [IdType.PASSPORT]: 'Hộ chiếu (Passport)',
  [IdType.DRIVER_LICENSE]: 'Giấy phép lái xe',
};

export const ID_TYPE_OPTIONS: SelectOption<IdTypeValue>[] = toOptions(ID_TYPE_LABELS);

export const Gender = {
  MALE: 'MALE',
  FEMALE: 'FEMALE',
  OTHER: 'OTHER',
} as const;

export type GenderType = (typeof Gender)[keyof typeof Gender];

export const GENDER_LABELS: Record<GenderType, string> = {
  [Gender.MALE]: 'Nam',
  [Gender.FEMALE]: 'Nữ',
  [Gender.OTHER]: 'Khác',
};

export const GENDER_OPTIONS: SelectOption<GenderType>[] = toOptions(GENDER_LABELS);

export const GuestStatus = {
  ACTIVE: 'ACTIVE',
  BLACKLISTED: 'BLACKLISTED',
  INACTIVE: 'INACTIVE',
} as const;

export type GuestStatusType = (typeof GuestStatus)[keyof typeof GuestStatus];

export const GUEST_STATUS_LABELS: Record<GuestStatusType, string> = {
  [GuestStatus.ACTIVE]: 'Bình thường (Hợp lệ)',
  [GuestStatus.BLACKLISTED]: 'Danh sách đen (Blacklisted)',
  [GuestStatus.INACTIVE]: 'Tạm khóa hồ sơ',
};

export const GUEST_STATUS_OPTIONS: SelectOption<GuestStatusType>[] = toOptions(GUEST_STATUS_LABELS);
