import { toOptions, type SelectOption } from '../../../utils/optionsHelper';

export const BookingStatus = {
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  CHECKED_IN: 'CHECKED_IN',
  CHECKED_OUT: 'CHECKED_OUT',
  CANCELLED: 'CANCELLED',
  NO_SHOW: 'NO_SHOW',
} as const;

export type BookingStatusType = (typeof BookingStatus)[keyof typeof BookingStatus];

export const BOOKING_STATUS_LABELS: Record<BookingStatusType, string> = {
  [BookingStatus.PENDING]: 'Chờ xác nhận / Chờ cọc',
  [BookingStatus.CONFIRMED]: 'Đã xác nhận đặt phòng',
  [BookingStatus.CHECKED_IN]: 'Đang lưu trú (Đã nhận phòng)',
  [BookingStatus.CHECKED_OUT]: 'Đã trả phòng (Check-out)',
  [BookingStatus.CANCELLED]: 'Đã hủy đơn',
  [BookingStatus.NO_SHOW]: 'Khách không đến (No-Show)',
};

export const BOOKING_STATUS_OPTIONS: SelectOption<BookingStatusType>[] = toOptions(BOOKING_STATUS_LABELS);

export const SourceType = {
  DIRECT: 'DIRECT',
  WEBSITE: 'WEBSITE',
} as const;

export type SourceTypeKey = (typeof SourceType)[keyof typeof SourceType];

export const SOURCE_TYPE_LABELS: Record<SourceTypeKey, string> = {
  [SourceType.DIRECT]: 'Tại quầy Lễ tân',
  [SourceType.WEBSITE]: 'Website chính thức',
};

export const SOURCE_TYPE_OPTIONS: SelectOption<SourceTypeKey>[] = toOptions(SOURCE_TYPE_LABELS);
