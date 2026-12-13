import type { BookingStatusType, SourceTypeKey } from '../constants/bookingStatus';
import type { RoomViewType } from '../../../constants/roomView';
import type { BaseEntity, MoneyAmount, ISODateString, ISODateTimeString } from '../../../types/api.types';
import type { LodgingKind, RoomResponse } from '../../property/types/room.types';

export type FloorPreference = 'ANY' | 'HIGH' | 'LOW';

export interface AvailableRoomOption {
  roomId: string;
  roomNumber: string;
  zoneName?: string;
  floor: number | null;
  viewType?: RoomViewType;
  coverImageUrl?: string;
  galleryImages?: string[];
  hasCustomImages?: boolean;
  available: boolean;
}

export interface RoomAvailabilityResponse {
  roomTypeId: string;
  roomTypeCode: string;
  roomTypeName: string;
  lodgingKind?: LodgingKind;
  bedroomCount?: number;
  roomCategoryId?: string;
  roomCategoryCode?: string;
  roomCategoryName?: string;
  tierLevel?: number;
  bedConfiguration?: string;
  viewType?: RoomViewType;
  availableCount: number;
  totalCount?: number;
  totalRoomsCount?: number;
  pricePerNight: MoneyAmount;
  coverImageUrl?: string;
  imageUrl?: string;
  galleryImages?: string[];
  maxOccupancy?: number;
  extraAdultsAllowed?: number;
  extraChildrenAllowed?: number;
  sizeM2?: number;
  amenities?: string[];
  description?: string;
  availableRooms?: AvailableRoomOption[];
}

export interface BookingItemRequest {
  roomTypeId: string;
  roomId?: string;
  adults?: number;
  children?: number;
  quantity?: number;
}

/**
 * DTO thuần túy gửi lên Backend API khi nhân viên tạo đơn đặt phòng
 */
export interface BookingCreateRequest {
  guestId: string;
  checkInDate: ISODateString | string;
  checkOutDate: ISODateString | string;
  expectedCheckInTime?: string;
  expectedCheckOutTime?: string;
  items: BookingItemRequest[];
  depositAmount?: MoneyAmount;
  sourceType?: SourceTypeKey;
  floorPreference?: FloorPreference;
  viewPreference?: RoomViewType;
  preferAdjacentRooms?: boolean;
  preferQuietRoom?: boolean;
  waitForOnlinePayment?: boolean;
  specialRequests?: string;
}

/**
 * DTO đặt phòng trực tuyến dành cho tài khoản Khách hàng (ROLE_GUEST)
 */
export interface GuestBookingCreateRequest {
  checkInDate: ISODateString | string;
  checkOutDate: ISODateString | string;
  expectedCheckInTime?: string;
  expectedCheckOutTime?: string;
  items: BookingItemRequest[];
  fullName: string;
  phoneNumber: string;
  email?: string;
  idType?: 'CITIZEN_ID' | 'PASSPORT' | 'DRIVER_LICENSE';
  idNumber?: string;
  floorPreference?: FloorPreference;
  viewPreference?: RoomViewType;
  preferAdjacentRooms?: boolean;
  preferQuietRoom?: boolean;
  specialRequests?: string;
  payDepositOnline?: boolean;
  paymentMethod?: 'VN_PAY' | 'WALLET' | 'CASH';
  payFullAmount?: boolean;
}

/**
 * Trạng thái dữ liệu Form nhập liệu của người dùng trên giao diện Web
 */
export interface BookingFormValues {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  idNumber?: string;
  roomTypeId: string;
  checkInDate: ISODateString | string;
  checkOutDate: ISODateString | string;
  numberOfGuests: number;
  specialRequests?: string;
}

export interface BookingSearchCriteria {
  keyword?: string;
  status?: BookingStatusType;
  checkInDateFrom?: ISODateString | string;
  checkInDateTo?: ISODateString | string;
}

export interface BookingItemResponse {
  bookingItemId?: string;
  id?: string;
  roomTypeId: string;
  roomTypeName: string;
  roomCategoryName?: string;
  bedConfiguration?: string;
  roomId?: string;
  roomNumber?: string;
  roomFloor?: number | null;
  roomViewType?: RoomViewType;
  nightlyRate: MoneyAmount;
  subtotal: MoneyAmount;
  adults: number;
  children: number;
}

export interface BookingResponse extends Partial<BaseEntity> {
  bookingId?: string;
  id: string;
  bookingCode: string;
  guestId?: string;
  customerName: string;
  customerPhone: string;
  guestName?: string;
  guestPhone?: string;
  guestEmail?: string;
  roomTypeName?: string;
  roomNumber?: string;
  checkInDate: ISODateString | string;
  checkOutDate: ISODateString | string;
  checkInDeadline?: string | null;
  checkInNotice?: string | null;
  expectedCheckInTime?: string | null;
  expectedCheckOutTime?: string | null;
  totalNights?: number;
  totalRooms?: number;
  status: BookingStatusType;
  sourceType?: SourceTypeKey;
  floorPreference?: FloorPreference;
  viewPreference?: RoomViewType;
  preferAdjacentRooms?: boolean;
  preferQuietRoom?: boolean;
  totalAmount: MoneyAmount;
  depositAmount: MoneyAmount;
  paidAmount?: MoneyAmount;
  lateCancellationFee?: MoneyAmount;
  freeCancellationUntil?: ISODateTimeString;
}

export interface BookingDetailResponse extends BookingResponse {
  roomTypeId?: string;
  specialRequests?: string;
  notes?: string;
  cancelReason?: string;
  cancelledAt?: ISODateTimeString;
  refundedToWalletAmount?: MoneyAmount;
  totalRefunded?: MoneyAmount;
  items?: BookingItemResponse[];
}

export interface ItemRoomSuggestion {
  bookingItemId: string;
  roomTypeId: string;
  roomTypeName?: string;
  roomCategoryName?: string;
  bedConfiguration?: string;
  adults?: number;
  children?: number;
  currentAssignedRoomId?: string;
  currentAssignedRoomNumber?: string;
  suggestedRoom?: RoomResponse | null;
  matchReasons: string[];
  candidateRooms: RoomResponse[];
}

export interface AutoAssignSuggestionResponse {
  bookingId: string;
  bookingCode: string;
  floorPreference?: FloorPreference;
  viewPreference?: RoomViewType;
  preferAdjacentRooms?: boolean;
  preferQuietRoom?: boolean;
  specialRequests?: string;
  allItemsAssignable: boolean;
  itemSuggestions: ItemRoomSuggestion[];
}

export interface CheckInRoomAssignment {
  bookingItemId: string;
  roomId: string;
}

export interface CheckInRequest {
  roomAssignments: CheckInRoomAssignment[];
  note?: string;
}

export interface CheckOutRequest {
  damageSurcharge?: MoneyAmount;
  note?: string;
  settlement?: CheckoutSettlement;
}

export interface CheckoutSettlement {
  method: 'CASH' | 'WALLET';
  amount: MoneyAmount;
}

export interface BookingCancelRequest {
  reason: string;
}

export interface NoShowRequest {
  note?: string;
}
