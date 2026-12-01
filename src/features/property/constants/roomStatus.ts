import { toOptions, type SelectOption } from '../../../utils/optionsHelper';

export const RoomStatus = {
  VACANT_CLEAN: 'VACANT_CLEAN',
  VACANT_DIRTY: 'VACANT_DIRTY',
  OCCUPIED: 'OCCUPIED',
  MAINTENANCE: 'MAINTENANCE',
  OUT_OF_SERVICE: 'OUT_OF_SERVICE',
} as const;

export type RoomStatusType = (typeof RoomStatus)[keyof typeof RoomStatus];

export const ROOM_STATUS_LABELS: Record<RoomStatusType, string> = {
  [RoomStatus.VACANT_CLEAN]: 'Phòng sạch (Sẵn sàng)',
  [RoomStatus.VACANT_DIRTY]: 'Phòng bẩn (Cần dọn)',
  [RoomStatus.OCCUPIED]: 'Đang có khách',
  [RoomStatus.MAINTENANCE]: 'Đang bảo trì',
  [RoomStatus.OUT_OF_SERVICE]: 'Tạm ngừng phục vụ',
};

export const ROOM_STATUS_OPTIONS: SelectOption<RoomStatusType>[] = toOptions(ROOM_STATUS_LABELS);
