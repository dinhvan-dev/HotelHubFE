import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { bookingApi } from '../services/bookingApi';
import type { BookingDetailResponse } from '../types/booking.types';
import { usePermission } from '../../../hooks/usePermission';
import { Modal } from '../../../components/ui/Modal';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';

export function NoShowAction({ booking, onDone }: { booking: BookingDetailResponse; onDone: () => void }) {
  const { can } = usePermission();
  const client = useQueryClient();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (!can('bookings') || !['PENDING', 'CONFIRMED'].includes(booking.status)) return null;
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (busy) return;
    const note = String(new FormData(event.currentTarget).get('note') || '');
    setBusy(true); setError('');
    try {
      const result = await bookingApi.markNoShow(booking.id || booking.bookingId || '', note);
      if (!result.success) throw new Error(result.message);
      await client.invalidateQueries({ queryKey: ['adminBookings'] });
      await client.invalidateQueries({ queryKey: ['arrivals'] });
      await client.invalidateQueries({ queryKey: ['floorPlan'] });
      setOpen(false); onDone();
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'Không thể đánh dấu no-show.'); }
    finally { setBusy(false); }
  }
  return <><Button variant="outline" onClick={() => setOpen(true)}>Khách không đến</Button><Modal isOpen={open} onClose={() => { if (!busy) setOpen(false); }} title="Xác nhận khách không đến"><form onSubmit={submit} className="space-y-4"><p>Đánh dấu booking <strong>{booking.bookingCode}</strong> là no-show và giải phóng chỗ giữ theo quy tắc khách sạn?</p><Input id="no-show-note" name="note" label="Ghi chú" maxLength={500} />{error && <p role="alert" className="text-rose-700">{error}</p>}<Button type="submit" isLoading={busy}>Xác nhận no-show</Button></form></Modal></>;
}
