import { toOptions, type SelectOption } from '../../../utils/optionsHelper';

export const RoomStatus = {
  VACANT_CLEAN: 'VACANT_CLEAN',
  VACANT_DIRTY: 'VACANT_DIRTY',
  CLEANING: 'CLEANING',
  OCCUPIED: 'OCCUPIED',
  MAINTENANCE: 'MAINTENANCE',
  OUT_OF_SERVICE: 'OUT_OF_SERVICE',
} as const;

export type RoomStatusType = (typeof RoomStatus)[keyof typeof RoomStatus];

export const ROOM_STATUS_LABELS: Record<RoomStatusType, string> = {
  [RoomStatus.VACANT_CLEAN]: 'Trống sạch',
  [RoomStatus.VACANT_DIRTY]: 'Chờ dọn',
  [RoomStatus.CLEANING]: 'Đang dọn',
  [RoomStatus.OCCUPIED]: 'Có khách',
  [RoomStatus.MAINTENANCE]: 'Bảo trì',
  [RoomStatus.OUT_OF_SERVICE]: 'Ngừng phục vụ',
};

export const ROOM_STATUS_OPTIONS: SelectOption<RoomStatusType>[] = toOptions(ROOM_STATUS_LABELS);
