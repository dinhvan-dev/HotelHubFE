import React, { useState } from 'react';
import { Modal } from '../../../components/ui/Modal';
import { Button } from '../../../components/ui/Button';
import { bookingApi } from '../services/bookingApi';
import type { BookingResponse, BookingDetailResponse } from '../types/booking.types';
import { formatCurrency } from '../../../utils/formatCurrency';
import { AlertTriangle, ShieldAlert, Wallet } from 'lucide-react';

interface CancelBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: BookingResponse | BookingDetailResponse | null;
  onSuccess: (updatedBooking?: BookingDetailResponse) => void;
  mode?: 'staff' | 'guest';
}

export const CancelBookingModal: React.FC<CancelBookingModalProps> = ({
  isOpen,
  onClose,
  booking,
  onSuccess,
  mode = 'staff',
}) => {
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [nowMs] = useState(() => Date.now());

  if (!booking) return null;

  const paidAmount = Number(booking.paidAmount ?? 0);
  const checkInCutoffMs = booking.checkInDate
    ? Date.parse(`${String(booking.checkInDate).slice(0, 10)}T14:00:00+07:00`)
    : Number.NaN;
  const hoursUntilCheckIn = Number.isFinite(checkInCutoffMs)
    ? (checkInCutoffMs - nowMs) / (1000 * 60 * 60)
    : 48;
  const refundRate = hoursUntilCheckIn >= 24 ? 1 : 0.5;
  const expectedWalletRefund = paidAmount > 0 ? Math.round(paidAmount * refundRate) : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) {
      setError('Vui lòng nhập lý do cụ thể để hủy đơn đặt phòng.');
      return;
    }
    if (reason.trim().length < 5) {
      setError('Lý do hủy đơn cần tối thiểu 5 ký tự.');
      return;
    }

    setIsSubmitting(true);
    setError('');
    try {
      const bookingId = booking.id || booking.bookingId || '';
      const res =
        mode === 'guest'
          ? await bookingApi.cancelMyBooking(bookingId, reason.trim())
          : await bookingApi.cancelBooking(bookingId, reason.trim());
      if (res.success) {
        setReason('');
        onSuccess(res.data);
        onClose();
      } else {
        setError(res.message || 'Không thể hủy đơn đặt phòng. Vui lòng thử lại!');
      }
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || 'Đã có lỗi xảy ra trong quá trình hủy đơn phòng.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Xác Nhận Hủy Đơn #${booking.bookingCode}`}
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Dự kiến hoàn tiền tự động vào Ví HotelHub */}
        {paidAmount > 0 ? (
          <div
            className={`p-4 rounded-xl border flex items-start gap-3 text-xs ${
              refundRate === 1
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : 'bg-amber-50 border-amber-300 text-amber-900'
            }`}
          >
            <Wallet
              className={`w-5 h-5 shrink-0 mt-0.5 ${
                refundRate === 1 ? 'text-emerald-600' : 'text-amber-600'
              }`}
            />
            <div className="space-y-1">
              <p className="font-bold">
                Hoàn tiền tự động vào Ví HotelHub ({refundRate === 1 ? '100%' : '50%'}):
              </p>
              <p>
                Đơn đã thanh toán <strong>{formatCurrency(paidAmount)}</strong>.{' '}
                {refundRate === 1 ? (
                  <>
                    Do hủy trước 14:00 ngày nhận phòng từ 24 giờ trở lên, hệ thống sẽ hoàn ngay{' '}
                    <strong>{formatCurrency(expectedWalletRefund)}</strong> vào Ví HotelHub của khách.
                  </>
                ) : (
                  <>
                    Do hủy sát giờ nhận phòng (dưới 24 giờ), hệ thống sẽ hoàn ngay 50% tương đương{' '}
                    <strong>{formatCurrency(expectedWalletRefund)}</strong> vào Ví HotelHub của khách.
                  </>
                )}
              </p>
            </div>
          </div>
        ) : (
          <div className="p-4 bg-amber-50 border border-amber-300 rounded-xl flex items-start gap-3 text-amber-900 text-xs">
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold">Lưu ý khi hủy đơn đặt phòng:</p>
              <p className="text-amber-800">
                Khi xác nhận hủy, phòng sẽ được giải phóng ngay cho hệ thống. Đơn này chưa ghi nhận khoản tiền thực nộp nên không phát sinh giao dịch hoàn tiền vào Ví.
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            Lý do hủy đơn đặt phòng <span className="text-rose-500">*</span>
          </label>
          <textarea
            rows={3}
            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 bg-slate-50 focus:bg-white transition-colors"
            placeholder="Ví dụ: Thay đổi lịch công tác, đổi ngày lưu trú..."
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              if (error) setError('');
            }}
            required
          />
        </div>

        <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100">
          <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Quay lại
          </Button>
          <Button type="submit" variant="danger" isLoading={isSubmitting}>
            Xác nhận Hủy Đơn
          </Button>
        </div>
      </form>
    </Modal>
  );
};
