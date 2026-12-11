import { create } from 'zustand';
import { storage } from '../utils/storage';
import { calculateNights } from '../utils/formatDate';
import { estimateDeposit } from '../utils/formatCurrency';
import type { FloorPreference } from '../features/booking/types/booking.types';
import type { RoomViewType } from '../constants/roomView';
import type { LodgingKind } from '../features/property/types/room.types';
import type { LodgingFilter } from '../features/property/constants/lodging';

const BOOKING_DRAFT_STORAGE_KEY = 'draft_booking';
const DEFAULT_REDISSON_LOCK_TTL_SECONDS = 300; // 5 phút khóa giữ chỗ

export interface BookingDraftItem {
  roomTypeId: string;
  selectionId?: string;
  roomId?: string;
  roomNumber?: string;
  roomZoneName?: string;
  lodgingKind?: LodgingKind;
  roomFloor?: number | null;
  roomViewType?: RoomViewType;
  imageUrl?: string;
  roomTypeName: string;
  roomTypeCode?: string;
  roomCategoryName?: string;
  bedConfiguration?: string;
  basePricePerNight: number;
  adults: number;
  children: number;
  quantity: number;
  maxAvailable?: number;
}

export interface BookingDraft {
  guestId?: string;
  guestName?: string;
  guestPhone?: string;
  guestEmail?: string;
  idType?: string;
  idNumber?: string;
  checkInDate?: string; // YYYY-MM-DD
  checkOutDate?: string; // YYYY-MM-DD
  expectedCheckInTime?: string;
  expectedCheckOutTime?: string;
  searchLodgingKind?: LodgingFilter;
  nights: number;
  items: BookingDraftItem[];
  floorPreference?: FloorPreference;
  viewPreference?: RoomViewType;
  preferAdjacentRooms?: boolean;
  preferQuietRoom?: boolean;
  totalEstimatedAmount: number;
  depositAmount: number;
  note?: string;
  specialRequests?: string;
  lockedUntil: number | null;
}

interface BookingStoreState {
  currentDraft: BookingDraft | null;

  setDraft: (draft: Partial<BookingDraft>) => void;
  addItem: (item: BookingDraftItem) => void;
  updateItemQuantity: (roomTypeId: string, quantity: number) => void;
  removeItem: (roomTypeId: string) => void;
  setDates: (checkInDate: string, checkOutDate: string, nights?: number) => void;
  setPreferences: (prefs: {
    floorPreference?: FloorPreference;
    viewPreference?: RoomViewType;
    preferAdjacentRooms?: boolean;
    preferQuietRoom?: boolean;
  }) => void;
  setLockDuration: (seconds?: number) => void;
  clearDraft: () => void;
}

const loadInitialDraft = (): BookingDraft | null => {
  const cached = storage.get<BookingDraft>(BOOKING_DRAFT_STORAGE_KEY);
  if (!cached) return null;

  if (cached.lockedUntil && Date.now() > cached.lockedUntil) {
    storage.remove(BOOKING_DRAFT_STORAGE_KEY);
    return null;
  }
  return cached;
};

export const useBookingStore = create<BookingStoreState>((set, get) => ({
  currentDraft: loadInitialDraft(),

  setDraft: (partialDraft) => {
    const current = get().currentDraft || {
      nights: 1,
      items: [],
      floorPreference: 'ANY' as FloorPreference,
      preferAdjacentRooms: false,
      preferQuietRoom: false,
      totalEstimatedAmount: 0,
      depositAmount: 0,
      lockedUntil: null,
    };

    const updated: BookingDraft = { ...current, ...partialDraft };
    updated.nights =
      partialDraft.nights && partialDraft.nights > 0
        ? partialDraft.nights
        : calculateNights(updated.checkInDate, updated.checkOutDate);

    let total = 0;
    updated.items.forEach((item) => {
      total += item.basePricePerNight * item.quantity * (updated.nights || 1);
    });
    updated.totalEstimatedAmount = total;
    updated.depositAmount = estimateDeposit(total);

    const remainingMs = updated.lockedUntil ? Math.max(0, updated.lockedUntil - Date.now()) : 5 * 60 * 1000;
    storage.set(BOOKING_DRAFT_STORAGE_KEY, updated, remainingMs);

    set({ currentDraft: updated });
  },

  addItem: (newItem) => {
    const current = get().currentDraft;
    const items = current?.items ? [...current.items] : [];
    const existingIndex = items.findIndex((i) => i.roomTypeId === newItem.roomTypeId);

    if (existingIndex >= 0) {
      const nextQty = items[existingIndex].quantity + newItem.quantity;
      const cap = newItem.maxAvailable ?? items[existingIndex].maxAvailable;
      items[existingIndex] = {
        ...items[existingIndex],
        ...newItem,
        quantity: cap ? Math.min(nextQty, cap) : nextQty,
      };
    } else {
      items.push(newItem);
    }

    get().setDraft({ items, lockedUntil: Date.now() + DEFAULT_REDISSON_LOCK_TTL_SECONDS * 1000 });
  },

  updateItemQuantity: (roomTypeId, quantity) => {
    const current = get().currentDraft;
    if (!current) return;
    if (quantity <= 0) {
      get().removeItem(roomTypeId);
      return;
    }
    const items = current.items.map((item) => {
      if (item.roomTypeId !== roomTypeId) return item;
      const capped = item.maxAvailable ? Math.min(quantity, item.maxAvailable) : quantity;
      return { ...item, quantity: capped };
    });
    get().setDraft({ items, lockedUntil: Date.now() + DEFAULT_REDISSON_LOCK_TTL_SECONDS * 1000 });
  },

  removeItem: (roomTypeId) => {
    const current = get().currentDraft;
    if (!current) return;
    const items = current.items.filter((i) => i.roomTypeId !== roomTypeId);
    get().setDraft({ items, lockedUntil: items.length > 0 ? current.lockedUntil : null });
  },

  setDates: (checkInDate, checkOutDate, nights) => {
    get().setDraft({
      checkInDate,
      checkOutDate,
      nights: nights ?? calculateNights(checkInDate, checkOutDate),
    });
  },

  setPreferences: (prefs) => {
    get().setDraft(prefs);
  },

  setLockDuration: (seconds = DEFAULT_REDISSON_LOCK_TTL_SECONDS) => {
    const lockedUntil = Date.now() + seconds * 1000;
    get().setDraft({ lockedUntil });
  },

  clearDraft: () => {
    storage.remove(BOOKING_DRAFT_STORAGE_KEY);
    set({ currentDraft: null });
  },
}));

const EMPTY_ITEMS: BookingDraftItem[] = [];

export const selectCurrentDraft = (state: BookingStoreState): BookingDraft | null => state.currentDraft;
export const selectDraftItems = (state: BookingStoreState): BookingDraftItem[] =>
  state.currentDraft?.items || EMPTY_ITEMS;
export const selectDraftDates = (state: BookingStoreState) => ({
  checkInDate: state.currentDraft?.checkInDate,
  checkOutDate: state.currentDraft?.checkOutDate,
  nights: state.currentDraft?.nights || 1,
});
export const selectDraftPricing = (state: BookingStoreState) => ({
  total: state.currentDraft?.totalEstimatedAmount || 0,
  deposit: state.currentDraft?.depositAmount || 0,
});
export const selectLockedUntil = (state: BookingStoreState): number | null =>
  state.currentDraft?.lockedUntil || null;
export const selectIsLockActive = (state: BookingStoreState): boolean => {
  const lockedUntil = state.currentDraft?.lockedUntil;
  if (!lockedUntil) return false;
  return Date.now() < lockedUntil;
};
