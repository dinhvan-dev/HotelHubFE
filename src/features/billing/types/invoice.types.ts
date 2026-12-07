import type {
  PaymentMethodType,
  PaymentStatusType,
  PaymentTypeValue,
  ChargeTypeValue,
} from '../constants/billingConstants';
import type { BaseEntity, MoneyAmount, ISODateString } from '../../../types/api.types';

export interface BillChargeItem extends Partial<BaseEntity> {
  bookingChargeId?: string;
  id?: string;
  chargeType: ChargeTypeValue | string;
  description: string;
  unitPrice: MoneyAmount;
  quantity: number;
  amount: MoneyAmount;
  note?: string;
}

export interface BillPaymentItem extends Partial<BaseEntity> {
  paymentId?: string;
  id?: string;
  paymentType: PaymentTypeValue | string;
  paymentMethod: PaymentMethodType | string;
  paymentStatus: PaymentStatusType | string;
  amount: MoneyAmount;
  paymentCode?: string;
  note?: string;
}

/**
 * Bảng kê tổng hợp hóa đơn thanh toán trả về từ Backend (Strict DTO)
 */
export interface BillSummaryResponse {
  bookingCode: string;
  bookingStatus: string;
  guestName: string;
  guestPhone?: string;
  guestEmail?: string;
  roomNumber?: string;
  roomTypeName?: string;
  checkInDate: ISODateString | string;
  checkOutDate: ISODateString | string;
  totalNights?: number;
  charges: BillChargeItem[];
  payments: BillPaymentItem[];
  totalCharges: MoneyAmount;
  totalPaid: MoneyAmount;
  balance: MoneyAmount;
  settled: boolean;
}

export interface VnPayPaymentUrlRequest {
  bookingCode: string;
  paymentType: 'DEPOSIT' | 'FULL_PAYMENT' | 'SETTLEMENT';
  checkout?: boolean;
  bankCode?: string;
}

export interface VnPayPaymentUrlResponse {
  paymentUrl: string;
}

export interface AddChargeRequest {
  bookingCode: string;
  description: string;
  unitPrice: MoneyAmount;
  chargeType: ChargeTypeValue;
  quantity: number;
}

export interface PaymentCreateRequest {
  bookingCode: string;
  amount: MoneyAmount;
  paymentType: PaymentTypeValue;
  paymentMethod: PaymentMethodType;
  note?: string;
}

export interface DepositPaymentRequest {
  bookingCode: string;
  amount: MoneyAmount;
  paymentMethod: PaymentMethodType;
}

export interface RefundRequest {
  bookingCode: string;
  refundAmount: MoneyAmount;
  paymentMethod: PaymentMethodType;
  reason: string;
}

export interface VnPayCallbackResponse {
  success: boolean;
  bookingCode?: string;
  transactionNo?: string;
  amount?: MoneyAmount;
  bankCode?: string;
  message: string;
  walletTopUp?: boolean;
}

export type WalletTransactionType =
  | 'TOP_UP'
  | 'BOOKING_PAYMENT'
  | 'BOOKING_REFUND'
  | 'ADJUSTMENT';

export type WalletTransactionStatus = 'PENDING' | 'COMPLETED' | 'FAILED';

export interface WalletTransactionResponse {
  id: string;
  transactionCode: string;
  type: WalletTransactionType;
  status: WalletTransactionStatus;
  amount: MoneyAmount;
  balanceBefore: MoneyAmount;
  balanceAfter: MoneyAmount;
  referenceCode?: string;
  description?: string;
  createdAt?: string;
}

export interface WalletSummaryResponse {
  walletId?: string | null;
  userId?: string | null;
  guestId?: string | null;
  balance: MoneyAmount;
  totalTopUp: MoneyAmount;
  totalRefunded: MoneyAmount;
  totalSpent: MoneyAmount;
  recentTransactions: WalletTransactionResponse[];
}

export interface WalletTopUpRequest {
  amount: MoneyAmount;
  bankCode?: string;
}

export interface ShiftReportTransactionItem {
  paymentId?: string;
  id?: string;
  bookingId?: string;
  paymentCode?: string;
  amount: MoneyAmount;
  paymentType: PaymentTypeValue | string;
  paymentMethod: PaymentMethodType | string;
  paymentStatus: PaymentStatusType | string;
  note?: string;
  createdAt?: string;
  createdBy?: string;
}

export interface ShiftReportResponse {
  staffUsername: string;
  fromTime: string;
  toTime: string;
  totalCashCollected: MoneyAmount;
  totalVnPayCollected: MoneyAmount;
  totalWalletCollected?: MoneyAmount;
  totalRefunded: MoneyAmount;
  netCashInHand: MoneyAmount;
  transactionCount: number;
  transactions: ShiftReportTransactionItem[];
}

export interface ShiftReportParams {
  fromTime?: string;
  toTime?: string;
  staffUsername?: string;
}
