import type { RoomAvailabilityResponse, BookingResponse } from '../features/booking/types/booking.types';
import type { GuestResponse } from '../features/guest/types/guest.types';

export type AvailabilityDto = Omit<RoomAvailabilityResponse, 'pricePerNight' | 'availableCount'> & {
  basePrice?: number; availableRoomsCount?: number; pricePerNight?: number; availableCount?: number;
};
export function adaptAvailability(room: AvailabilityDto): RoomAvailabilityResponse {
  return {
    ...room,
    pricePerNight: room.basePrice ?? room.pricePerNight ?? 0,
    availableCount: room.availableRoomsCount ?? room.availableCount ?? 0,
    totalCount: room.totalRoomsCount ?? room.totalCount,
  };
}
export function adaptBooking<T extends BookingResponse>(booking: T): T {
  return { ...booking, customerName: booking.guestName || booking.customerName || '', customerPhone: booking.guestPhone || booking.customerPhone || '' };
}
export function adaptGuest(guest: GuestResponse & { totalStays?: number }): GuestResponse {
  return { ...guest, isBlacklisted: guest.status === 'BLACKLISTED', totalBookings: guest.totalStays ?? guest.totalBookings ?? 0 };
}
