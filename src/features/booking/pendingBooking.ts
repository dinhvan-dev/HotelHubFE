const storageKey = 'hotelhub.pending-deposit';

export function readPendingBooking(userId?: string): string | null {
  if (!userId) return null;
  try {
    const reference = JSON.parse(sessionStorage.getItem(storageKey) ?? 'null') as { userId?: string; bookingId?: string } | null;
    return reference?.userId === userId ? reference.bookingId ?? null : null;
  } catch {
    return null;
  }
}

export function savePendingBooking(userId: string | undefined, bookingId: string | null) {
  try {
    if (userId && bookingId) sessionStorage.setItem(storageKey, JSON.stringify({ userId, bookingId }));
    else sessionStorage.removeItem(storageKey);
  } catch {
    // The booking can still be found in the user's account.
  }
}
