import { CheckCircle2, Clock, DoorOpen, Info } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../../../components/ui/Button';
import { formatCurrency } from '../../../utils/formatCurrency';
import { formatRoomViewLabel } from '../../../constants/roomView';
import { BookingStatus, BOOKING_STATUS_LABELS } from '../constants/bookingStatus';
import { displayStayDay } from '../stayDates';
import type { BookingDetailResponse } from '../types/booking.types';

export function BookingConfirmation({ booking, isStaff, paymentError, onRetry, onStartNew, busy }: {
  booking: BookingDetailResponse;
  isStaff: boolean;
  paymentError: string | null;
  onRetry?: () => void;
  onStartNew: () => void;
  busy?: boolean;
}) {
  const confirmed = booking.status === BookingStatus.CONFIRMED;
  const pending = booking.status === BookingStatus.PENDING;
  const Icon = confirmed ? CheckCircle2 : pending ? Clock : Info;
  return (
    <section className="booking-panel booking-confirmation" aria-labelledby="confirmation-title">
      <Icon size={32} className={confirmed ? 'booking-success' : 'booking-accent'} aria-hidden="true" />
      <h1 id="confirmation-title" tabIndex={-1}>{confirmed ? 'Đặt phòng đã xác nhận' : pending ? 'Đơn đang chờ xác nhận' : 'Trạng thái đặt phòng'}</h1>
      <p role="status">{BOOKING_STATUS_LABELS[booking.status] ?? 'Hãy kiểm tra trạng thái trong chi tiết đơn.'}</p>
      {booking.checkInNotice && <p className="booking-notice text-sm" role="status">{booking.checkInNotice}</p>}
      {paymentError && <p role="alert" className="booking-notice booking-error">{paymentError}</p>}
      <dl>
        <div><dt>Mã đặt phòng</dt><dd>{booking.bookingCode}</dd></div>
        {booking.roomNumber && (
          <div><dt>Phòng đã đặt</dt><dd>Phòng {booking.roomNumber}</dd></div>
        )}
        <div><dt>Nhận phòng dự kiến</dt><dd>{displayStayDay(booking.checkInDate)}{booking.expectedCheckInTime && ` · ${booking.expectedCheckInTime}`}</dd></div>
        <div><dt>Trả phòng dự kiến</dt><dd>{displayStayDay(booking.checkOutDate)}{booking.expectedCheckOutTime && ` · ${booking.expectedCheckOutTime}`}</dd></div>
        {booking.totalNights ? <div><dt>Số đêm</dt><dd>{booking.totalNights}</dd></div> : null}
        {booking.totalRooms ? <div><dt>Số phòng</dt><dd>{booking.totalRooms}</dd></div> : null}
        <div><dt>Tổng tiền</dt><dd>{formatCurrency(booking.totalAmount)}</dd></div>
        {Number(booking.paidAmount ?? 0) > 0 && (
          <div><dt>Đã thanh toán</dt><dd className="text-emerald-700">{formatCurrency(booking.paidAmount ?? 0)}</dd></div>
        )}
        {confirmed && Number(booking.paidAmount ?? 0) > 0 && booking.totalAmount - Number(booking.paidAmount ?? 0) > 0 && (
          <div><dt>Còn lại khi nhận/trả phòng</dt><dd>{formatCurrency(Math.max(0, booking.totalAmount - Number(booking.paidAmount ?? 0)))}</dd></div>
        )}
        {pending && booking.depositAmount > 0 && <div><dt>Tiền cọc</dt><dd>{formatCurrency(booking.depositAmount)}</dd></div>}
      </dl>
      {booking.items?.length ? (
        <ul className="booking-confirmation__rooms">
          {booking.items.map((item, index) => {
            const viewLabel = formatRoomViewLabel(item.roomViewType);
            return (
              <li key={item.bookingItemId ?? item.id ?? index} className="items-center">
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <strong>{item.roomTypeName}</strong>
                    {item.roomNumber && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-mono font-bold">
                        <DoorOpen size={12} aria-hidden="true" /> Phòng {item.roomNumber}
                        {item.roomFloor != null ? ` · T${item.roomFloor}` : ''}
                        {viewLabel ? ` · ${viewLabel}` : ''}
                      </span>
                    )}
                  </div>
                </div>
                <span className="text-sm text-slate-600 shrink-0">
                  {item.adults} người lớn{item.children > 0 ? ` · ${item.children} trẻ em` : ''}
                </span>
              </li>
            );
          })}
        </ul>
      ) : booking.roomTypeName && <p>{booking.roomTypeName}</p>}
      <div className="booking-confirmation__actions">
        {pending && onRetry && <Button type="button" isLoading={busy} onClick={onRetry}>Mở cổng thanh toán VNPAY</Button>}
        <Link className="ds-button ds-button--outline" to={isStaff ? '/dashboard/bookings' : '/account'}>{isStaff ? 'Danh sách đặt phòng' : 'Xem đơn của tôi'}</Link>
        {!pending && <button className="text-link" type="button" onClick={onStartNew}>Tìm phòng khác</button>}
        <Link className="text-link" to="/">Về trang chủ</Link>
      </div>
    </section>
  );
}
