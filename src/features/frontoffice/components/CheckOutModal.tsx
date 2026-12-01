import { useState } from 'react';
import { Modal } from '../../../components/ui/Modal';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { InvoiceView } from '../../billing/components/InvoiceView';
import type { RoomResponse } from '../../property/types/room.types';
import type { BillSummaryResponse } from '../../billing/types/invoice.types';
import { billingApi } from '../../billing/services/billingApi';
import { bookingApi } from '../../booking/services/bookingApi';
import { frontofficeApi } from '../services/frontofficeApi';

interface CheckOutModalProps { isOpen: boolean; onClose: () => void; room: RoomResponse | null; onSuccess: () => void; }
export const CheckOutModal = ({ isOpen, onClose, room, onSuccess }: CheckOutModalProps) => {
  const [code, setCode] = useState(room?.currentBookingCode || '');
  const [bill, setBill] = useState<BillSummaryResponse | null>(null);
  const [bookingId, setBookingId] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [inspected, setInspected] = useState(false);
  async function load() {
    if (!code.trim() || busy || !room) return;
    setBusy(true); setError(''); setBill(null); setBookingId('');
    try {
      const booking = await bookingApi.getBookingByCode(code.trim());
      if (!booking.success) throw new Error(booking.message);
      if (booking.data.status !== 'CHECKED_IN' || !booking.data.items?.some(item => item.roomId === room.id)) throw new Error('Booking không đang lưu trú tại phòng đã chọn.');
      const result = await billingApi.getBillSummary(booking.data.bookingCode);
      if (!result.success) throw new Error(result.message);
      setBill(result.data); setBookingId(booking.data.id || booking.data.bookingId || '');
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'Không tải được booking và bảng kê.'); }
    finally { setBusy(false); }
  }
  async function checkout() {
    if (busy || !bookingId || !bill?.settled || !inspected) return;
    setBusy(true); setError('');
    try {
      const result = await frontofficeApi.checkOut(bookingId, { damageSurcharge: 0, note: 'Đã kiểm tra buồng phòng và tất toán bảng kê.' });
      if (!result.success) throw new Error(result.message);
      onSuccess(); onClose();
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'Không thể hoàn tất trả phòng.'); }
    finally { setBusy(false); }
  }
  if (!room) return null;
  return <Modal isOpen={isOpen} onClose={() => { if (!busy) onClose(); }} title={'Trả phòng · ' + room.roomNumber} maxWidth="4xl"><div className="space-y-5">
    <form onSubmit={event => { event.preventDefault(); void load(); }} className="flex flex-wrap items-end gap-3"><div className="flex-1"><Input id="checkout-booking-code" label="Mã booking đang ở phòng này" value={code} onChange={event => { setCode(event.target.value); setBill(null); setBookingId(''); setInspected(false); }} required disabled={busy} /></div><Button type="submit" isLoading={busy}>Tải bảng kê</Button></form>
    {error && <p role="alert" className="bg-rose-50 text-rose-700 rounded-xl p-4">{error}</p>}
    {bill && <><p className="text-sm text-slate-600">Ghi nhận toàn bộ phụ thu và thanh toán trong bảng kê trước khi trả phòng. Thao tác trả phòng áp dụng cho tất cả phòng thuộc booking {bill.bookingCode}.</p><InvoiceView bill={bill} onRefresh={() => void load()} />
      <label className="flex items-center gap-3 bg-amber-50 p-4 rounded-xl"><input type="checkbox" checked={inspected} onChange={event => setInspected(event.target.checked)} />Đã kiểm tra minibar, vật dụng và nhận lại chìa khóa.</label>
      {!bill.settled && <p role="status" className="text-amber-800">Bảng kê còn công nợ. Hãy tất toán và tải lại trước khi trả phòng.</p>}
      <Button onClick={checkout} disabled={!bill.settled || !inspected || !bookingId} isLoading={busy}>Xác nhận trả phòng</Button>
    </>}
  </div></Modal>;
};
