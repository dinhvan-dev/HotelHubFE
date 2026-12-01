import React, { useState } from 'react';
import { Modal } from '../../../components/ui/Modal';
import { Button } from '../../../components/ui/Button';
import { bookingApi } from '../services/bookingApi';
import type { BookingResponse, BookingDetailResponse } from '../types/booking.types';
import { AlertTriangle, ShieldAlert } from 'lucide-react';

interface CancelBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: BookingResponse | BookingDetailResponse | null;
  onSuccess: () => void;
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

  if (!booking) return null;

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
        onSuccess();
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
        {/* Cảnh báo chính sách hoàn cọc */}
        <div className="p-4 bg-amber-50 border border-amber-300 rounded-xl flex items-start gap-3 text-amber-900 text-xs">
          <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold">Lưu ý về chính sách hủy & hoàn cọc:</p>
            <p className="text-amber-800">
              Khi xác nhận hủy, số phòng sẽ được hoàn trả lại cho hệ thống để khách khác có thể đặt.
              Nếu đơn đã cọc và hủy sau thời hạn quy định, khoản tiền cọc sẽ được xử lý theo quy định của khách sạn.
            </p>
          </div>
        </div>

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
            placeholder="Ví dụ: Khách thay đổi lịch công tác, khách đặt nhầm ngày..."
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
