import React, { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useCheckInExpired } from './useCheckInExpired';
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
  const client = useQueryClient();
  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    if (!isOpen || !booking) return;
    const refresh = () => setNowMs(Date.now());
    const first = window.setTimeout(refresh, 0);
    const timer = window.setInterval(refresh, 1000);
    return () => { window.clearTimeout(first); window.clearInterval(timer); };
  }, [isOpen, booking]);

  const expired = useCheckInExpired(booking, isOpen);
  if (!booking) return null;

  if (expired) return (
    <Modal isOpen={isOpen} onClose={onClose} title="Đã quá hạn nhận phòng" maxWidth="md">
      <p>Đơn {booking.bookingCode} đã quá hạn nhận phòng. Khoản đã thanh toán không được hoàn lại.</p>
    </Modal>
  );

  const paidAmount = Number(booking.paidAmount ?? 0);
  const cutoff = Date.parse(booking.freeCancellationUntil ?? '');
  const late = nowMs > cutoff;
  const fee = late ? Math.min(paidAmount, Number(booking.lateCancellationFee)) : 0;
  const expectedWalletRefund = Math.max(0, paidAmount - fee);
  const ready = Number.isFinite(cutoff) && Number.isFinite(expectedWalletRefund);
  const cutoffText = ready ? new Date(cutoff).toLocaleString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric',
  }) : '';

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
          ? await bookingApi.cancelMyBooking(bookingId, reason.trim(), expectedWalletRefund)
          : await bookingApi.cancelBooking(bookingId, reason.trim(), expectedWalletRefund);
      if (res.success) {
        void client.invalidateQueries({ queryKey: ['myBookings'] });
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
        {/* Dự kiến hoàn tiền tự động vào Ví Resort */}
        {!ready ? (
          <p role="alert">Chưa xác định được số tiền hoàn. Vui lòng tải lại đơn trước khi hủy.</p>
        ) : paidAmount > 0 ? (
          <div aria-live="polite" className={`rounded-xl border p-4 text-sm space-y-2 ${late
            ? 'bg-amber-50 border-amber-300 text-amber-950' : 'bg-emerald-50 border-emerald-300 text-emerald-950'}`}>
            <p className="flex items-center gap-2 font-bold"><Wallet size={18} /> Hoàn vào Ví Resort</p>
            <p>Hủy chậm nhất lúc {cutoffText} (giờ Việt Nam) được hoàn đủ. Sau mốc này, phí hủy bằng 30% giá một đêm của các phòng trong đơn.</p>
            <div className="flex justify-between"><span>Đã thanh toán</span><strong>{formatCurrency(paidAmount)}</strong></div>
            <div className="flex justify-between"><span>Phí hủy giữ lại</span><strong>{formatCurrency(fee)}</strong></div>
            <div className="flex justify-between border-t pt-2"><span>Số tiền được hoàn</span><strong>{formatCurrency(expectedWalletRefund)}</strong></div>
          </div>
        ) : (
          <p className="flex gap-2 text-sm"><ShieldAlert size={18} /> Đơn chưa thanh toán nên không phát sinh khoản hoàn tiền.</p>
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
          <Button type="submit" variant="danger" disabled={!ready} isLoading={isSubmitting}>
            Xác nhận Hủy Đơn
          </Button>
        </div>
      </form>
    </Modal>
  );
};
