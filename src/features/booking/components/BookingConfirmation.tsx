import { CheckCircle2, Clock, Info } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../../../components/ui/Button';
import { formatCurrency } from '../../../utils/formatCurrency';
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
      {paymentError && <p role="alert" className="booking-notice booking-error">{paymentError}</p>}
      <dl>
        <div><dt>Mã đặt phòng</dt><dd>{booking.bookingCode}</dd></div>
        <div><dt>Nhận – trả phòng</dt><dd>{displayStayDay(booking.checkInDate)} – {displayStayDay(booking.checkOutDate)}</dd></div>
        {booking.totalNights ? <div><dt>Số đêm</dt><dd>{booking.totalNights}</dd></div> : null}
        {booking.totalRooms ? <div><dt>Số phòng</dt><dd>{booking.totalRooms}</dd></div> : null}
        <div><dt>Tổng tiền</dt><dd>{formatCurrency(booking.totalAmount)}</dd></div>
        {pending && booking.depositAmount > 0 && <div><dt>Tiền cọc</dt><dd>{formatCurrency(booking.depositAmount)}</dd></div>}
      </dl>
      {booking.items?.length ? <ul className="booking-confirmation__rooms">{booking.items.map((item, index) => <li key={item.bookingItemId ?? item.id ?? index}>
        <strong>{item.roomTypeName}</strong><span>{item.adults} người lớn{item.children > 0 ? ` · ${item.children} trẻ em` : ''}</span>
      </li>)}</ul> : booking.roomTypeName && <p>{booking.roomTypeName}</p>}
      <div className="booking-confirmation__actions">
        {pending && onRetry && <Button type="button" isLoading={busy} onClick={onRetry}>Mở cổng thanh toán VNPAY</Button>}
        <Link className="ds-button ds-button--outline" to={isStaff ? '/dashboard/bookings' : '/account'}>{isStaff ? 'Danh sách đặt phòng' : 'Xem đơn của tôi'}</Link>
        {!pending && <button className="text-link" type="button" onClick={onStartNew}>Tìm phòng khác</button>}
        <Link className="text-link" to="/">Về trang chủ</Link>
      </div>
    </section>
  );
}
