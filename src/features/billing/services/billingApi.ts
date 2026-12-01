import type { AxiosRequestConfig } from 'axios';
import { http, API_ENDPOINTS, createIdempotentConfig } from '../../../services';
import type { ApiResponse } from '../../../types/api.types';
import type {
  BillSummaryResponse,
  VnPayPaymentUrlRequest,
  VnPayPaymentUrlResponse,
  PaymentCreateRequest,
  AddChargeRequest,
  DepositPaymentRequest,
  RefundRequest,
  BillPaymentItem,
  BillChargeItem,
  VnPayCallbackResponse,
  ShiftReportResponse,
  ShiftReportParams,
} from '../types/invoice.types';

export const billingApi = {
  getBillSummary: (
    bookingCode: string,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<BillSummaryResponse>> => {
    return http.get<BillSummaryResponse>(API_ENDPOINTS.BILLING.BILLS(bookingCode), config);
  },

  createVnPayUrl: (
    data: VnPayPaymentUrlRequest,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<VnPayPaymentUrlResponse>> => {
    // Tự động gắn Idempotency-Key chống thanh toán lặp
    const idempotentConfig = createIdempotentConfig(undefined, config);
    return http.post<VnPayPaymentUrlResponse>(
      API_ENDPOINTS.BILLING.VNPAY_CREATE_URL,
      data,
      idempotentConfig
    );
  },

  createPayment: (
    data: PaymentCreateRequest,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<BillPaymentItem>> => {
    const idempotentConfig = createIdempotentConfig(undefined, config);
    return http.post<BillPaymentItem>(API_ENDPOINTS.BILLING.PAYMENTS, data, idempotentConfig);
  },

  addCharge: (
    data: AddChargeRequest,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<BillChargeItem>> => {
    const idempotentConfig = createIdempotentConfig(undefined, config);
    return http.post<BillChargeItem>(API_ENDPOINTS.BILLING.CHARGES, data, idempotentConfig);
  },

  createDeposit: (
    data: DepositPaymentRequest,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<BillPaymentItem>> => {
    const idempotentConfig = createIdempotentConfig(undefined, config);
    return http.post<BillPaymentItem>(API_ENDPOINTS.BILLING.DEPOSITS, data, idempotentConfig);
  },

  createRefund: (
    data: RefundRequest,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<BillPaymentItem>> => {
    const idempotentConfig = createIdempotentConfig(undefined, config);
    return http.post<BillPaymentItem>(API_ENDPOINTS.BILLING.REFUNDS, data, idempotentConfig);
  },

  verifyVnPayReturn: (
    params: Record<string, string>,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<VnPayCallbackResponse>> => {
    return http.get<VnPayCallbackResponse>(API_ENDPOINTS.BILLING.VNPAY_RETURN, {
      ...config,
      params,
    });
  },

  getShiftReport: (
    params?: ShiftReportParams,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<ShiftReportResponse>> => {
    return http.get<ShiftReportResponse>(API_ENDPOINTS.BILLING.SHIFT_REPORT, {
      ...config,
      params,
    });
  },
};
