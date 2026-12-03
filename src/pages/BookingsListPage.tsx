import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { bookingApi } from '../features/booking/services/bookingApi';
import { BookingDetailModal } from '../features/booking/components/BookingDetailModal';
import { CancelBookingModal } from '../features/booking/components/CancelBookingModal';
import { CheckInModal } from '../features/frontoffice/components/CheckInModal';
import { WalkInBookingModal } from '../features/frontoffice/components/WalkInBookingModal';
import type { BookingResponse, BookingDetailResponse } from '../features/booking/types/booking.types';
import type { BookingStatusType } from '../features/booking/constants/bookingStatus';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { StatusBadge } from '../components/common/StatusBadge';
import { Button } from '../components/ui/Button';
import { useDocumentTitle } from '../hooks';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDate } from '../utils/formatDate';
import {
  CalendarCheck2,
  CheckCircle2,
  Search,
  Eye,
  XCircle,
  LogIn,
  Filter,
  Plus,
  RefreshCw,
} from 'lucide-react';

export const BookingsListPage: React.FC = () => {
  useDocumentTitle('Quản Lý Đơn Đặt Phòng');

  const queryClient = useQueryClient();

  const [keyword, setKeyword] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<BookingStatusType | 'ALL'>('ALL');
  const [selectedBooking, setSelectedBooking] = useState<BookingDetailResponse | null>(null);
  const [cancelTargetBooking, setCancelTargetBooking] = useState<BookingResponse | null>(null);
  const [checkInBookingCode, setCheckInBookingCode] = useState<string | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [isCounterModalOpen, setIsCounterModalOpen] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');

  const {
    data: res,
    isLoading,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: ['adminBookings', keyword, selectedStatus],
    queryFn: () =>
      bookingApi.getBookings({
        page: 0,
        size: 50,
        keyword: keyword.trim() || undefined,
        status: selectedStatus === 'ALL' ? undefined : selectedStatus,
      }),
  });

  const bookings = res?.data?.items || [];

  const handleOpenDetail = async (b: BookingResponse) => {
    try {
      const detailRes = await bookingApi.getBookingById(b.id);
      if (detailRes.success && detailRes.data) {
        setSelectedBooking(detailRes.data);
      } else {
        setSelectedBooking(b as BookingDetailResponse);
      }
    } catch {
      setSelectedBooking(b as BookingDetailResponse);
    }
    setIsDetailOpen(true);
  };

  const handleOpenCancel = (b: BookingResponse) => {
    setCancelTargetBooking(b);
    setIsCancelOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* 1. Header & Nút làm mới */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800">Quản Lý Đơn Đặt Phòng</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Theo dõi, tra cứu trạng thái và xử lý thủ tục cho các đơn đặt phòng
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setFeedbackMsg('');
              setIsCounterModalOpen(true);
            }}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Tạo đơn / Khách vãng lai
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => refetch()}
            isLoading={isRefetching}
          >
            <RefreshCw className={`w-4 h-4 mr-1.5 ${isRefetching ? 'animate-spin' : ''}`} />
            Làm mới
          </Button>
        </div>
      </div>

      {feedbackMsg && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-2xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{feedbackMsg}</span>
        </div>
      )}

      {/* 2. Bộ lọc tìm kiếm & Trạng thái */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Tìm theo mã đơn, họ tên, số điện thoại..."
            className="w-full pl-9 pr-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            className="w-full md:w-48 px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-700"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value as BookingStatusType | 'ALL')}
          >
            <option value="ALL">Tất cả trạng thái</option>
            <option value="PENDING">Chờ xác nhận / Cọc</option>
            <option value="CONFIRMED">Đã xác nhận</option>
            <option value="CHECKED_IN">Đang lưu trú</option>
            <option value="CHECKED_OUT">Đã trả phòng</option>
            <option value="CANCELLED">Đã hủy đơn</option>
          </select>
        </div>
      </div>

      {/* 3. Bảng danh sách đơn đặt phòng */}
      {isLoading ? (
        <LoadingSpinner text="Đang tải danh sách đặt phòng..." />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/80 text-slate-700 font-bold border-b border-slate-200 text-xs uppercase tracking-wider">
                <tr>
                  <th className="p-3.5">Mã Đơn</th>
                  <th className="p-3.5">Khách Hàng</th>
                  <th className="p-3.5">Hạng Phòng</th>
                  <th className="p-3.5">Thời Gian Lưu Trú</th>
                  <th className="p-3.5">Tổng Tiền</th>
                  <th className="p-3.5">Trạng Thái</th>
                  <th className="p-3.5 text-right">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3.5">
                      <span className="font-mono font-bold text-blue-600 block">
                        {b.bookingCode}
                      </span>
                      <span className="text-[11px] text-slate-400 block">
                        Nguồn: {b.sourceType || 'WEBSITE'}
                      </span>
                    </td>

                    <td className="p-3.5">
                      <div className="font-semibold text-slate-900">
                        {b.customerName || b.guestName || 'Khách trực tuyến'}
                      </div>
                      <div className="text-xs text-slate-500">{b.customerPhone || b.guestPhone}</div>
                    </td>

                    <td className="p-3.5">
                      <span className="font-medium text-slate-800">{b.roomTypeName}</span>
                      {b.roomNumber && (
                        <span className="text-xs text-blue-600 block font-semibold">
                          Phòng {b.roomNumber}
                        </span>
                      )}
                    </td>

                    <td className="p-3.5 text-slate-600 text-xs">
                      <div>
                        {formatDate(b.checkInDate)} ➔ {formatDate(b.checkOutDate)}
                      </div>
                      <span className="text-[11px] text-slate-400 font-medium">
                        {b.totalNights ? `(${b.totalNights} đêm)` : ''}
                      </span>
                    </td>

                    <td className="p-3.5">
                      <strong className="text-slate-900 font-bold">
                        {formatCurrency(b.totalAmount)}
                      </strong>
                      {b.depositAmount > 0 && (
                        <div className="text-[11px] text-emerald-600">
                          Cọc: {formatCurrency(b.depositAmount)}
                        </div>
                      )}
                    </td>

                    <td className="p-3.5">
                      <StatusBadge status={b.status} domain="booking" />
                    </td>

                    <td className="p-3.5 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => handleOpenDetail(b)}
                          className="p-1.5 rounded-lg text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                          title="Xem chi tiết đơn"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        {(b.status === 'CONFIRMED' || b.status === 'PENDING') && (
                          <button
                            type="button"
                            onClick={() => {
                              setFeedbackMsg('');
                              setCheckInBookingCode(b.bookingCode);
                            }}
                            className="p-1.5 rounded-lg text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer"
                            title="Làm thủ tục nhận phòng (Check-in)"
                          >
                            <LogIn className="w-4 h-4" />
                          </button>
                        )}

                        {(b.status === 'PENDING' || b.status === 'CONFIRMED') && (
                          <button
                            type="button"
                            onClick={() => handleOpenCancel(b)}
                            className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 transition-colors"
                            title="Hủy đơn đặt phòng"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}

                {bookings.length === 0 && (
                  <tr>
                    <td colSpan={7} className="p-12 text-center text-slate-400">
                      <CalendarCheck2 className="w-10 h-10 mx-auto mb-2 opacity-40 text-slate-400" />
                      <p className="font-semibold text-slate-600">Không tìm thấy đơn đặt phòng nào</p>
                      <p className="text-xs text-slate-400 mt-1">
                        Hãy thử thay đổi từ khóa tìm kiếm hoặc lọc theo trạng thái khác
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. Modal xem chi tiết */}
      <BookingDetailModal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        booking={selectedBooking}
        onCancelBooking={(booking) => {
          setCancelTargetBooking(booking);
          setIsCancelOpen(true);
        }}
        onCheckIn={(booking) => {
          setIsDetailOpen(false);
          setFeedbackMsg('');
          setCheckInBookingCode(booking.bookingCode);
        }}
      />

      {/* 5. Modal xác nhận hủy đơn */}
      <CancelBookingModal
        isOpen={isCancelOpen}
        onClose={() => setIsCancelOpen(false)}
        booking={cancelTargetBooking}
        onSuccess={() => {
          refetch();
          void queryClient.invalidateQueries({ queryKey: ['arrivals'] });
          void queryClient.invalidateQueries({ queryKey: ['floorPlan'] });
          setIsDetailOpen(false);
        }}
      />

      {/* 6. Modal Check-in trực tiếp cho đơn đã đặt trước */}
      {checkInBookingCode && (
        <CheckInModal
          key={checkInBookingCode}
          isOpen={true}
          onClose={() => setCheckInBookingCode(null)}
          room={null}
          initialBookingCode={checkInBookingCode}
          onSuccess={() => {
            setFeedbackMsg(`Đã hoàn tất Check-in đơn ${checkInBookingCode} thành công!`);
            setCheckInBookingCode(null);
            refetch();
            void queryClient.invalidateQueries({ queryKey: ['floorPlan'] });
            void queryClient.invalidateQueries({ queryKey: ['arrivals'] });
          }}
        />
      )}

      {/* 6. Modal tạo đơn đặt phòng tại quầy & khách vãng lai */}
      {isCounterModalOpen && (
        <WalkInBookingModal
          isOpen={true}
          defaultMode="walkin"
          onClose={() => setIsCounterModalOpen(false)}
          onSuccess={(created, checkedInImmediately) => {
            const roomText = created.roomNumber ? ` · Phòng ${created.roomNumber}` : '';
            setFeedbackMsg(
              checkedInImmediately
                ? `Đã tạo đơn ${created.bookingCode}${roomText} và hoàn tất Check-in cho khách vãng lai!`
                : `Đã tạo đơn đặt phòng tại quầy ${created.bookingCode}${roomText} thành công!`
            );
            refetch();
          }}
        />
      )}
    </div>
  );
};
