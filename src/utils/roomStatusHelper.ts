import { RoomStatus, type RoomStatusType, ROOM_STATUS_LABELS } from '../features/property/constants/roomStatus';

export interface RoomStatusConfig {
  label: string;
  badgeClass: string;
  bgClass: string;
  borderClass: string;
  textClass: string;
}

export const ROOM_STATUS_CONFIG: Record<RoomStatusType, RoomStatusConfig> = {
  [RoomStatus.VACANT_CLEAN]: {
    label: ROOM_STATUS_LABELS[RoomStatus.VACANT_CLEAN],
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    bgClass: 'bg-emerald-50',
    borderClass: 'border-emerald-500',
    textClass: 'text-emerald-700',
  },
  [RoomStatus.VACANT_DIRTY]: {
    label: ROOM_STATUS_LABELS[RoomStatus.VACANT_DIRTY],
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-300',
    bgClass: 'bg-amber-50',
    borderClass: 'border-amber-500',
    textClass: 'text-amber-700',
  },
  [RoomStatus.CLEANING]: {
    label: ROOM_STATUS_LABELS[RoomStatus.CLEANING],
    badgeClass: 'bg-blue-100 text-blue-800 border-blue-300',
    bgClass: 'bg-blue-50',
    borderClass: 'border-blue-400',
    textClass: 'text-blue-700',
  },
  [RoomStatus.OCCUPIED]: {
    label: ROOM_STATUS_LABELS[RoomStatus.OCCUPIED],
    badgeClass: 'bg-rose-100 text-rose-800 border-rose-300',
    bgClass: 'bg-rose-50',
    borderClass: 'border-rose-500',
    textClass: 'text-rose-700',
  },
  [RoomStatus.MAINTENANCE]: {
    label: ROOM_STATUS_LABELS[RoomStatus.MAINTENANCE],
    badgeClass: 'bg-orange-100 text-orange-800 border-orange-300',
    bgClass: 'bg-orange-50',
    borderClass: 'border-orange-400',
    textClass: 'text-orange-800',
  },
  [RoomStatus.OUT_OF_SERVICE]: {
    label: ROOM_STATUS_LABELS[RoomStatus.OUT_OF_SERVICE],
    badgeClass: 'bg-slate-200 text-slate-800 border-slate-300',
    bgClass: 'bg-slate-100',
    borderClass: 'border-slate-400',
    textClass: 'text-slate-600',
  },
};

export function getRoomStatusConfig(status: RoomStatusType): RoomStatusConfig {
  return (
    ROOM_STATUS_CONFIG[status] || {
      label: status,
      badgeClass: 'bg-gray-100 text-gray-800 border-gray-300',
      bgClass: 'bg-gray-50',
      borderClass: 'border-gray-300',
      textClass: 'text-gray-700',
    }
  );
}
