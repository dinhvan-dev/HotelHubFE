import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { bookingApi } from '../../booking/services/bookingApi';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { getTodayString } from '../../../utils/formatDate';
import { DoorOpen, Wand2 } from 'lucide-react';

interface ArrivalBoardProps {
  onCheckInBooking?: (bookingCode: string) => void;
}

export function ArrivalBoard({ onCheckInBooking }: ArrivalBoardProps) {
  const [day, setDay] = useState<string>(() => getTodayString());
  const [page, setPage] = useState(0);

  const query = useQuery({
    queryKey: ['arrivals', day, page],
    enabled: !!day,
    queryFn: async () => {
      const result = await bookingApi.getBookings({
        page,
        size: 10,
        checkInDateFrom: day,
        checkInDateTo: day,
      });
      if (!result.success) throw new Error(result.message);
      return result.data;
    },
  });

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h2 className="text-lg font-semibold">Khách dự kiến đến</h2>
          <p className="text-sm text-slate-500">
            Bấm &quot;Phân phòng &amp; Check-in&quot; để hệ thống tự động gợi ý phòng sạch theo sở thích khách.
          </p>
        </div>
        <div className="w-48">
          <Input
            id="arrival-date"
            label="Ngày nhận phòng"
            type="date"
            value={day}
            onChange={(e) => {
              setDay(e.target.value);
              setPage(0);
            }}
          />
        </div>
      </div>

      {query.isPending ? (
        <p role="status">Đang tải khách đến…</p>
      ) : query.isError ? (
        <div role="alert">
          <p>Không tải được danh sách.</p>
          <Button variant="secondary" onClick={() => query.refetch()}>
            Thử lại
          </Button>
        </div>
      ) : (
        <>
          <div className="divide-y divide-slate-100">
            {query.data?.items.map((booking) => {
              const canCheckIn = booking.status === 'CONFIRMED' || booking.status === 'PENDING';
              return (
                <div
                  key={booking.id}
                  className="flex flex-wrap justify-between items-center gap-3 py-3"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-slate-900">
                        {booking.guestName || booking.customerName}
                      </p>
                      {booking.roomNumber && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-mono font-bold">
                          <DoorOpen className="w-3 h-3" aria-hidden="true" />
                          Phòng {booking.roomNumber}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-500">
                      <span className="font-mono font-bold text-blue-700">{booking.bookingCode}</span>{' '}
                      · {booking.guestPhone || booking.customerPhone}
                      {booking.roomTypeName ? ` · ${booking.roomTypeName}` : ''}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <StatusBadge status={booking.status} domain="booking" />
                    {canCheckIn && onCheckInBooking && (
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => onCheckInBooking(booking.bookingCode)}
                        className="text-xs font-bold"
                      >
                        <Wand2 className="w-3.5 h-3.5 mr-1" /> Phân phòng &amp; Check-in
                      </Button>
                    )}
                    <Link
                      className="text-sm font-semibold text-blue-700 hover:underline"
                      to={`/dashboard/billing?code=${encodeURIComponent(booking.bookingCode)}`}
                    >
                      Xem bảng kê →
                    </Link>
                  </div>
                </div>
              );
            })}
            {!query.data?.items.length && (
              <p className="text-slate-500 py-5">Không có đặt phòng đến vào ngày đã chọn.</p>
            )}
          </div>

          <div className="flex justify-end items-center gap-3">
            <Button
              variant="secondary"
              size="sm"
              disabled={page === 0}
              onClick={() => setPage(page - 1)}
            >
              Trước
            </Button>
            <span className="text-sm">Trang {page + 1}</span>
            <Button
              variant="secondary"
              size="sm"
              disabled={(query.data?.items.length || 0) < 10}
              onClick={() => setPage(page + 1)}
            >
              Sau
            </Button>
          </div>
        </>
      )}
    </section>
  );
}
