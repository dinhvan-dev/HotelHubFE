import type { RoomResponse } from '../../property/types/room.types';
import type { CheckOutRequest } from '../../booking/types/booking.types';
import type { ChargeTypeValue } from '../../billing/constants/billingConstants';
import type { MoneyAmount, ISODateString } from '../../../types/api.types';

export interface FrontOfficeRoom extends RoomResponse {
  checkInDate?: ISODateString | string;
  checkOutDate?: ISODateString | string;
}

/**
 * Payload khớp 100% với Spring Boot CheckInRequest.java
 */
export interface RoomAssignmentItem {
  bookingItemId: string;
  roomId: string;
}

export interface CheckInPayload {
  roomAssignments: RoomAssignmentItem[];
  note?: string;
}

/**
 * Payload cho quy trình Check-in nhanh khách vãng lai (Quick Walk-in)
 */
export interface WalkInCheckInPayload {
  roomId: string;
  roomTypeId: string;
  guestName: string;
  idType: 'CITIZEN_ID' | 'PASSPORT' | 'DRIVER_LICENSE';
  idNumber: string;
  phone: string;
  email?: string;
  nights: number;
  note?: string;
}

/**
 * Payload khớp 100% với Spring Boot CheckOutRequest.java
 */
export type CheckOutPayload = CheckOutRequest;

/**
 * Payload phụ thu khớp 100% với Spring Boot ChargeRequest.java
 */
export interface ExtraChargePayload {
  bookingCode: string;
  chargeType: ChargeTypeValue;
  description: string;
  unitPrice: MoneyAmount;
  quantity: number;
  amount: MoneyAmount;
}
