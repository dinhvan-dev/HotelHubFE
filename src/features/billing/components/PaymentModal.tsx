import React, { useState } from 'react';
import { Modal } from '../../../components/ui/Modal';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { billingApi } from '../services/billingApi';
import { formatCurrency } from '../../../utils/formatCurrency';
import { getErrorMessage } from '../../../utils/errorHandler';
import { CreditCard, QrCode, CheckCircle, AlertTriangle, Building, Wallet } from 'lucide-react';
import type { MoneyAmount } from '../../../types/api.types';
import type { CheckoutSettlement } from '../../booking/types/booking.types';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookingCode: string;
  balance: MoneyAmount;
  onSuccess: () => void;
  vnpayPaymentType: 'FULL_PAYMENT' | 'SETTLEMENT';
  onCheckoutPayment?: (settlement: CheckoutSettlement, note: string) => Promise<void>;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  onClose,
  bookingCode,
  balance,
  onSuccess,
  vnpayPaymentType,
  onCheckoutPayment,
}) => {
  const [method, setMethod] = useState<'CASH' | 'WALLET' | 'VN_PAY'>('CASH');
  const [cashReceived, setCashReceived] = useState<number>(balance);
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [vnPayUrl, setVnPayUrl] = useState<string | null>(null);

  const changeToReturn = Math.max(0, cashReceived - balance);

  async function collect(e: React.FormEvent, paymentMethod: CheckoutSettlement['method']) {
    e.preventDefault();
    if (isSubmitting) return;
    if (paymentMethod === 'CASH' && cashReceived < balance) {
      setError('Số tiền khách đưa chưa đủ để tất toán số dư nợ còn lại.');
      return;
    }

    setIsSubmitting(true);
    setError('');
    try {
      const receiptNote = note.trim() || (paymentMethod === 'CASH'
        ? 'Thu tiền mặt tại quầy' : 'Trừ Ví HotelHub tại quầy');
      if (onCheckoutPayment) {
        await onCheckoutPayment({ method: paymentMethod, amount: balance }, receiptNote);
        return;
      }
      const res = await billingApi.createPayment({
        bookingCode,
        amount: balance,
        paymentType: 'SETTLEMENT',
        paymentMethod,
        note: receiptNote,
      });
      if (!res.success) throw new Error(res.message);
      onSuccess();
      onClose();
    } catch (failure) {
      setError(getErrorMessage(failure, 'Không thể ghi nhận giao dịch.'));
    } finally {
      setIsSubmitting(false);
    }
  }

  const handleGenerateVnPay = async () => {
    setIsSubmitting(true);
    setError('');
    try {
      const res = await billingApi.createVnPayUrl({
        bookingCode,
        paymentType: vnpayPaymentType,
        checkout: onCheckoutPayment ? true : undefined,
      });

      if (res.success && res.data?.paymentUrl) {
        setVnPayUrl(res.data.paymentUrl);
      } else {
        setError(res.message || 'Không thể khởi tạo liên kết thanh toán VNPAY');
      }
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || 'Lỗi khi kết nối cổng thanh toán VNPAY');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => { if (!isSubmitting) onClose(); }}
      title={`${onCheckoutPayment ? 'Tất toán và trả phòng' : 'Thanh toán số dư'} · ${bookingCode}`}
      maxWidth="md"
    >
      <div className="space-y-5">
        {/* Số tiền cần thanh toán */}
        <div className="p-4 bg-blue-50/80 border border-blue-200 rounded-2xl flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-blue-700 block">Số dư nợ cần tất toán:</span>
            <span className="text-xl sm:text-2xl font-black text-blue-800">
              {formatCurrency(balance)}
            </span>
          </div>
          <span className="font-mono text-xs font-bold px-2.5 py-1 bg-white text-blue-700 rounded-lg border border-blue-200">
            {bookingCode}
          </span>
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Lựa chọn phương thức thanh toán */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-2">
            Chọn hình thức thanh toán:
          </label>
          <div className="grid grid-cols-3 gap-2.5">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => {
                setMethod('CASH');
                setError('');
              }}
              className={`p-3 rounded-xl border-2 font-bold text-xs flex flex-col items-center justify-center gap-1.5 transition-all ${
                method === 'CASH'
                  ? 'border-blue-600 bg-blue-50/50 text-blue-700'
                  : 'border-slate-200 hover:border-slate-300 text-slate-600'
              }`}
            >
              <Building className="w-5 h-5" />
              <span>Tiền mặt</span>
            </button>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => {
                setMethod('WALLET');
                setError('');
              }}
              className={`p-3 rounded-xl border-2 font-bold text-xs flex flex-col items-center justify-center gap-1.5 transition-all ${
                method === 'WALLET'
                  ? 'border-violet-600 bg-violet-50/60 text-violet-800'
                  : 'border-slate-200 hover:border-slate-300 text-slate-600'
              }`}
            >
              <Wallet className="w-5 h-5" />
              <span>Ví HotelHub</span>
            </button>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => {
                setMethod('VN_PAY');
                setError('');
                if (!vnPayUrl) handleGenerateVnPay();
              }}
              className={`p-3 rounded-xl border-2 font-bold text-xs flex flex-col items-center justify-center gap-1.5 transition-all ${
                method === 'VN_PAY'
                  ? 'border-blue-600 bg-blue-50/50 text-blue-700'
                  : 'border-slate-200 hover:border-slate-300 text-slate-600'
              }`}
            >
              <CreditCard className="w-5 h-5" />
              <span>VNPAY</span>
            </button>
          </div>
        </div>

        {/* Form Tiền mặt */}
        {method === 'CASH' && (
          <form onSubmit={event => void collect(event, 'CASH')} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Tiền khách đưa (VND)"
                type="number"
                min={0}
                step={1}
                value={cashReceived}
                onChange={(e) => setCashReceived(Number(e.target.value))}
                required
              />

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Tiền thối lại cho khách:
                </label>
                <div className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-900 font-bold text-sm">
                  {formatCurrency(changeToReturn)}
                </div>
              </div>
            </div>

            <Input
              label="Ghi chú phiếu thu (Tùy chọn)"
              placeholder="VD: Khách trả tiền mặt tại quầy lễ tân"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />

            <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100">
              <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
                Đóng
              </Button>
              <Button type="submit" variant="primary" isLoading={isSubmitting}>
                <CheckCircle className="w-4 h-4 mr-1.5" /> {onCheckoutPayment ? 'Thu tiền và trả phòng' : 'Xác nhận thu tiền'}
              </Button>
            </div>
          </form>
        )}

        {/* Thanh toán Ví HotelHub */}
        {method === 'WALLET' && (
          <form onSubmit={event => void collect(event, 'WALLET')} className="space-y-4">
            <div className="p-4 rounded-2xl bg-violet-50 border border-violet-200 text-xs text-violet-900 space-y-1">
              <p className="font-bold">Khấu trừ từ Ví HotelHub của khách hàng</p>
              <p>
                Hệ thống sẽ kiểm tra số dư Ví HotelHub của khách sở hữu đơn <strong>{bookingCode}</strong> và tự động trừ{' '}
                <strong>{formatCurrency(balance)}</strong>. Nếu số dư Ví chưa đủ, hệ thống sẽ báo lỗi để bạn thu tiền mặt hoặc VNPAY.
              </p>
            </div>

            <Input
              label="Ghi chú phiếu thu (Tùy chọn)"
              placeholder="VD: Khách xác nhận trừ Ví HotelHub khi check-out"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />

            <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100">
              <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
                Đóng
              </Button>
              <Button type="submit" variant="primary" isLoading={isSubmitting}>
                <Wallet className="w-4 h-4 mr-1.5" /> {onCheckoutPayment ? 'Trừ Ví và trả phòng' : 'Trừ Ví HotelHub'}
              </Button>
            </div>
          </form>
        )}

        {/* Thanh toán VNPAY */}
        {method === 'VN_PAY' && (
          <div className="space-y-4 text-center">
            {vnPayUrl ? (
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center mx-auto">
                  <QrCode className="w-6 h-6" />
                </div>
                <p className="text-xs text-slate-600 font-medium">
                  {onCheckoutPayment
                    ? 'Hệ thống sẽ trả phòng tự động sau khi VNPAY xác nhận thanh toán thành công.'
                    : 'Liên kết thanh toán VNPAY đã sẵn sàng.'}
                </p>
                <a
                  href={vnPayUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 bg-blue-600 text-white font-bold text-sm rounded-xl hover:bg-blue-700 transition-colors shadow-sm"
                >
                  <CreditCard className="w-4 h-4" /> Mở Cổng Thanh Toán VNPAY
                </a>
              </div>
            ) : (
              <div className="py-6 text-center text-slate-400 text-xs">
                {isSubmitting ? 'Đang tạo liên kết thanh toán...' :
                  <Button type="button" variant="outline" onClick={() => void handleGenerateVnPay()}>Tạo lại liên kết</Button>}
              </div>
            )}

            <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100">
              <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
                Đóng
              </Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};
