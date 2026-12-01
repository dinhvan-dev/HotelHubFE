import type { BookingDraftItem } from '../../stores/useBookingStore';
import type { BookingItemRequest, RoomAvailabilityResponse } from './types/booking.types';

export type SelectedRoom = BookingDraftItem & { selectionId: string };
export type GuestCount = { adults: number; children: number };

export function expandSelectedRooms(items: BookingDraftItem[]): SelectedRoom[] {
  return items.flatMap((item, groupIndex) => Array.from({ length: item.quantity }, (_, index) => ({
    ...item,
    quantity: 1,
    selectionId: item.selectionId ?? `draft-${groupIndex}-${index}`,
  })));
}

export function fitsGuests(room: RoomAvailabilityResponse, guests: GuestCount) {
  if (room.maxOccupancy == null || room.maxOccupancy <= 0) return true;
  const total = room.maxOccupancy + (room.extraAdultsAllowed ?? 0) + (room.extraChildrenAllowed ?? 0);
  return guests.adults >= 1 && guests.children >= 0 && guests.adults + guests.children <= total;
}

export function makeSelectedRoom(room: RoomAvailabilityResponse, guests: GuestCount): SelectedRoom {
  return {
    selectionId: crypto.randomUUID(),
    roomTypeId: room.roomTypeId,
    roomTypeName: room.roomTypeName,
    roomTypeCode: room.roomTypeCode,
    roomCategoryName: room.roomCategoryName,
    bedConfiguration: room.bedConfiguration,
    basePricePerNight: room.pricePerNight,
    maxAvailable: room.availableCount,
    imageUrl: room.coverImageUrl || room.imageUrl,
    ...guests,
    quantity: 1,
  };
}

export function bookingRequestItems(rooms: SelectedRoom[]): BookingItemRequest[] {
  const groups = new Map<string, BookingItemRequest>();
  for (const { roomTypeId, adults, children } of rooms) {
    const key = JSON.stringify([roomTypeId, adults, children]);
    const previous = groups.get(key);
    groups.set(key, { roomTypeId, adults, children, quantity: (previous?.quantity ?? 0) + 1 });
  }
  return [...groups.values()];
}

export function reviewSelection(selection: SelectedRoom[], availability: RoomAvailabilityResponse[]) {
  const remaining = new Map(availability.map((room) => [room.roomTypeId, room.availableCount]));
  const byId = new Map(availability.map((room) => [room.roomTypeId, room]));
  let priceChanged = false;
  const rooms = selection.flatMap((item) => {
    const room = byId.get(item.roomTypeId);
    const left = remaining.get(item.roomTypeId) ?? 0;
    if (!room || left <= 0 || !fitsGuests(room, item)) return [];
    remaining.set(room.roomTypeId, left - 1);
    priceChanged ||= item.basePricePerNight !== room.pricePerNight;
    return [{ ...item, basePricePerNight: room.pricePerNight, maxAvailable: room.availableCount, imageUrl: room.coverImageUrl || room.imageUrl }];
  });
  return { rooms, priceChanged, removed: selection.length - rooms.length };
}
