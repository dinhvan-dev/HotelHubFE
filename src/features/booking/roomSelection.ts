import type { BookingDraftItem } from '../../stores/useBookingStore';
import type { LodgingFilter } from '../property/constants/lodging';
import type {
  AvailableRoomOption,
  BookingItemRequest,
  RoomAvailabilityResponse,
} from './types/booking.types';

export type SelectedRoom = BookingDraftItem & { selectionId: string };
export type GuestCount = { adults: number; children: number };
export const BED_OPTIONS = [
  { value: 'DOUBLE', label: 'Có giường đôi' },
  { value: 'SINGLE', label: 'Có giường đơn' },
] as const;
export type BedFilter = '' | (typeof BED_OPTIONS)[number]['value'];
export const MAX_ADULTS_PER_UNIT = 10;
export const MAX_CHILDREN_PER_UNIT = 6;

export function parseBedFilter(value?: string | null): BedFilter {
  return BED_OPTIONS.find((option) => option.value === value)?.value ?? '';
}

export function matchesBedFilter(configuration: string | undefined, filter: BedFilter): boolean {
  if (!filter) return true;
  const beds = configuration?.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/đ/g, 'd') ?? '';
  return filter === 'SINGLE'
    ? /\b(?:giuong\s+don|single|twin)\b/.test(beds)
    : /\b(?:giuong\s+doi|double|queen|king)\b/.test(beds);
}

export function parseGuestCount(value: string | null, min: number, max: number, fallback: number) {
  const number = value !== null && /^\d+$/.test(value) ? Number(value) : NaN;
  return number >= min && number <= max ? number : fallback;
}

export function expandSelectedRooms(items: BookingDraftItem[]): SelectedRoom[] {
  return items.flatMap((item, groupIndex) =>
    Array.from({ length: item.quantity }, (_, index) => ({
      ...item,
      quantity: 1,
      selectionId: item.selectionId ?? `draft-${groupIndex}-${index}`,
    }))
  );
}

export function fitsGuests(room: RoomAvailabilityResponse, guests: GuestCount) {
  if (room.maxOccupancy == null || room.maxOccupancy <= 0) return true;
  const total =
    room.maxOccupancy + (room.extraAdultsAllowed ?? 0) + (room.extraChildrenAllowed ?? 0);
  return guests.adults >= 1 && guests.children >= 0 && guests.adults + guests.children <= total;
}

export function filterBookableRooms(
  rooms: RoomAvailabilityResponse[],
  guests: GuestCount | undefined,
  lodgingKind: LodgingFilter
) {
  return rooms.filter((room) =>
    room.availableCount > 0 &&
    (!lodgingKind || (room.lodgingKind ?? 'ROOM') === lodgingKind) &&
    (!guests || fitsGuests(room, guests))
  );
}

export interface RoomCodeOption {
  roomType: RoomAvailabilityResponse;
  room: AvailableRoomOption;
}

export interface RoomCategoryOptions {
  id: string;
  name: string;
  tierLevel?: number;
  views: Map<string, RoomCodeOption[]>;
}

export function groupBookableRoomCodes(rooms: RoomAvailabilityResponse[]) {
  const categories = new Map<string, RoomCategoryOptions>();
  const otherRooms: RoomAvailabilityResponse[] = [];

  for (const roomType of rooms) {
    const { roomCategoryId, roomCategoryName, tierLevel } = roomType;
    const options = roomType.availableRooms?.filter((room) => room.available);
    if ((roomType.lodgingKind ?? 'ROOM') !== 'ROOM' || !roomCategoryId || !roomCategoryName || !options?.length) {
      otherRooms.push(roomType);
      continue;
    }

    let category = categories.get(roomCategoryId);
    if (!category) {
      category = { id: roomCategoryId, name: roomCategoryName, tierLevel, views: new Map() };
      categories.set(roomCategoryId, category);
    }
    for (const room of options) {
      const view = room.viewType ?? roomType.viewType ?? 'UNSPECIFIED';
      const viewOptions = category.views.get(view);
      if (viewOptions) viewOptions.push({ roomType, room });
      else category.views.set(view, [{ roomType, room }]);
    }
  }

  return {
    categories: [...categories.values()].sort((a, b) =>
      (a.tierLevel ?? Infinity) - (b.tierLevel ?? Infinity) || a.name.localeCompare(b.name, 'vi'),
    ),
    otherRooms,
  };
}

