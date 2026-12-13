import React, { useState } from 'react';
import { usePermission } from '../../../hooks/usePermission';
import { Modal } from '../../../components/ui/Modal';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { bookingApi } from '../services/bookingApi';
import type { BookingDetailResponse } from '../types/booking.types';
import { formatCurrency } from '../../../utils/formatCurrency';
import { formatDate } from '../../../utils/formatDate';
import {
  Search,
  CalendarCheck,
  Phone,
  BedDouble,
  CheckCircle2,
  AlertCircle,
  QrCode,
  Printer,
} from 'lucide-react';

interface BookingLookupModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BookingLookupModal: React.FC<BookingLookupModalProps> = ({ isOpen, onClose }) => {
  const { can } = usePermission();
  const [bookingCode, setBookingCode] = useState('');
  const [phone, setPhone] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [booking, setBooking] = useState<BookingDetailResponse | null>(null);

  if (!can('bookings')) return <Modal isOpen={isOpen} onClose={onClose} title="Hỗ trợ đặt phòng"><p className="text-sm text-slate-600">Tra cứu trực tuyến theo tài khoản chưa sẵn sàng. Vui lòng liên hệ lễ tân và cung cấp mã đặt phòng để được hỗ trợ.</p><Button className="mt-4" onClick={onClose}>Đóng</Button></Modal>;

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingCode.trim()) {
      setError('Vui lòng nhập mã đặt phòng (ví dụ: BK10001).');
      return;
    }
    if (!phone.trim()) {
      setError('Vui lòng nhập số điện thoại đã dùng khi đặt phòng để bảo mật danh tính.');
      return;
    }

    setIsLoading(true);
    setError('');
    setBooking(null);

    try {
      const res = await bookingApi.getBookingByCode(bookingCode.trim());
      if (res.success && res.data) {
        // Đối soát bảo mật 2 yếu tố: Mã đặt phòng + Số điện thoại
        const guestPhone = res.data.customerPhone || res.data.guestPhone || '';
        const cleanPhone = phone.trim().replace(/\s+/g, '');
        if (!guestPhone || !guestPhone.includes(cleanPhone)) {
          setError('Mã đặt phòng hoặc Số điện thoại không trùng khớp với hồ sơ lưu trữ.');
          return;
        }
        setBooking(res.data);
      } else {
        setError('Mã đặt phòng hoặc Số điện thoại không tồn tại trong hệ thống.');
      }
    } catch {
      setError('Mã đặt phòng hoặc Số điện thoại không tồn tại trong hệ thống.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setBooking(null);
    setBookingCode('');
    setPhone('');
    setError('');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Tra Cứu Thông Tin Đơn Đặt Phòng"
      maxWidth="lg"
    >
      <div className="space-y-6">
        {/* Form tra cứu */}
        {!booking && (
          <form onSubmit={handleSearch} className="space-y-4">
            <p className="text-xs text-slate-500 leading-relaxed">
              Quý khách vui lòng nhập <strong>Mã đặt phòng</strong> (đã được cấp khi hoàn tất đặt phòng hoặc nhận qua SMS/Email) để kiểm tra tình trạng xác nhận và thông tin kỳ nghỉ.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Mã đặt phòng"
                placeholder="Ví dụ: BK10001"
                leftIcon={<CalendarCheck className="w-4 h-4 text-blue-600" />}
                value={bookingCode}
                onChange={(e) => setBookingCode(e.target.value.toUpperCase())}
                className="font-mono uppercase font-bold text-slate-900"
                required
              />

              <Input
                label="Số điện thoại liên hệ"
                placeholder="Số điện thoại khi đặt phòng..."
                leftIcon={<Phone className="w-4 h-4 text-slate-400" />}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="font-mono text-slate-900"
                required
              />
            </div>

            {error && (
              <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2 animate-fadeIn">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{error}</span>
              </div>
            )}

            <div className="pt-2 flex justify-end gap-2">
              <Button type="button" variant="outline" size="md" onClick={onClose}>
                Đóng
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isLoading}
                className="font-bold shadow-sm"
              >
                <Search className="w-4 h-4 mr-1.5" /> Tra cứu ngay
              </Button>
            </div>
          </form>
        )}

        {/* Kết quả hiển thị phiếu đặt phòng */}
        {booking && (
          <div className="space-y-5 animate-fadeIn">
            {/* Banner trạng thái */}
            <div className="p-4 bg-emerald-50 border border-emerald-200/80 rounded-2xl flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-emerald-950">
                    Đơn Đặt Phòng: <span className="font-mono text-blue-700">{booking.bookingCode}</span>
                  </h4>
                  <p className="text-xs text-emerald-700 mt-0.5">
                    Hệ thống đã xác thực đơn đặt phòng của quý khách thành công.
                  </p>
                </div>
              </div>
              <StatusBadge status={booking.status} domain="booking" />
            </div>

            {booking.checkInNotice && <p className="booking-notice text-sm" role="status">{booking.checkInNotice}</p>}
            {/* Chi tiết đơn */}
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-slate-200">
                <div>
                  <span className="text-slate-400 block font-medium">Họ tên khách hàng</span>
                  <span className="text-sm font-bold text-slate-800">
                    {booking.customerName || booking.guestName || 'Khách nghỉ dưỡng'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Số điện thoại</span>
                  <span className="text-sm font-mono font-bold text-slate-800">
                    {booking.customerPhone || booking.guestPhone || 'Chưa cung cấp'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-4 border-b border-slate-200">
                <div>
                  <span className="text-slate-400 block font-medium">Hạng phòng nghỉ</span>
                  <span className="text-sm font-bold text-blue-700 flex items-center gap-1.5 mt-0.5">
                    <BedDouble className="w-4 h-4 text-blue-600" />
                    {booking.roomTypeName}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Ngày nhận phòng (Check-in)</span>
                  <span className="text-sm font-bold text-slate-800 mt-0.5 block">
                    {formatDate(booking.checkInDate)} (từ 14:00)
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Ngày trả phòng (Check-out)</span>
                  <span className="text-sm font-bold text-slate-800 mt-0.5 block">
                    {formatDate(booking.checkOutDate)} (trước 12:00)
                  </span>
                </div>
              </div>

              {/* Chi phí & Cọc */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                <div>
                  <span className="text-slate-400 block font-medium">Tổng chi phí dự kiến</span>
                  <span className="text-lg font-black text-slate-900">
                    {formatCurrency(booking.totalAmount)}
                  </span>
                </div>

                <div className="sm:text-right">
                  <span className="text-slate-400 block font-medium">Tiền đặt cọc đã thanh toán</span>
                  <span className="text-base font-black text-emerald-600">
                    {formatCurrency(booking.depositAmount || 0)}
                  </span>
                </div>
              </div>
            </div>

            {/* Hướng dẫn nhận phòng */}
            <div className="p-4 bg-blue-50/60 border border-blue-200/60 rounded-2xl flex items-start gap-3">
              <QrCode className="w-6 h-6 text-blue-600 shrink-0 mt-0.5" />
              <div className="text-xs text-blue-900 leading-relaxed">
                <strong>Thủ tục tại quầy Lễ tân:</strong> Quý khách chỉ cần cung cấp mã <strong>{booking.bookingCode}</strong> hoặc số điện thoại kèm theo CCCD/Hộ chiếu khi đến sảnh lễ tân để làm thủ tục nhận chìa khóa phòng nhanh chóng trong 1 phút.
              </div>
            </div>

            {/* Nút thao tác */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => window.print()}
                className="font-semibold"
              >
                <Printer className="w-4 h-4 mr-1.5" /> In phiếu xác nhận
              </Button>

              <div className="flex items-center gap-2">
                <Button type="button" variant="outline" size="sm" onClick={handleReset}>
                  Tra cứu đơn khác
                </Button>
                <Button type="button" variant="primary" size="sm" onClick={onClose}>
                  Hoàn tất
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};
