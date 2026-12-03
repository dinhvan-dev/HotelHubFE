import type { BookingDraftItem } from '../../stores/useBookingStore';
import type {
  AvailableRoomOption,
  BookingItemRequest,
  RoomAvailabilityResponse,
} from './types/booking.types';

export type SelectedRoom = BookingDraftItem & { selectionId: string };
export type GuestCount = { adults: number; children: number };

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

export function makeSelectedRoom(
  room: RoomAvailabilityResponse,
  guests: GuestCount,
  physicalRoom?: AvailableRoomOption
): SelectedRoom {
  return {
    selectionId: crypto.randomUUID(),
    roomTypeId: room.roomTypeId,
    roomId: physicalRoom?.roomId,
    roomNumber: physicalRoom?.roomNumber,
    roomFloor: physicalRoom?.floor,
    roomViewType: physicalRoom?.viewType ?? room.viewType,
    roomTypeName: room.roomTypeName,
    roomTypeCode: room.roomTypeCode,
    roomCategoryName: room.roomCategoryName,
    bedConfiguration: room.bedConfiguration,
    basePricePerNight: room.pricePerNight,
    maxAvailable: room.availableCount,
    imageUrl: physicalRoom?.coverImageUrl || room.coverImageUrl || room.imageUrl,
    ...guests,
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
    let syncedFloor = item.roomFloor;
    let syncedView = item.roomViewType;
    let syncedImage = room.coverImageUrl || room.imageUrl;

    if (item.roomId) {
      if (usedRoomIds.has(item.roomId)) return [];
      const physicalList = room.availableRooms;
      if (physicalList && physicalList.length > 0) {
        const matchedPhysical = physicalList.find((opt) => opt.roomId === item.roomId);
        if (!matchedPhysical || !matchedPhysical.available) {
          return [];
        }
        syncedRoomNumber = matchedPhysical.roomNumber;
        syncedFloor = matchedPhysical.floor;
        syncedView = matchedPhysical.viewType ?? room.viewType;
        syncedImage = matchedPhysical.coverImageUrl || syncedImage;
      }
      usedRoomIds.add(item.roomId);
    }

    remaining.set(item.roomTypeId, left - 1);
    priceChanged ||= item.basePricePerNight !== room.pricePerNight;

    return [
      {
        ...item,
        roomNumber: syncedRoomNumber,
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
