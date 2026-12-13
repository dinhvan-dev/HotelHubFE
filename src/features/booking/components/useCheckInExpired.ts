import { useEffect, useState } from 'react';
import type { BookingResponse } from '../types/booking.types';

export function useCheckInExpired(booking: BookingResponse | null, open: boolean) {
  const deadline = booking?.checkInDeadline;
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!open || !deadline || now >= Date.parse(deadline)) return;
    const remaining = Date.parse(deadline) - Date.now();
    if (!Number.isFinite(remaining)) return;
    const timer = window.setTimeout(() => setNow(Date.now()), Math.min(2_147_483_647, Math.max(0, remaining) + 10));
    return () => window.clearTimeout(timer);
  }, [deadline, open, now]);
  return Boolean(deadline && now >= Date.parse(deadline));
}
