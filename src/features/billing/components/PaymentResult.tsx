import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Info, Wallet } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button } from '../../../components/ui/Button';
import { CheckoutStepper } from '../../booking/components/CheckoutStepper';
import { useDocumentTitle } from '../../../hooks';
import { usePermission } from '../../../hooks/usePermission';
import { formatCurrency } from '../../../utils/formatCurrency';
import { billingApi } from '../services/billingApi';

export function PaymentResult() {
  useDocumentTitle('Kết quả thanh toán | HotelHub Resort & Spa');
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const { can } = usePermission();
  const queryString = searchParams.toString();
  const query = useQuery({
    queryKey: ['vnpayReturn', queryString],
    enabled: Boolean(queryString),
    retry: false,
    staleTime: Infinity,
    queryFn: async ({ signal }) => {
      const params: Record<string, string> = {};
      new URLSearchParams(queryString).forEach((value, key) => { params[key] = value; });
      const response = await billingApi.verifyVnPayReturn(params, { signal });
      if (!response.success) throw new Error(response.message);
      if (response.data?.success) {
        void queryClient.invalidateQueries({ queryKey: ['myWallet'] });
        void queryClient.invalidateQueries({ queryKey: ['myWalletTransactions'] });
        void queryClient.invalidateQueries({ queryKey: ['myBookings'] });
      }
      return response.data;
    },
  });
  const verified = query.data?.success === true;
  const isWalletTopUp = Boolean(
    query.data?.walletTopUp
      || query.data?.bookingCode?.startsWith('WTOP-')
      || searchParams.get('vnp_TxnRef')?.startsWith('WTOP-')
  );
  const Icon = verified ? (isWalletTopUp ? Wallet : CheckCircle2) : Info;

  return (
    <div className="booking-page">
      {!isWalletTopUp && <CheckoutStepper current={verified ? 3 : 2} />}
      <div className="booking-container booking-result">
        <section className="booking-panel booking-confirmation" aria-labelledby="payment-result-title">
          <Icon size={32} className={verified ? 'booking-success' : 'booking-accent'} aria-hidden="true" />
          <h1 id="payment-result-title">
            {isWalletTopUp ? 'Kết quả nạp tiền Ví HotelHub' : 'Kết quả thanh toán'}
          </h1>
          {!queryString ? <p role="alert">Không có thông tin giao dịch để xác minh.</p>
            : query.isPending ? <p role="status">Đang xác minh kết quả với hệ thống…</p>
            : query.isError ? <div className="booking-dialog-form" role="alert">
              <p>Chưa thể xác minh giao dịch. Hãy kiểm tra lại kết quả trước khi thanh toán tiếp.</p>
              <Button type="button" variant="outline" onClick={() => query.refetch()} isLoading={query.isFetching}>Kiểm tra lại</Button>
            </div> : <>
              <p role="status">
                {verified
                  ? isWalletTopUp
                    ? 'Nạp tiền vào Ví HotelHub thành công! Số dư Ví của bạn đã được cập nhật.'
                    : query.data?.message || 'Hệ thống đã xác minh giao dịch thanh toán thành công.'
                  : query.data?.message || 'Giao dịch chưa được xác nhận thành công.'}
              </p>
              <dl>
                {query.data?.bookingCode && (
                  <div>
                    <dt>{isWalletTopUp ? 'Mã phiếu nạp Ví' : 'Mã đặt phòng'}</dt>
                    <dd>{query.data.bookingCode}</dd>
                  </div>
                )}
                {verified && query.data?.amount !== undefined && (
                  <div>
                    <dt>{isWalletTopUp ? 'Số tiền đã nạp vào Ví' : 'Số tiền thanh toán'}</dt>
                    <dd>{formatCurrency(query.data.amount)}</dd>
                  </div>
                )}
                {verified && query.data?.transactionNo && (
                  <div>
                    <dt>Mã giao dịch VNPAY</dt>
                    <dd>{query.data.transactionNo}</dd>
                  </div>
                )}
                {verified && query.data?.bankCode && (
                  <div>
                    <dt>Ngân hàng</dt>
                    <dd>{query.data.bankCode}</dd>
                  </div>
                )}
              </dl>
            </>}
          <div className="booking-confirmation__actions">
            {!isWalletTopUp && can('billing') && query.data?.bookingCode && (
              <Link className="ds-button ds-button--outline" to={`/dashboard/billing?code=${encodeURIComponent(query.data.bookingCode)}`}>
                Xem bảng kê
              </Link>
            )}
            <Link className="ds-button ds-button--primary" to="/account">
              {isWalletTopUp ? 'Xem số dư Ví tại Tài khoản' : 'Về tài khoản'}
            </Link>
            {isWalletTopUp && (
              <Link className="ds-button ds-button--outline" to="/booking">
                Đặt phòng ngay
              </Link>
            )}
            <Link className="text-link" to="/">Về trang chủ</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
