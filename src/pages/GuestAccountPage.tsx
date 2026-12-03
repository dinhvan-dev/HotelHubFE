import React, { useState } from 'react';
import { AccountSettings } from '../features/auth/components/AccountSettings';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { http } from '../services';
import { bookingApi } from '../features/booking/services/bookingApi';
import { billingApi } from '../features/billing/services/billingApi';
import { GuestWalletCard } from '../features/billing/components/GuestWalletCard';
import { guestApi } from '../features/guest/services/guestApi';
import { BookingDetailModal } from '../features/booking/components/BookingDetailModal';
import { CancelBookingModal } from '../features/booking/components/CancelBookingModal';
import { StatusBadge } from '../components/common/StatusBadge';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import type { UserResponse } from '../features/auth/types/auth.types';
import type {
  BookingResponse,
  BookingDetailResponse,
} from '../features/booking/types/booking.types';
import type { BookingStatusType } from '../features/booking/constants/bookingStatus';
import { useAuthStore, selectCurrentUser } from '../stores';
import { useDocumentTitle } from '../hooks';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDate } from '../utils/formatDate';
import { Button } from '../components/ui/Button';
import {
  User,
  Mail,
  Phone,
  Crown,
  Sparkles,
  CalendarCheck,
  LogOut,
  BedDouble,
  ArrowRight,
  Gift,
  ShieldCheck,
  Eye,
  XCircle,
  CreditCard,
  RefreshCw,
} from 'lucide-react';

