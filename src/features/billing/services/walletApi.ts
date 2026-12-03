import type { AxiosRequestConfig } from 'axios';
import { http, API_ENDPOINTS, createIdempotentConfig } from '../../../services';
import type { ApiResponse, PaginationParams, PageResponse } from '../../../types/api.types';
import type {
  VnPayPaymentUrlResponse,
  WalletSummaryResponse,
  WalletTopUpRequest,
  WalletTransactionResponse,
} from '../types/invoice.types';

export const walletApi = {
  getMyWallet: (
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<WalletSummaryResponse>> => {
    return http.get<WalletSummaryResponse>(API_ENDPOINTS.WALLET.ME, config);
  },

  getMyWalletTransactions: (
    params?: PaginationParams,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<PageResponse<WalletTransactionResponse>>> => {
    return http.get<PageResponse<WalletTransactionResponse>>(
      API_ENDPOINTS.WALLET.MY_TRANSACTIONS,
      {
        ...config,
        params,
      }
    );
  },

  createTopUpVnPayUrl: (
    data: WalletTopUpRequest,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<VnPayPaymentUrlResponse>> => {
    const idempotentConfig = createIdempotentConfig(undefined, config);
    return http.post<VnPayPaymentUrlResponse>(
      API_ENDPOINTS.WALLET.TOP_UP_VNPAY,
      data,
      idempotentConfig
    );
  },
};
