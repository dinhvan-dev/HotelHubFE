import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { guestApi } from '../services/guestApi';
import type { GuestResponse } from '../types/guest.types';
import { usePermission } from '../../../hooks/usePermission';
import { Button } from '../../../components/ui/Button';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { formatDate } from '../../../utils/formatDate';

export function GuestHistory({ guest, onDeleted }: { guest: GuestResponse; onDeleted: () => void }) {
  const { can } = usePermission();
  const client = useQueryClient();
  const [show, setShow] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const history = useQuery({ queryKey: ['guestHistory', guest.id], enabled: show, queryFn: async () => {
    const result = await guestApi.getGuestBookings(guest.id);
    if (!result.success) throw new Error(result.message);
    return result.data;
  }});
  async function remove() {
    if (busy || !can('manageBlacklist')) return;
    setBusy(true); setError('');
    try {
      const result = await guestApi.deleteGuest(guest.id);
      if (!result.success) throw new Error(result.message);
      await client.invalidateQueries({ queryKey: ['guests'] });
      await client.invalidateQueries({ queryKey: ['adminGuests'] });
      onDeleted();
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'Không thể xóa khách hàng.'); }
    finally { setBusy(false); }
  }
  return <section className="space-y-3 border-t border-slate-200 pt-4"><div className="flex flex-wrap gap-3"><Button variant="secondary" onClick={() => setShow(!show)}>{show ? 'Ẩn' : 'Xem'} lịch sử lưu trú</Button>{can('manageBlacklist') && <Button variant="outline" onClick={() => setConfirmDelete(!confirmDelete)}>Xóa hồ sơ</Button>}</div>
    {confirmDelete && <div className="rounded-xl bg-rose-50 text-rose-900 p-4 space-y-3"><p>Xác nhận xóa hồ sơ của <strong>{guest.fullName}</strong>? Hệ thống sẽ kiểm tra các ràng buộc đặt phòng trước khi xóa.</p><Button variant="danger" isLoading={busy} onClick={remove}>Xác nhận xóa</Button></div>}
    {error && <p role="alert" className="text-rose-700">{error}</p>}
    {show && (history.isPending ? <p role="status">Đang tải lịch sử…</p> : history.isError ? <p role="alert">Không tải được lịch sử. <button className="text-blue-700" onClick={() => history.refetch()}>Thử lại</button></p> : <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">{history.data?.map(booking => <article key={booking.id || booking.bookingId} className="flex justify-between items-center gap-3 py-3"><div><strong>{booking.bookingCode}</strong><p className="text-xs text-slate-500">{formatDate(booking.checkInDate)} – {formatDate(booking.checkOutDate)}</p></div><StatusBadge status={booking.status} /></article>)}{!history.data?.length && <p className="py-4 text-slate-500">Khách chưa có lịch sử đặt phòng.</p>}</div>)}
  </section>;
}
