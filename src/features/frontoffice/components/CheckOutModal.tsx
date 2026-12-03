import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Modal } from '../../../components/ui/Modal';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { InvoiceView } from '../../billing/components/InvoiceView';
import type { RoomResponse } from '../../property/types/room.types';
import { billingApi } from '../../billing/services/billingApi';
import { bookingApi } from '../../booking/services/bookingApi';
import type { BookingDetailResponse } from '../../booking/types/booking.types';
import { housekeepingApi } from '../../housekeeping/services/housekeepingApi';
import { TASK_STATUS_LABELS } from '../../housekeeping/constants/housekeepingConstants';
import { getErrorMessage } from '../../../utils/errorHandler';
import { formatCurrency } from '../../../utils/formatCurrency';
import { frontofficeApi } from '../services/frontofficeApi';

interface CheckOutModalProps {
  isOpen: boolean;
  onClose: () => void;
  room: RoomResponse | null;
  onSuccess: () => void;
}

export function CheckOutModal({ isOpen, onClose, room, onSuccess }: CheckOutModalProps) {
  const [code, setCode] = useState(room?.currentBookingCode || '');
  const [booking, setBooking] = useState<BookingDetailResponse | null>(null);
  const [keysReturned, setKeysReturned] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const bookingId = booking?.id || booking?.bookingId || '';
  const rooms = [...new Map((booking?.items || []).map(item => [item.roomId, item])).values()];
  const checks = useQuery({
    queryKey: ['minibarChecks', bookingId],
    enabled: isOpen && !!bookingId,
    refetchInterval: 5000,
    queryFn: async () => (await housekeepingApi.getMinibarChecks(bookingId)).data,
  });
  const byRoom = new Map(checks.data?.map(check => [check.roomId, check]));
  const readyToSettle = rooms.length > 0
    && rooms.every(item => item.roomId && !!byRoom.get(item.roomId)?.minibarPostedAt);
  const catalog = useQuery({
    queryKey: ['minibarCatalog'],
    enabled: isOpen && !!bookingId,
    queryFn: async () => (await housekeepingApi.getMinibarCatalog()).data,
  });
  const products = new Map(catalog.data?.map(product => [product.code, product]));
  const bill = useQuery({
    queryKey: ['checkoutBill', booking?.bookingCode],
    enabled: isOpen && !!booking && readyToSettle,
    queryFn: async () => (await billingApi.getBillSummary(booking!.bookingCode)).data,
  });

  async function run(action: () => Promise<void>, fallback: string) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await action();
    } catch (failure) {
      setError(getErrorMessage(failure, fallback));
    } finally {
      setBusy(false);
    }
  }

  async function load() {
    if (!code.trim() || !room) return;
    await run(async () => {
      setBooking(null);
      setKeysReturned(false);
      const response = await bookingApi.getBookingByCode(code.trim());
      if (!response.success) throw new Error(response.message);
      if (response.data.status !== 'CHECKED_IN' || !response.data.items?.some(item => item.roomId === room.id)) {
        throw new Error('Booking không đang lưu trú tại phòng đã chọn.');
      }
      setBooking(response.data);
    }, 'Không tải được booking.');
  }

  async function requestChecks() {
    await run(async () => {
      const response = await housekeepingApi.requestMinibarChecks(bookingId);
      if (!response.success) throw new Error(response.message);
      await checks.refetch();
    }, 'Không gửi được yêu cầu kiểm minibar.');
  }

  async function confirmMinibar(id: string) {
    await run(async () => {
      const response = await housekeepingApi.postMinibarCharges(id);
      if (!response.success) throw new Error(response.message);
      await checks.refetch();
      if (readyToSettle) await bill.refetch();
    }, 'Không ghi được kết quả minibar vào bảng kê.');
  }

  async function checkout() {
    if (!readyToSettle || !bill.data?.settled || !keysReturned) return;
    await run(async () => {
      const response = await frontofficeApi.checkOut(bookingId, {
        damageSurcharge: 0,
        note: 'Đã đối chiếu minibar, nhận lại chìa khóa và tất toán bảng kê.',
      });
      if (!response.success) throw new Error(response.message);
      onSuccess();
      onClose();
    }, 'Không thể hoàn tất trả phòng.');
  }

  if (!room) return null;
  return <Modal isOpen={isOpen} onClose={() => { if (!busy) onClose(); }}
    title={'Trả phòng · ' + room.roomNumber} maxWidth="4xl">
    <div className="space-y-5">
      <form onSubmit={event => { event.preventDefault(); void load(); }} className="flex flex-wrap items-end gap-3">
        <div className="min-w-48 flex-1">
          <Input id="checkout-booking-code" label="Mã booking đang ở phòng này" value={code}
            onChange={event => { setCode(event.target.value); setBooking(null); setKeysReturned(false); }}
            required disabled={busy} />
        </div>
        <Button type="submit" isLoading={busy && !booking}>Tải booking</Button>
      </form>
      {error && <p role="alert" className="rounded-xl bg-rose-50 p-4 text-rose-700">{error}</p>}
      {booking && <section className="space-y-3 rounded-xl border border-slate-200 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-semibold">Kiểm minibar · {booking.bookingCode}</h3>
          {checks.isSuccess && rooms.some(item => !byRoom.has(item.roomId)) &&
            <Button disabled={busy} onClick={() => void requestChecks()}>Yêu cầu buồng phòng kiểm minibar</Button>}
        </div>
        {checks.isPending && <p className="text-sm text-slate-600">Đang tải tiến độ kiểm minibar…</p>}
        {checks.isError && <p role="alert" className="text-sm text-rose-700">
          Không tải được kết quả kiểm minibar. <button onClick={() => void checks.refetch()}>Thử lại</button>
        </p>}
        {checks.isSuccess && <ul className="divide-y divide-slate-100">
          {rooms.map(item => {
            const check = byRoom.get(item.roomId);
            const id = check?.taskId || check?.id;
            const completed = check?.taskStatus === 'COMPLETED';
            const consumed = Object.entries(check?.minibarItems ?? {});
            return <li key={item.roomId || item.id} className="space-y-2 py-3 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-medium">Phòng {item.roomNumber ?? item.roomId}</span>
                <span>{check?.minibarPostedAt ? 'Đã xác nhận vào bảng kê'
                  : completed ? 'Chờ lễ tân xác nhận'
                    : check?.taskStatus ? TASK_STATUS_LABELS[check.taskStatus] : 'Chưa yêu cầu kiểm'}</span>
              </div>
              {completed && <>
                <p className="text-slate-600">{consumed.length ? consumed.map(([sku, count]) => {
                  const product = products.get(sku);
                  return product ? product.name + ' × ' + count + ' (' + formatCurrency(product.unitPrice * count) + ')' : sku + ' × ' + count;
                }).join(' · ') : 'Khách không dùng món nào.'}</p>
                {check?.completionNotes && <p className="text-slate-600">{check.completionNotes}</p>}
                {id && !check?.minibarPostedAt && <Button size="sm" variant="outline" disabled={busy || catalog.isPending}
                  onClick={() => void confirmMinibar(id)}>Xác nhận vào bảng kê</Button>}
              </>}
            </li>;
          })}
        </ul>}
      </section>}
      {readyToSettle && bill.isPending && <p>Đang tải bảng kê…</p>}
      {readyToSettle && bill.isError && <p role="alert">Không tải được bảng kê. <button onClick={() => void bill.refetch()}>Thử lại</button></p>}
      {readyToSettle && bill.data && <>
        <InvoiceView bill={bill.data} onRefresh={() => void bill.refetch()} />
        <label className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">
          <input type="checkbox" checked={keysReturned} disabled={busy}
            onChange={event => setKeysReturned(event.target.checked)} />Đã kiểm tra vật dụng và nhận lại chìa khóa
        </label>
        {!bill.data.settled && <p role="status" className="text-amber-800">Bảng kê còn công nợ. Hãy tất toán trước khi trả phòng.</p>}
        <Button onClick={() => void checkout()} disabled={busy || !bill.data.settled || !keysReturned}>Xác nhận trả phòng</Button>
      </>}
    </div>
  </Modal>;
}