export function makeSelectedRoom(
  room: RoomAvailabilityResponse,
  guests: GuestCount | undefined,
  physicalRoom?: AvailableRoomOption,
  selectionId: string = crypto.randomUUID(),
): SelectedRoom {
  return {
    selectionId,
    roomTypeId: room.roomTypeId,
    roomId: physicalRoom?.roomId,
    roomNumber: physicalRoom?.roomNumber,
    roomZoneName: physicalRoom?.zoneName,
    lodgingKind: room.lodgingKind,
    roomFloor: physicalRoom?.floor,
    roomViewType: physicalRoom?.viewType ?? room.viewType,
    roomTypeName: room.roomTypeName,
    roomTypeCode: room.roomTypeCode,
    roomCategoryName: room.roomCategoryName,
    bedConfiguration: room.bedConfiguration,
    basePricePerNight: room.pricePerNight,
    maxAvailable: room.availableCount,
    imageUrl: physicalRoom?.coverImageUrl || room.coverImageUrl || room.imageUrl,
    ...(guests ?? { adults: Math.min(2, Math.max(1, room.maxOccupancy ?? 2)), children: 0 }),
    quantity: 1,
  };
}

export function bookingRequestItems(rooms: SelectedRoom[]): BookingItemRequest[] {
  const result: BookingItemRequest[] = [];
  const unassignedGroups = new Map<string, BookingItemRequest>();

  for (const { roomTypeId, roomId, adults, children } of rooms) {
    if (roomId) {
      result.push({ roomTypeId, roomId, adults, children, quantity: 1 });
      continue;
    }
    const key = JSON.stringify([roomTypeId, adults, children]);
    const previous = unassignedGroups.get(key);
    unassignedGroups.set(key, {
      roomTypeId,
      adults,
      children,
      quantity: (previous?.quantity ?? 0) + 1,
    });
  }

  return [...result, ...unassignedGroups.values()];
}

export function reviewSelection(
  selection: SelectedRoom[],
  availability: RoomAvailabilityResponse[]
) {
  const remaining = new Map(availability.map((room) => [room.roomTypeId, room.availableCount]));
  const byId = new Map(availability.map((room) => [room.roomTypeId, room]));
  const usedRoomIds = new Set<string>();
  let priceChanged = false;

  const rooms = selection.flatMap((item) => {
    const room = byId.get(item.roomTypeId);
    const left = remaining.get(item.roomTypeId) ?? 0;
    if (!room || left <= 0 || !fitsGuests(room, item)) return [];

    let syncedRoomNumber = item.roomNumber;
    let syncedZoneName = item.roomZoneName;
    let syncedFloor = item.roomFloor;
    let syncedView = item.roomViewType;
    let syncedImage = room.coverImageUrl || room.imageUrl;

    if (item.roomId) {
      if (usedRoomIds.has(item.roomId)) return [];
      const matchedPhysical = room.availableRooms?.find((opt) => opt.roomId === item.roomId);
      if (!matchedPhysical?.available) return [];
      syncedRoomNumber = matchedPhysical.roomNumber;
      syncedZoneName = matchedPhysical.zoneName;
      syncedFloor = matchedPhysical.floor;
      syncedView = matchedPhysical.viewType ?? room.viewType;
      syncedImage = matchedPhysical.coverImageUrl || syncedImage;
      usedRoomIds.add(item.roomId);
    }

    remaining.set(item.roomTypeId, left - 1);
    priceChanged ||= item.basePricePerNight !== room.pricePerNight;

    return [
      {
        ...item,
        roomNumber: syncedRoomNumber,
        roomZoneName: syncedZoneName,
        lodgingKind: room.lodgingKind ?? item.lodgingKind,
        roomFloor: syncedFloor,
        roomViewType: syncedView,
        basePricePerNight: room.pricePerNight,
        maxAvailable: room.availableCount,
        imageUrl: syncedImage,
      },
    ];
  });

  return { rooms, priceChanged, removed: selection.length - rooms.length };
}
