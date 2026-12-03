import { toOptions, type SelectOption } from '../../../utils/optionsHelper';

export const PaymentMethod = {
  VN_PAY: 'VN_PAY',
  WALLET: 'WALLET',
  CASH: 'CASH',
} as const;

export type PaymentMethodType = (typeof PaymentMethod)[keyof typeof PaymentMethod];

export const PAYMENT_METHOD_LABELS: Record<PaymentMethodType, string> = {
  [PaymentMethod.VN_PAY]: 'Cổng thanh toán VNPAY (QR / ATM / Thẻ quốc tế)',
  [PaymentMethod.WALLET]: 'Ví HotelHub (Số dư tài khoản)',
  [PaymentMethod.CASH]: 'Tiền mặt tại quầy',
};

export const PAYMENT_METHOD_SHORT_LABELS: Record<PaymentMethodType, string> = {
  [PaymentMethod.VN_PAY]: 'VNPAY',
  [PaymentMethod.WALLET]: 'Ví HotelHub',
  [PaymentMethod.CASH]: 'Tiền mặt',
};

export const PAYMENT_METHOD_OPTIONS: SelectOption<PaymentMethodType>[] = toOptions(PAYMENT_METHOD_LABELS);

export const PaymentStatus = {
  PENDING: 'PENDING',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED',
  REFUNDED: 'REFUNDED',
} as const;

export type PaymentStatusType = (typeof PaymentStatus)[keyof typeof PaymentStatus];

export const PAYMENT_STATUS_LABELS: Record<PaymentStatusType, string> = {
  [PaymentStatus.PENDING]: 'Chờ xử lý',
  [PaymentStatus.COMPLETED]: 'Thành công',
  [PaymentStatus.FAILED]: 'Thất bại',
  [PaymentStatus.REFUNDED]: 'Đã hoàn tiền',
};

export const PAYMENT_STATUS_OPTIONS: SelectOption<PaymentStatusType>[] = toOptions(PAYMENT_STATUS_LABELS);

export const PaymentType = {
  DEPOSIT: 'DEPOSIT',
  FULL_PAYMENT: 'FULL_PAYMENT',
  SETTLEMENT: 'SETTLEMENT',
  REFUND: 'REFUND',
  ADDITIONAL: 'ADDITIONAL',
} as const;

export type PaymentTypeValue = (typeof PaymentType)[keyof typeof PaymentType];

export const PAYMENT_TYPE_LABELS: Record<PaymentTypeValue, string> = {
  [PaymentType.DEPOSIT]: 'Thanh toán tiền cọc giữ chỗ',
  [PaymentType.FULL_PAYMENT]: 'Thanh toán toàn bộ 100% tiền phòng',
  [PaymentType.SETTLEMENT]: 'Tất toán khi trả phòng (Check-out)',
  [PaymentType.REFUND]: 'Hoàn trả tiền cọc',
  [PaymentType.ADDITIONAL]: 'Thanh toán phụ thu phát sinh',
};

export const PAYMENT_TYPE_OPTIONS: SelectOption<PaymentTypeValue>[] = toOptions(PAYMENT_TYPE_LABELS);

export const ChargeType = {
  ROOM_CHARGE: 'ROOM_CHARGE',
  EXTRA_GUEST: 'EXTRA_GUEST',
  MINIBAR: 'MINIBAR',
  LAUNDRY: 'LAUNDRY',
  EARLY_CHECKIN: 'EARLY_CHECKIN',
  LATE_CHECKOUT: 'LATE_CHECKOUT',
  DAMAGE_FEE: 'DAMAGE_FEE',
  OTHER: 'OTHER',
} as const;

export type ChargeTypeValue = (typeof ChargeType)[keyof typeof ChargeType];

export const CHARGE_TYPE_LABELS: Record<ChargeTypeValue, string> = {
  [ChargeType.ROOM_CHARGE]: 'Tiền phòng tiêu chuẩn',
  [ChargeType.EXTRA_GUEST]: 'Phụ thu thêm người',
  [ChargeType.MINIBAR]: 'Minibar đồ uống trong phòng',
  [ChargeType.LAUNDRY]: 'Dịch vụ giặt ủi',
  [ChargeType.EARLY_CHECKIN]: 'Phụ thu nhận phòng sớm',
  [ChargeType.LATE_CHECKOUT]: 'Phụ thu trả phòng muộn',
  [ChargeType.DAMAGE_FEE]: 'Bồi thường hư hại tài sản',
  [ChargeType.OTHER]: 'Dịch vụ phát sinh khác',
};

export const CHARGE_TYPE_OPTIONS: SelectOption<ChargeTypeValue>[] = toOptions(CHARGE_TYPE_LABELS);
