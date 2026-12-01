import type {
  IdTypeValue,
  GenderType,
  GuestStatusType,
} from '../constants/guestConstants';
import type { BaseEntity, ISODateString } from '../../../types/api.types';

export interface GuestResponse extends Partial<BaseEntity> {
  id: string;
  fullName: string;
  phoneNumber: string;
  phone?: string;
  email?: string;
  gender?: GenderType;
  idType: IdTypeValue;
  idNumber: string;
  idIssueDate?: ISODateString | string;
  dateOfBirth?: ISODateString | string;
  nationality?: string;
  address?: string;
  preferences?: string;
  status?: GuestStatusType;
  isBlacklisted?: boolean;
  blacklistReason?: string;
  totalBookings?: number;
  totalStays?: number;
  vip?: boolean;
}

export interface GuestSearchCriteria {
  keyword?: string;
  idNumber?: string;
  phone?: string;
  status?: GuestStatusType;
  vip?: boolean;
  nationality?: string;
}

export interface GuestCreateRequest {
  fullName: string;
  phoneNumber: string;
  idType: IdTypeValue;
  idNumber: string;
  email?: string;
  gender?: GenderType;
  idIssueDate?: ISODateString | string;
  dateOfBirth?: ISODateString | string;
  nationality?: string;
  address?: string;
  preferences?: string;
}

export type GuestUpdateRequest = Partial<GuestCreateRequest>;

export interface GuestBlacklistRequest {
  reason: string;
}
