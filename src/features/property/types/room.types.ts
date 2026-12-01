import type { RoomStatusType } from '../constants/roomStatus';
import type { BaseEntity, MoneyAmount } from '../../../types/api.types';

export interface RoomCategoryResponse extends Partial<BaseEntity> {
  id: string;
  categoryId?: string;
  code: string; // STD, SUP, DLX, SUT
  name: string; // Standard, Superior, Deluxe, Suite
  description?: string;
  tierLevel: number;
  coverImageUrl?: string;
  active: boolean;
  roomTypeCount?: number;
}

export interface RoomCategoryCreateRequest {
  code: string;
  name: string;
  description?: string;
  tierLevel?: number;
  coverImageUrl?: string;
  active?: boolean;
}

export interface RoomCategoryUpdateRequest {
  name: string;
  description?: string;
  tierLevel?: number;
  coverImageUrl?: string;
  active?: boolean;
}

export interface RoomTypeResponse extends Partial<BaseEntity> {
  id?: string;
  roomTypeId?: string;
  code: string; // STD_KING, DLX_TWIN...
  name: string;
  roomCategoryId?: string;
  roomCategoryCode?: string;
  roomCategoryName?: string;
  tierLevel?: number;
  basePrice: MoneyAmount;
  maxOccupancy: number;
  extraAdultsAllowed?: number;
  extraChildrenAllowed?: number;
  sizeM2?: number;
  description?: string;
  bedConfiguration?: string;
  coverImageUrl?: string;
  imageUrl?: string;
  active: boolean;
  amenities?: string[];
  galleryImages?: string[];
}

export interface RoomTypeCreateRequest {
  code: string;
  name: string;
  roomCategoryId: string;
  basePrice: MoneyAmount;
  maxOccupancy: number;
  extraAdultsAllowed?: number;
  extraChildrenAllowed?: number;
  sizeM2?: number;
  description?: string;
  bedConfiguration?: string;
  coverImageUrl?: string;
  amenities?: string[];
}

export interface RoomTypeUpdateRequest extends Partial<RoomTypeCreateRequest> {
  active?: boolean;
  galleryImages?: string[];
}

export interface RoomTypeFilterParams {
  minPrice?: MoneyAmount;
  maxPrice?: MoneyAmount;
  maxOccupancy?: number;
  active?: boolean;
}

export interface RoomResponse extends Partial<BaseEntity> {
  id: string;
  roomId?: string;
  roomNumber: string;
  floor: number;
  status: RoomStatusType;
  roomTypeId: string;
  roomTypeName: string;
  roomTypeCode: string;
  basePrice: MoneyAmount;
  note?: string;
  active?: boolean;
  currentBookingId?: string;
  currentBookingCode?: string;
  guestName?: string;
}

export interface CreateRoomRequest {
  roomNumber: string;
  floor: number;
  roomTypeId: string;
  note?: string;
  active?: boolean;
}

export interface RoomStatusUpdateRequest {
  status: RoomStatusType;
  note?: string;
}

export interface RoomSearchCriteria {
  floor?: number;
  status?: RoomStatusType;
  roomTypeId?: string;
  keyword?: string;
}

export interface FloorPlanResponse {
  floor: number;
  totalRooms: number;
  rooms: RoomResponse[];
}

export interface RoomSummaryResponse {
  totalRooms: number;
  vacantClean: number;
  occupied: number;
  vacantDirty: number;
  maintenance: number;
  occupancyRate: number; // percentage
}
