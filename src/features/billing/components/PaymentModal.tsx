import React, { useState } from 'react';
import { Modal } from '../../../components/ui/Modal';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { billingApi } from '../services/billingApi';
import { formatCurrency } from '../../../utils/formatCurrency';
import { CreditCard, QrCode, CheckCircle, AlertTriangle, Building, Wallet } from 'lucide-react';
import type { MoneyAmount } from '../../../types/api.types';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookingCode: string;
  balance: MoneyAmount;
  onSuccess: () => void;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  onClose,
  bookingCode,
  balance,
  onSuccess,
}) => {
  const [method, setMethod] = useState<'CASH' | 'WALLET' | 'VN_PAY'>('CASH');
  const [cashReceived, setCashReceived] = useState<number>(balance);
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [vnPayUrl, setVnPayUrl] = useState<string | null>(null);

  const changeToReturn = Math.max(0, cashReceived - balance);

  const handleCashSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cashReceived < balance) {
      setError('Số tiền khách đưa chưa đủ để tất toán số dư nợ còn lại.');
      return;
    }

    setIsSubmitting(true);
    setError('');
    try {
      const res = await billingApi.createPayment({
        bookingCode,
        amount: balance,
        paymentType: 'SETTLEMENT',
        paymentMethod: 'CASH',
        note: note.trim() || 'Thu tiền mặt tất toán hóa đơn tại quầy',
      });

      if (res.success) {
        onSuccess();
        onClose();
      } else {
        setError(res.message || 'Không thể ghi nhận thanh toán. Vui lòng thử lại!');
      }
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || 'Lỗi hệ thống khi ghi nhận thanh toán tiền mặt.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleWalletSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    try {
      const res = await billingApi.createPayment({
        bookingCode,
        amount: balance,
        paymentType: 'SETTLEMENT',
        paymentMethod: 'WALLET',
        note: note.trim() || 'Trừ Ví HotelHub tất toán hóa đơn tại quầy',
      });

      if (res.success) {
        onSuccess();
        onClose();
      } else {
        setError(res.message || 'Không thể trừ Ví HotelHub của khách.');
      }
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || 'Số dư Ví HotelHub của khách không đủ hoặc có lỗi xảy ra.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGenerateVnPay = async () => {
    setIsSubmitting(true);
    setError('');
    try {
      const res = await billingApi.createVnPayUrl({
        bookingCode,
        paymentType: 'FULL_PAYMENT',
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
      onClose={onClose}
      title={`Tất Toán Hóa Đơn #${bookingCode}`}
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
              onClick={() => {
                setMethod('CASH');
                setVnPayUrl(null);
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
              onClick={() => {
                setMethod('WALLET');
                setVnPayUrl(null);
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
          <form onSubmit={handleCashSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Tiền khách đưa (VND)"
                type="number"
                min={0}
                step={10000}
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
                <CheckCircle className="w-4 h-4 mr-1.5" /> Xác Nhận Thu Tiền
              </Button>
            </div>
          </form>
        )}

        {/* Thanh toán Ví HotelHub */}
        {method === 'WALLET' && (
          <form onSubmit={handleWalletSubmit} className="space-y-4">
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
                <Wallet className="w-4 h-4 mr-1.5" /> Trừ Ví & Tất Toán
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
                  Liên kết thanh toán VNPAY đã sẵn sàng. Bạn có thể mở trang thanh toán hoặc cho khách quét mã.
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
                {isSubmitting ? 'Đang tạo liên kết thanh toán...' : 'Chưa có liên kết VNPAY'}
              </div>
            )}

            <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100">
              <Button type="button" variant="secondary" onClick={onClose}>
                Đóng
              </Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};
