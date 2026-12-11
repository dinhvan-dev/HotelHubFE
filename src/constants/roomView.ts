export type RoomViewType =
  | 'OCEAN'
  | 'CITY'
  | 'GARDEN'
  | 'POOL'
  | 'MOUNTAIN'
  | 'COURTYARD';

export const ROOM_VIEW_LABELS: Record<RoomViewType, string> = {
  OCEAN: 'Hướng biển',
  CITY: 'Hướng phố',
  GARDEN: 'Hướng vườn',
  POOL: 'Hướng hồ bơi',
  MOUNTAIN: 'Hướng núi',
  COURTYARD: 'Hướng sân trong',
};

export const ROOM_VIEW_BADGE_STYLES: Record<RoomViewType, string> = {
  OCEAN: 'bg-sky-50 text-sky-700 border-sky-200',
  CITY: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  GARDEN: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  POOL: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  MOUNTAIN: 'bg-amber-50 text-amber-800 border-amber-200',
  COURTYARD: 'bg-slate-100 text-slate-700 border-slate-200',
};

export const ROOM_VIEW_OPTIONS: Array<{ value: RoomViewType; label: string }> = (
  Object.entries(ROOM_VIEW_LABELS) as Array<[RoomViewType, string]>
).map(([value, label]) => ({ value, label }));

export const BED_CONFIGURATION_PRESETS: string[] = [
  '1 Giường Đơn (Single)',
  '2 Giường Đơn (Twin)',
  '1 Giường Queen',
  '1 Giường King',
  '1 Giường King hoặc 2 Giường Twin',
  '2 Giường Đôi (Gia đình)',
  '1 Giường Super King + Phòng khách riêng',
];

export function formatRoomViewLabel(view?: RoomViewType | string | null): string | undefined {
  if (!view) return undefined;
  return ROOM_VIEW_LABELS[view as RoomViewType] || undefined;
}

export function compareRoomNumbersNatural(a: string, b: string): number {
  return a.localeCompare(b, 'vi', { numeric: true, sensitivity: 'base' });
}

export function formatRoomFloor(floor: number | null | undefined): string {
  return floor == null ? 'Không theo tầng' : `Tầng ${floor}`;
}

export function compareRoomFloors(a: number | null, b: number | null): number {
  if (a === b) return 0;
  if (a == null) return 1;
  if (b == null) return -1;
  return a - b;
}

export function inferFloorPreference(
  roomFloor: number | null,
  allFloors: (number | null)[]
): 'ANY' | 'HIGH' | 'LOW' {
  if (roomFloor == null) return 'ANY';
  const uniqueFloors = Array.from(new Set(allFloors.filter((floor) => floor != null))).sort((a, b) => a - b);
  if (uniqueFloors.length <= 1) {
    return roomFloor >= 3 ? 'HIGH' : 'ANY';
  }
  const midIndex = Math.floor(uniqueFloors.length / 2);
  if (roomFloor >= uniqueFloors[midIndex]) return 'HIGH';
  return 'LOW';
}
