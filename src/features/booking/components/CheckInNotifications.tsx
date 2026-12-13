import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Bell, X } from 'lucide-react';
import { BookingDetailModal } from './BookingDetailModal';
import { Modal } from '../../../components/ui/Modal';
import { bookingApi } from '../services/bookingApi';

export function CheckInNotifications({ userId }: { userId: string }) {
  const { data } = useQuery({
    queryKey: ['myBookings', 'checkInNotices', userId],
    queryFn: () => bookingApi.getCheckInNotices(),
    refetchInterval: 30_000,
    refetchOnWindowFocus: 'always',
  });
  const [selected, setSelected] = useState<string | null>(null);
  const detail = useQuery({
    queryKey: ['myBookings', 'noticeDetail', userId, selected],
    queryFn: () => bookingApi.getMyBookingById(selected!),
    enabled: Boolean(selected),
    retry: false,
    refetchOnMount: 'always',
  });
  const notices = data?.data ?? [];
  const key = 'check-in:' + userId;
  const [seen, setSeen] = useState(() => localStorage.getItem(key));
  const signature = JSON.stringify(notices);
  const open = seen !== signature;
  function toggle() {
    if (open) localStorage.setItem(key, signature);
    setSeen(open ? signature : null);
  }
  if (selected) {
    if (detail.data?.data && !detail.isError) {
      return <BookingDetailModal isOpen booking={detail.data.data} onClose={() => setSelected(null)} />;
    }
    return (
      <Modal isOpen title="Chi tiết đơn đặt phòng" onClose={() => setSelected(null)}>
        {detail.isError || detail.isSuccess
          ? <button type="button" onClick={() => void detail.refetch()}>Không tải được đơn. Thử lại</button>
          : <p role="status">Đang tải thông tin phòng…</p>}
      </Modal>
    );
  }
  if (!notices.length) return null;

  return (
    <>
      <button className="icon-button check-in-bell relative" type="button" onClick={toggle}
        aria-expanded={open} aria-label={`Thông báo đặt phòng (${notices.length})`}>
        <Bell size={20} />
        <span className="absolute right-0 top-0 rounded-full bg-red-700 px-1 text-xs text-white">{notices.length}</span>
      </button>
      {open && (
        <aside role="status" className="fixed right-3 top-20 z-50 max-h-[65vh] w-[min(24rem,calc(100vw-1.5rem))] overflow-auto rounded-xl border border-amber-200 bg-white p-4 text-left text-sm text-stone-800 shadow-xl">
          <div className="flex items-center justify-between">
            <strong>Thông báo đặt phòng</strong>
            <button type="button" onClick={toggle} aria-label="Đóng thông báo"><X size={20} /></button>
          </div>
          {notices.map(notice => (
            <button key={notice.bookingId} type="button"
              className="my-2 block w-full rounded-lg border border-amber-200 bg-amber-50 p-3 text-left leading-relaxed hover:bg-amber-100 focus-visible:outline-2"
              onClick={() => { toggle(); setSelected(notice.bookingId); }}>
              <strong className="block">{notice.roomNumber ? `Phòng ${notice.roomNumber}` : 'Chưa gán số phòng'} · {notice.bookingCode}</strong>
              <span className="block">{notice.message}</span>
              <span className="mt-1 block text-xs font-semibold underline">Xem chi tiết đơn</span>
            </button>
          ))}
        </aside>
      )}
    </>
  );
}
