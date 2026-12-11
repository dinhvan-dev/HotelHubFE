import type { RoomStatusType } from '../constants/roomStatus';
import type { RoomViewType } from '../../../constants/roomView';
import type { BaseEntity, MoneyAmount } from '../../../types/api.types';

export type ResortZoneKind = 'BUILDING' | 'STANDALONE';
export type LodgingKind = 'ROOM' | 'VILLA' | 'BUNGALOW';

export interface ResortZone {
  id: string;
  name: string;
  kind: ResortZoneKind;
  defaultZone: boolean;
}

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
  lodgingKind?: LodgingKind;
  bedroomCount?: number;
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
  viewType?: RoomViewType;
  coverImageUrl?: string;
  imageUrl?: string;
  active: boolean;
  amenities?: string[];
  galleryImages?: string[];
}

export interface RoomImageUploadResponse {
  url: string;
  filename: string;
  contentType: string;
  size: number;
}

export interface PublicRoomShowcaseResponse {
  id: string;
  roomId?: string;
  roomNumber: string;
  floor: number | null;
  viewType?: RoomViewType;
  coverImageUrl?: string;
  galleryImages: string[];
  hasCustomImages: boolean;
}

export interface RoomTypeCreateRequest {
  code: string;
  name: string;
  roomCategoryId: string;
  lodgingKind?: LodgingKind;
  bedroomCount?: number;
  basePrice: MoneyAmount;
  maxOccupancy: number;
  extraAdultsAllowed?: number;
  extraChildrenAllowed?: number;
  sizeM2?: number;
  description?: string;
  bedConfiguration?: string;
  viewType?: RoomViewType;
  coverImageUrl?: string;
  active?: boolean;
  amenities?: string[];
  galleryImages?: string[];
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
  floor: number | null;
  zoneId: string;
  zoneName: string;
  lodgingKind?: LodgingKind;
  bedroomCount?: number;
  status: RoomStatusType;
  roomTypeId: string;
  roomTypeName: string;
  roomTypeCode: string;
  roomCategoryId?: string;
  roomCategoryName?: string;
  basePrice: MoneyAmount;
  note?: string;
  active?: boolean;
  viewType?: RoomViewType;
  roomTypeViewType?: RoomViewType;
  effectiveViewType?: RoomViewType;
  coverImageUrl?: string;
  galleryImages?: string[];
  roomTypeCoverImageUrl?: string;
  effectiveCoverImageUrl?: string;
  effectiveGalleryImages?: string[];
  currentBookingId?: string;
  currentBookingCode?: string;
  guestName?: string;
}

export interface CreateRoomRequest {
  roomNumber: string;
  floor: number | null;
  zoneId: string;
  roomTypeId: string;
  viewType?: RoomViewType;
  note?: string;
  active?: boolean;
  coverImageUrl?: string;
  galleryImages?: string[];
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
  floor: number | null;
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
