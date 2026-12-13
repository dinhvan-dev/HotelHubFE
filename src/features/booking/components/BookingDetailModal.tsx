import React from 'react';
import { NoShowAction } from './NoShowAction';
import { useCheckInExpired } from './useCheckInExpired';
import { Modal } from '../../../components/ui/Modal';
import { Button } from '../../../components/ui/Button';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { formatCurrency } from '../../../utils/formatCurrency';
import { formatDate } from '../../../utils/formatDate';
import { formatRoomViewLabel } from '../../../constants/roomView';
import type { BookingDetailResponse } from '../types/booking.types';
import {
  Calendar,
  User,
  Phone,
  Mail,
  BedDouble,
  DollarSign,
  FileText,
  AlertTriangle,
  Building,
} from 'lucide-react';

interface BookingDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: BookingDetailResponse | null;
  onCancelBooking?: (booking: BookingDetailResponse) => void;
  onCheckIn?: (booking: BookingDetailResponse) => void;
}

export const BookingDetailModal: React.FC<BookingDetailModalProps> = ({
  isOpen,
  onClose,
  booking,
  onCancelBooking,
  onCheckIn,
}) => {
  const expired = useCheckInExpired(booking, isOpen);
  if (!booking) return null;

  const canCancel = !expired && (booking.status === 'PENDING' || booking.status === 'CONFIRMED');
  const canCheckIn = canCancel;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Chi Tiết Đơn Đặt Phòng #${booking.bookingCode}`}
      maxWidth="lg"
    >
      <div className="space-y-6">
        {/* 1. Header tóm tắt trạng thái & nguồn đặt */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-slate-50 border border-slate-200 rounded-2xl">
          <div className="flex items-center gap-3">
            <span className="font-mono font-black text-lg text-blue-700">
              {booking.bookingCode}
            </span>
            <StatusBadge status={booking.status} domain="booking" />
          </div>

          <div className="text-xs text-slate-500 flex items-center gap-2">
            <Building className="w-4 h-4 text-slate-400" />
            <span>Nguồn: <strong>{booking.sourceType || 'WEBSITE'}</strong></span>
          </div>
        </div>

        {booking.checkInNotice && (
          <p className="booking-notice text-sm" role="status">
            {expired && booking.status === 'CONFIRMED'
              ? 'Đã quá hạn nhận phòng. Đơn sẽ bị hủy và không hoàn tiền.'
              : booking.checkInNotice}
          </p>
        )}
        {/* 2. Thông tin khách lưu trú */}
        <div className="bg-white p-4 border border-slate-200 rounded-2xl space-y-3">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-blue-600" /> Thông tin khách hàng
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
            <div>
              <span className="text-slate-400 text-xs block">Họ và tên:</span>
              <strong className="text-slate-900 font-semibold">
                {booking.customerName || booking.guestName || 'Khách trực tuyến'}
              </strong>
            </div>

            <div>
              <span className="text-slate-400 text-xs block">Số điện thoại:</span>
              <span className="text-slate-700 font-medium flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                {booking.customerPhone || booking.guestPhone || 'Chưa cập nhật'}
              </span>
            </div>

            <div>
              <span className="text-slate-400 text-xs block">Email liên hệ:</span>
              <span className="text-slate-700 font-medium flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                {booking.guestEmail || 'N/A'}
              </span>
            </div>
          </div>
        </div>

        {/* 3. Chi tiết phòng & Lịch lưu trú */}
        <div className="bg-white p-4 border border-slate-200 rounded-2xl space-y-3">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <BedDouble className="w-3.5 h-3.5 text-blue-600" /> Chi tiết phòng & Lịch trình
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div>
              <span className="text-slate-400 text-xs block">Loại phòng:</span>
              <strong className="text-slate-900 font-semibold">
                {booking.roomTypeName || `${booking.items?.length || 1} phòng`}
              </strong>
            </div>

            <div>
              <span className="text-slate-400 text-xs block">Số phòng đã chọn / gán:</span>
              <strong className="text-blue-600 font-bold">
                {booking.roomNumber ? `Phòng ${booking.roomNumber}` : ['NO_SHOW', 'CANCELLED'].includes(booking.status) ? 'Chưa gán phòng' : 'Tự động phân bổ khi Check-in'}
              </strong>
            </div>

            <div>
              <span className="text-slate-400 text-xs block">Ngày nhận phòng (Check-in):</span>
              <span className="text-slate-800 font-medium flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                {formatDate(booking.checkInDate)} {booking.expectedCheckInTime ? `(Dự kiến ${booking.expectedCheckInTime})` : '(Từ 14:00)'}
              </span>
            </div>

            <div>
              <span className="text-slate-400 text-xs block">Ngày trả phòng (Check-out):</span>
              <span className="text-slate-800 font-medium flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                {formatDate(booking.checkOutDate)} {booking.expectedCheckOutTime ? `(Dự kiến ${booking.expectedCheckOutTime})` : '(Trước 12:00)'}
              </span>
            </div>
          </div>

          {/* Danh sách chi tiết từng phòng (hỗ trợ đơn nhiều phòng) */}
          {booking.items && booking.items.length > 0 && (
            <div className="pt-2.5 border-t border-slate-100 space-y-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Danh sách phòng trong đơn ({booking.items.length} phòng):
              </span>
              <div className="space-y-1.5">
                {booking.items.map((item, index) => (
                  <div
                    key={item.id || item.bookingItemId || index}
                    className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <strong className="text-slate-900">
                        Phòng #{index + 1}: {item.roomTypeName}
                      </strong>
                      <span className="text-slate-500 block">
                        {item.roomCategoryName ? `Hạng ${item.roomCategoryName} · ` : ''}
                        {item.bedConfiguration ? `${item.bedConfiguration} · ` : ''}
                        {item.adults} người lớn{item.children > 0 ? `, ${item.children} trẻ em` : ''}
                      </span>
                    </div>
                    <div className="text-right">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full font-bold text-[11px] ${
                          item.roomNumber
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-slate-200/70 text-slate-600'
                        }`}
                      >
                        {item.roomNumber
                          ? `Phòng ${item.roomNumber}${item.roomFloor != null ? ` · T${item.roomFloor}` : ''}${
                              formatRoomViewLabel(item.roomViewType)
                                ? ` · ${formatRoomViewLabel(item.roomViewType)}`
                                : ''
                            }`
                          : 'Chưa gán số phòng'}
                      </span>
                      <span className="block font-bold text-slate-800 mt-0.5">
                        {formatCurrency(item.subtotal)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Sở thích xếp phòng */}
          {((booking.floorPreference && booking.floorPreference !== 'ANY') ||
            Boolean(booking.viewPreference) ||
            booking.preferQuietRoom ||
            booking.preferAdjacentRooms) && (
            <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="font-bold text-slate-500 mr-1">Sở thích xếp phòng:</span>
              {booking.floorPreference === 'HIGH' && (
                <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 font-bold">
                  Ưu tiên tầng cao
                </span>
              )}
              {booking.floorPreference === 'LOW' && (
                <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 font-bold">
                  Ưu tiên tầng thấp
                </span>
              )}
              {formatRoomViewLabel(booking.viewPreference) && (
                <span className="px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200 font-bold">
                  Ưu tiên {formatRoomViewLabel(booking.viewPreference)}
                </span>
              )}
              {booking.preferQuietRoom && (
                <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 font-bold">
                  Phòng yên tĩnh
                </span>
              )}
              {booking.preferAdjacentRooms && (
                <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 font-bold">
                  Phòng gần nhau cùng tầng
                </span>
              )}
            </div>
          )}

          {booking.specialRequests && (
            <div className="pt-2 border-t border-slate-100 text-xs text-slate-600 flex items-start gap-1.5">
              <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
              <span>
                <strong>Yêu cầu đặc biệt:</strong> {booking.specialRequests}
              </span>
            </div>
          )}
        </div>

        {/* 4. Tài chính & Tiền cọc */}
        <div className="bg-white p-4 border border-slate-200 rounded-2xl space-y-3">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <DollarSign className="w-3.5 h-3.5 text-blue-600" /> Bảng kê tài chính
          </h4>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
              <span className="text-slate-400 text-xs block">Tổng tiền đơn:</span>
              <strong className="text-slate-900 font-black text-base">
                {formatCurrency(booking.totalAmount)}
              </strong>
            </div>

            <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
              <span className="text-slate-400 text-xs block">Tiền cọc quy định:</span>
              <strong className="text-blue-700 font-bold text-base">
                {formatCurrency(booking.depositAmount)}
              </strong>
            </div>

            <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
              <span className="text-slate-400 text-xs block">{booking.totalRefunded != null ? 'Số tiền giữ lại' : 'Đã thanh toán thực tế'}</span>
              <strong className="text-emerald-700 font-bold text-base">
                {formatCurrency(booking.paidAmount || 0)}
              </strong>
            </div>
          </div>
        </div>

        {booking.totalRefunded != null && (
          <p className="text-sm font-medium">Đã hoàn cho khách {formatCurrency(booking.totalRefunded)}</p>
        )}

        {/* 5. Cảnh báo lý do hủy (nếu đơn đã hủy) */}
        {booking.status === 'CANCELLED' && booking.cancelReason && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-800 space-y-1">
            <div className="font-bold flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              Đơn đặt phòng đã bị hủy:
            </div>
            <p className="pl-5 text-slate-700">{booking.cancelReason}</p>
          </div>
        )}

        {/* 6. Action buttons */}
        <div className="pt-2 flex flex-wrap items-center justify-end gap-3">
          {expired && <NoShowAction booking={booking} onDone={onClose} />}
          <Button variant="secondary" onClick={onClose}>
            Đóng
          </Button>

          {canCancel && onCancelBooking && (
            <Button
              variant="danger"
              onClick={() => {
                onClose();
                onCancelBooking(booking);
              }}
            >
              Hủy đơn đặt phòng
            </Button>
          )}

          {canCheckIn && onCheckIn && (
            <Button
              variant="primary"
              onClick={() => {
                onClose();
                onCheckIn(booking);
              }}
            >
              Tiến hành Check-in
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
};