export const GuestAccountPage: React.FC = () => {
  useDocumentTitle('Tài Khoản Của Tôi - HotelHub PMS');
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const currentUser = useAuthStore(selectCurrentUser);
  const logout = useAuthStore((state) => state.logout);

  const [statusFilter, setStatusFilter] = useState<BookingStatusType | 'ALL'>('ALL');
  const [selectedBooking, setSelectedBooking] = useState<BookingDetailResponse | null>(null);
  const [cancelTarget, setCancelTarget] = useState<BookingResponse | null>(null);
  const [payingCode, setPayingCode] = useState<string | null>(null);
  const [actionError, setActionError] = useState('');
  const [refundNotice, setRefundNotice] = useState('');

  const profileQuery = useQuery({
    queryKey: ['myProfile'],
    queryFn: async () => {
      try {
        const response = await http.get<UserResponse>('/api/users/me');
        if (response.success && response.data) return response.data;
      } catch {
        // Fallback to locally stored user info
      }
      return null;
    },
    retry: false,
  });

  const guestProfileQuery = useQuery({
    queryKey: ['myGuestProfile', currentUser?.id],
    queryFn: () => guestApi.getMyGuestProfile(),
    retry: false,
  });

  const myBookingsQuery = useQuery({
    queryKey: ['myBookings', statusFilter],
    queryFn: () =>
      bookingApi.getMyBookings({
        page: 0,
        size: 30,
        status: statusFilter === 'ALL' ? undefined : statusFilter,
      }),
  });

  const myBookings = myBookingsQuery.data?.data?.items || [];
  const guestProfile = guestProfileQuery.data?.data;

  const userData = profileQuery.data || {
    fullName: currentUser?.fullName || 'Khách lưu trú',
    username: currentUser?.username || 'guest',
    email: currentUser?.email || 'Chưa cập nhật email',
    phoneNumber: currentUser?.phoneNumber || currentUser?.phone || 'Chưa cập nhật SĐT',
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleViewDetail = async (b: BookingResponse) => {
    setActionError('');
    try {
      const detailRes = await bookingApi.getMyBookingById(b.id);
      setSelectedBooking(detailRes.data || (b as BookingDetailResponse));
    } catch {
      setSelectedBooking(b as BookingDetailResponse);
    }
  };

  const handlePayDeposit = async (bookingCode: string) => {
    setActionError('');
    setPayingCode(bookingCode);
    try {
      const vnpayRes = await billingApi.createVnPayUrl({
        bookingCode,
        paymentType: 'DEPOSIT',
      });
      if (vnpayRes.data?.paymentUrl) {
        window.location.replace(vnpayRes.data.paymentUrl);
      } else {
        setActionError('Không tạo được liên kết thanh toán VNPAY. Vui lòng thử lại.');
      }
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setActionError(msg || 'Không thể khởi tạo thanh toán VNPAY cho đơn này.');
    } finally {
      setPayingCode(null);
    }
  };

  return (
    <div className="guest-account max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      {/* 1. Header Hồ Sơ Thành Viên */}
      <div className="bg-[var(--bg-dark)] text-white rounded-sm p-6 sm:p-10">

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-sm bg-[var(--accent-soft)] text-slate-950 font-semibold text-2xl sm:text-3xl flex items-center justify-center shrink-0">
              {(userData.fullName || 'G')[0].toUpperCase()}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight">{userData.fullName}</h1>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-xs font-black flex items-center gap-1 shadow-xs">
                  <Crown className="w-3.5 h-3.5 fill-current" />
                  {guestProfile?.vip ? 'KHÁCH HÀNG VIP' : 'KHÁCH HÀNG'}
                </span>
              </div>
              <p className="text-slate-300 text-xs sm:text-sm mt-1 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                Thành viên HotelHub PMS
                {guestProfile ? ` · ${guestProfile.totalStays ?? 0} lượt lưu trú` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="text-white border-white/30 hover:bg-white/10 font-bold text-xs"
            >
              <LogOut className="w-4 h-4 mr-1.5" /> Đăng xuất
            </Button>
          </div>
        </div>
      </div>

      {/* 2. Khung Nội Dung 2 Cột */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cột trái: Ví HotelHub + Đơn đặt phòng của tôi + Thông tin cá nhân */}
        <div className="lg:col-span-2 space-y-6">
          <GuestWalletCard />

          {/* Danh sách đơn đặt phòng của tôi */}
          <section className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                  <CalendarCheck className="w-5 h-5 text-blue-600" />
                  Đơn Đặt Phòng Của Tôi
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Theo dõi trạng thái giữ phòng, thanh toán cọc VNPAY hoặc hủy đơn trực tiếp
                </p>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as BookingStatusType | 'ALL')}
                  className="px-3 py-1.5 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="ALL">Tất cả trạng thái</option>
                  <option value="PENDING">Chờ thanh toán cọc</option>
                  <option value="CONFIRMED">Đã xác nhận</option>
                  <option value="CHECKED_IN">Đang lưu trú</option>
                  <option value="CHECKED_OUT">Đã trả phòng</option>
                  <option value="CANCELLED">Đã hủy</option>
                </select>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => myBookingsQuery.refetch()}
                  isLoading={myBookingsQuery.isRefetching}
                  title="Làm mới"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>

            {refundNotice && (
              <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-xl flex items-center justify-between gap-3">
                <span>{refundNotice}</span>
                <button
                  type="button"
                  onClick={() => setRefundNotice('')}
                  className="text-emerald-700 hover:underline shrink-0"
                >
                  Đóng
                </button>
              </div>
            )}

            {actionError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-xl">
                {actionError}
              </div>
            )}

            {myBookingsQuery.isLoading ? (
              <LoadingSpinner text="Đang tải danh sách đơn đặt phòng của bạn..." />
            ) : myBookings.length === 0 ? (
              <div className="p-8 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-center space-y-3">
                <BedDouble className="w-10 h-10 text-slate-300 mx-auto" />
                <div>
                  <p className="font-bold text-slate-700 text-sm">Bạn chưa có đơn đặt phòng nào</p>
                  <p className="text-xs text-slate-500 mt-1">
                    Khám phá các Hạng phòng & Loại phòng trống để đặt kỳ lưu trú tiếp theo.
                  </p>
                </div>
                <Link to="/booking">
                  <Button variant="primary" size="sm" className="font-bold">
                    Đặt phòng ngay <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {myBookings.map((b) => {
                  const canCancel = b.status === 'PENDING' || b.status === 'CONFIRMED';
                  const canPayVnPay = b.status === 'PENDING';

                  return (
                    <div
                      key={b.id}
                      className="p-4 rounded-2xl border border-slate-200/90 hover:border-blue-300 transition-all bg-slate-50/40 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono font-black text-blue-700 text-sm">
                            {b.bookingCode}
                          </span>
                          <StatusBadge status={b.status} domain="booking" />
                        </div>
                        <span className="text-xs text-slate-500 font-medium">
                          {formatDate(b.checkInDate)} ➔ {formatDate(b.checkOutDate)}{' '}
                          {b.totalNights ? `(${b.totalNights} đêm)` : ''}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700">
                        <div>
                          <p className="font-bold text-slate-900">
                            {b.roomTypeName || `${b.totalRooms || 1} phòng`}
                          </p>
                          <p className="text-slate-500 mt-0.5">
                            {b.roomNumber
                              ? b.status === 'CHECKED_IN' || b.status === 'CHECKED_OUT'
                                ? `Phòng lưu trú: Phòng ${b.roomNumber}`
                                : `Phòng đã đặt: Phòng ${b.roomNumber}`
                              : 'Số phòng vật lý sẽ được tự động phân bổ khi Check-in'}
                          </p>
                        </div>

                        <div className="text-right">
                          <p className="font-black text-slate-900 text-sm">
                            {formatCurrency(b.totalAmount)}
                          </p>
                          {b.depositAmount > 0 && (
                            <p className="text-[11px] text-blue-700">
                              Cọc quy định: {formatCurrency(b.depositAmount)}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="pt-2.5 border-t border-slate-200/70 flex flex-wrap items-center justify-end gap-2">
                        {canPayVnPay && (
                          <Button
                            size="sm"
                            variant="primary"
                            isLoading={payingCode === b.bookingCode}
                            onClick={() => handlePayDeposit(b.bookingCode)}
                            className="text-xs font-bold"
                          >
                            <CreditCard className="w-3.5 h-3.5 mr-1" /> Thanh toán cọc VNPAY
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => handleViewDetail(b)}
                          className="text-xs font-bold"
                        >
                          <Eye className="w-3.5 h-3.5 mr-1" /> Chi tiết
                        </Button>
                        {canCancel && (
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => setCancelTarget(b)}
                            className="text-xs font-bold"
                          >
                            <XCircle className="w-3.5 h-3.5 mr-1" /> Hủy đơn
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <AccountSettings
            key={profileQuery.data ? 'loaded' : 'local'}
            fullName={userData.fullName}
            phoneNumber={profileQuery.data?.phoneNumber || currentUser?.phoneNumber || currentUser?.phone || ''}
          />

          <section className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-black text-slate-900">Thông Tin Cá Nhân</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Dữ liệu dùng để làm thủ tục nhận phòng và liên hệ xác nhận đặt cọc
                </p>
              </div>
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Họ và tên
                </span>
                <span className="text-sm font-black text-slate-800 flex items-center gap-2">
                  <User className="w-4 h-4 text-blue-600" /> {userData.fullName}
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Tên tài khoản
                </span>
                <span className="text-sm font-mono font-bold text-slate-800">
                  @{userData.username}
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Địa chỉ Email
                </span>
                <span className="text-sm font-medium text-slate-800 flex items-center gap-2 truncate">
                  <Mail className="w-4 h-4 text-blue-600 shrink-0" /> {userData.email}
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Số điện thoại
                </span>
                <span className="text-sm font-mono font-bold text-slate-800 flex items-center gap-2">
                  <Phone className="w-4 h-4 text-blue-600" /> {userData.phoneNumber}
                </span>
              </div>
            </div>
          </section>
        </div>

        {/* Cột phải: Đặc quyền thành viên & Lối tắt đặt phòng mới */}
        <div className="space-y-6">
          <section className="bg-[var(--bg-secondary)] rounded-lg border border-slate-200 p-6 sm:p-7 space-y-4">
            <div className="flex items-center gap-2.5 text-amber-900 font-bold">
              <Gift className="w-5 h-5 text-amber-600" />
              <h3 className="text-base font-black">Đặc Quyền Thành Viên HotelHub</h3>
            </div>

            <ul className="space-y-3 text-xs text-slate-700">
              <li className="flex items-start gap-2">
                <span className="text-emerald-600 font-bold shrink-0">✓</span>
                <span><strong>Tự động xếp phòng ưu tiên</strong> theo sở thích tầng cao/thấp, yên tĩnh và gần nhau.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-600 font-bold shrink-0">✓</span>
                <span><strong>Lưu sẵn hồ sơ lưu trú</strong> giúp đặt phòng lần sau chỉ mất vài giây.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-600 font-bold shrink-0">✓</span>
                <span>Thanh toán linh hoạt qua <strong>Ví HotelHub</strong>, cổng <strong>VNPAY</strong> hoặc tiền mặt tại quầy; tiền hoàn cọc khi hủy đơn được cộng tức thì vào Ví.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-600 font-bold shrink-0">✓</span>
                <span>Tích lũy lượt lưu trú tự động nâng hạng thành viên VIP.</span>
              </li>
            </ul>
          </section>

          <section className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-6 sm:p-7 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
              <BedDouble className="w-6 h-6" />
            </div>

            <div>
              <h3 className="font-black text-base text-slate-900">Đặt Phòng Cho Chuyến Đi Mới</h3>
              <p className="text-xs text-slate-500 mt-1">
                Kiểm tra quỹ phòng trống thời gian thực theo từng Hạng phòng và Loại giường.
              </p>
            </div>

            <Link to="/booking" className="block">
              <Button variant="primary" size="md" className="w-full font-bold shadow-md shadow-blue-500/20">
                Tìm & Đặt Phòng Ngay <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </Link>
          </section>
        </div>
      </div>

      {/* Modal chi tiết đơn của khách */}
      <BookingDetailModal
        isOpen={Boolean(selectedBooking)}
        onClose={() => setSelectedBooking(null)}
        booking={selectedBooking}
        onCancelBooking={(booking) => {
          setSelectedBooking(null);
          setCancelTarget(booking);
        }}
      />

      {/* Modal hủy đơn của khách */}
      <CancelBookingModal
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        booking={cancelTarget}
        mode="guest"
        onSuccess={(updatedBooking) => {
          myBookingsQuery.refetch();
          void queryClient.invalidateQueries({ queryKey: ['myWallet'] });
          void queryClient.invalidateQueries({ queryKey: ['myWalletTransactions'] });
          const refunded = Number(updatedBooking?.refundedToWalletAmount ?? 0);
          if (refunded > 0) {
            setRefundNotice(
              `Đã hủy đơn #${updatedBooking?.bookingCode ?? ''} và tự động hoàn ${formatCurrency(refunded)} vào Ví HotelHub của bạn!`
            );
          } else {
            setRefundNotice(
              `Đã hủy đơn #${updatedBooking?.bookingCode ?? ''} thành công.`
            );
          }
        }}
      />
    </div>
  );
};
