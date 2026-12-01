import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, BedDouble, Building2, CreditCard } from 'lucide-react';
import { ResortHeroImage } from '../components/common/Hospitality';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { BookingConfirmation } from '../features/booking/components/BookingConfirmation';
import { BookingCustomerForm, type GuestDetails } from '../features/booking/components/BookingCustomerForm';
import { BookingFilters } from '../features/booking/components/BookingFilters';
import { BookingSummary } from '../features/booking/components/BookingSummary';
import { CheckoutStepper } from '../features/booking/components/CheckoutStepper';
import { QuantityStepper } from '../features/booking/components/QuantityStepper';
import { readPendingBooking, savePendingBooking } from '../features/booking/pendingBooking';
import { RoomSearchFilter, type RoomSearchCriteriaPayload } from '../features/booking/components/RoomSearchFilter';
import { RoomTypeCard } from '../features/booking/components/RoomTypeCard';
import { bookingRequestItems, expandSelectedRooms, fitsGuests, makeSelectedRoom, reviewSelection, type GuestCount, type SelectedRoom } from '../features/booking/roomSelection';
import { bookingApi } from '../features/booking/services/bookingApi';
import { nextStayDay, validStay } from '../features/booking/stayDates';
import type { BookingDetailResponse, RoomAvailabilityResponse } from '../features/booking/types/booking.types';
import { formatRoomViewLabel } from '../constants/roomView';
import { billingApi } from '../features/billing/services/billingApi';
import { guestApi } from '../features/guest/services/guestApi';
import { propertyApi } from '../features/property/services/propertyApi';
import type { UserResponse } from '../features/auth/types/auth.types';
import { useDocumentTitle } from '../hooks';
import { usePermission } from '../hooks/usePermission';
import { http } from '../services';
import { useAuthStore, useBookingStore } from '../stores';
import { calculateNights, getTodayString } from '../utils/formatDate';
import { isValidCitizenId } from '../utils/validationHelper';

type Stay = { checkInDate: string; checkOutDate: string };
type Step = 'rooms' | 'details' | 'payment' | 'confirmation';
type PaymentMethod = 'VNPAY' | 'HOTEL';

function availabilityOptions({ checkInDate, checkOutDate }: Stay) {
  return {
    queryKey: ['availability', checkInDate, checkOutDate] as const,
    queryFn: async ({ signal }: { signal: AbortSignal }) => {
      const response = await bookingApi.checkAvailability(checkInDate, checkOutDate, undefined, { signal });
      if (!response.success) throw new Error(response.message);
      return response.data ?? [];
    },
  };
}

function validGuestCount(value: string | null, min: number, max: number, defaultValue: number) {
  return value !== null && /^\d+$/.test(value) && Number(value) >= min && Number(value) <= max ? Number(value) : defaultValue;
}

function errorMessage(error: unknown, fallback: string) {
  return (error as { response?: { data?: { message?: string } } })?.response?.data?.message
    || (error instanceof Error ? error.message : '') || fallback;
}

export function BookingPage() {
  useDocumentTitle('Đặt phòng | HotelHub Resort & Spa');
  const { can } = usePermission();
  const isStaff = can('bookings');
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const currentDraft = useBookingStore((state) => state.currentDraft);
  const setDraft = useBookingStore((state) => state.setDraft);
  const setPreferences = useBookingStore((state) => state.setPreferences);
  const clearDraft = useBookingStore((state) => state.clearDraft);
  const { user, isAuthenticated } = useAuthStore();
  const [dates, setDates] = useState<Stay>(() => {
    const checkIn = searchParams.get('checkIn') ?? currentDraft?.checkInDate ?? '';
    const checkOut = searchParams.get('checkOut') ?? currentDraft?.checkOutDate ?? '';
    const today = getTodayString();
    return validStay(checkIn, checkOut)
      ? { checkInDate: checkIn, checkOutDate: checkOut }
      : { checkInDate: today, checkOutDate: nextStayDay(today) };
  });
  const [searched, setSearched] = useState(true);
  const [guests, setGuests] = useState<GuestCount>(() => ({
    adults: validGuestCount(searchParams.get('adults'), 1, 6, currentDraft?.searchAdults ?? currentDraft?.items[0]?.adults ?? 2),
    children: validGuestCount(searchParams.get('children'), 0, 4, currentDraft?.searchChildren ?? currentDraft?.items[0]?.children ?? 0),
  }));
  const [preferredRoom] = useState(() => searchParams.get('roomTypeId'));
  const autoSelectedPreferredRef = useRef(false);
  const [step, setStep] = useState<Step>('rooms');
  const [resumeId, setResumeId] = useState(() => readPendingBooking(user?.id));
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [descending, setDescending] = useState(false);
  const [pendingSearch, setPendingSearch] = useState<RoomSearchCriteriaPayload | null>(null);
  const [editRoom, setEditRoom] = useState<SelectedRoom | null>(null);
  const [guestDraft, setGuestDraft] = useState<Partial<GuestDetails>>({});
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('VNPAY');
  const [createdBooking, setCreatedBooking] = useState<BookingDetailResponse | null>(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  const activeAttempt = useRef<{ fingerprint: string; key: string } | null>(null);

  const availability = useQuery({ ...availabilityOptions(dates), enabled: searched });
  const restoreBooking = useQuery({
    queryKey: ['pendingBooking', user?.id, resumeId],
    enabled: Boolean(isAuthenticated && resumeId),
    retry: false,
    queryFn: async () => {
      const response = isStaff ? await bookingApi.getBookingById(resumeId!) : await bookingApi.getMyBookingById(resumeId!);
      if (!response.success || !response.data) throw new Error(response.message || 'Chưa tìm được đơn đặt phòng.');
      return response.data;
    },
  });
  const roomCategories = useQuery({
    queryKey: ['roomCategories'],
    queryFn: ({ signal }) => propertyApi.getRoomCategories({ signal }),
    enabled: searched,
  });
  const myUserProfile = useQuery({
    queryKey: ['myProfile', user?.id],
    queryFn: ({ signal }) => http.get<UserResponse>('/api/users/me', { signal }),
    enabled: isAuthenticated && !isStaff && step === 'details',
    retry: false,
  }).data?.data;
  const guestProfile = useQuery({
    queryKey: ['myGuestProfile', user?.id],
    queryFn: () => guestApi.getMyGuestProfile(),
    enabled: isAuthenticated && !isStaff && step === 'details',
    retry: false,
  }).data?.data;
  const guest: GuestDetails = {
    idType: guestDraft.idType ?? (guestProfile?.idType === 'PASSPORT' ? 'PASSPORT' : 'CITIZEN_ID'),
    idNumber: guestDraft.idNumber ?? guestProfile?.idNumber ?? '',
    fullName: guestDraft.fullName ?? guestProfile?.fullName ?? myUserProfile?.fullName ?? user?.fullName ?? '',
    phoneNumber: guestDraft.phoneNumber ?? guestProfile?.phoneNumber ?? myUserProfile?.phoneNumber ?? user?.phoneNumber ?? user?.phone ?? '',
    email: guestDraft.email ?? guestProfile?.email ?? myUserProfile?.email ?? user?.email ?? '',
    specialRequests: guestDraft.specialRequests ?? currentDraft?.specialRequests ?? '',
  };
  const preferences = {
    floorPreference: currentDraft?.floorPreference ?? 'ANY',
    viewPreference: currentDraft?.viewPreference,
    preferQuietRoom: Boolean(currentDraft?.preferQuietRoom),
    preferAdjacentRooms: Boolean(currentDraft?.preferAdjacentRooms),
  };

  const availableRooms = availability.data ?? [];
  const categories = new Map(roomCategories.data?.data?.map(({ id, name }) => [id, { id, name }]));
  for (const room of availableRooms) {
    if (room.roomCategoryId && room.roomCategoryName && !categories.has(room.roomCategoryId)) {
      categories.set(room.roomCategoryId, { id: room.roomCategoryId, name: room.roomCategoryName });
    }
  }
  const matchingRooms = availableRooms.filter((room) => fitsGuests(room, guests));
  const visibleRooms = matchingRooms
    .filter((room) => !selectedCategories.length || selectedCategories.includes(room.roomCategoryId ?? ''))
    .sort((a, b) => {
      if (preferredRoom && a.roomTypeId !== b.roomTypeId) {
        if (a.roomTypeId === preferredRoom) return -1;
        if (b.roomTypeId === preferredRoom) return 1;
      }
      return descending ? b.pricePerNight - a.pricePerNight : a.pricePerNight - b.pricePerNight;
    });

  const hasMatchingDraftDates = dates.checkInDate === currentDraft?.checkInDate && dates.checkOutDate === currentDraft?.checkOutDate;
  const selected = useMemo(
    () => (hasMatchingDraftDates ? expandSelectedRooms(currentDraft?.items ?? []) : []),
    [hasMatchingDraftDates, currentDraft?.items]
  );
  const nights = calculateNights(dates.checkInDate, dates.checkOutDate);
  const editAvailability = editRoom ? availableRooms.find((room) => room.roomTypeId === editRoom.roomTypeId) : undefined;
  const finalBooking = createdBooking ?? restoreBooking.data;
  const detailSearch = new URLSearchParams({
    from: 'booking',
    checkIn: dates.checkInDate,
    checkOut: dates.checkOutDate,
    adults: String(guests.adults),
    children: String(guests.children),
  }).toString();

  // Tự động chọn sẵn loại phòng khi khách bấm "Đặt phòng" hoặc "Đặt theo tầng & view phòng ..." từ /, /rooms hoặc /rooms/:roomTypeId
  useEffect(() => {
    if (!preferredRoom || !availability.isSuccess || autoSelectedPreferredRef.current) return;
    autoSelectedPreferredRef.current = true;
    if (selected.some((item) => item.roomTypeId === preferredRoom)) return;
    const match = matchingRooms.find((room) => room.roomTypeId === preferredRoom && room.availableCount > 0);
    if (!match) return;
    setDraft({
      ...dates,
      items: [...selected, makeSelectedRoom(match, guests)],
      searchAdults: guests.adults,
      searchChildren: guests.children,
      lockedUntil: null,
    });
  }, [preferredRoom, availability.isSuccess, matchingRooms, selected, dates, guests, setDraft]);

  useEffect(() => {
    if (step === 'rooms') return;
    document.getElementById(step === 'confirmation' ? 'confirmation-title' : 'checkout-heading')?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [step]);

  function saveRooms(items: SelectedRoom[], stay: Stay = dates, criteria: GuestCount = guests) {
    setDraft({ ...stay, items, searchAdults: criteria.adults, searchChildren: criteria.children, lockedUntil: null });
  }

  function changeQuantity(room: RoomAvailabilityResponse, quantity: number) {
    if (busy || quantity < 0 || quantity > room.availableCount) return;
    const typeRooms = selected.filter((item) => item.roomTypeId === room.roomTypeId);
    if (quantity > typeRooms.length) saveRooms([...selected, makeSelectedRoom(room, guests)]);
    if (quantity < typeRooms.length) saveRooms(selected.filter((item) => item.selectionId !== typeRooms.at(-1)?.selectionId));
    setError('');
  }

  async function search(criteria: RoomSearchCriteriaPayload) {
    if (inFlight.current) return;
    const newDates = { checkInDate: criteria.checkInDate, checkOutDate: criteria.checkOutDate };
    const newGuests = { adults: criteria.adults ?? 2, children: criteria.children ?? 0 };
    setPendingSearch(null);
    setError('');
    setNotice('');
    if (!selected.length) {
      setGuests(newGuests);
      setDates(newDates);
      setSearched(true);
      if (searched && newDates.checkInDate === dates.checkInDate && newDates.checkOutDate === dates.checkOutDate) await availability.refetch();
      return;
    }

    await run(async () => {
      const result = await queryClient.fetchQuery(availabilityOptions(newDates));
      const guestsChanged = newGuests.adults !== guests.adults || newGuests.children !== guests.children;
      const review = reviewSelection(guestsChanged ? selected.map((room) => ({ ...room, ...newGuests })) : selected, result);
      saveRooms(review.rooms, newDates, newGuests);
      setGuests(newGuests);
      setDates(newDates);
      setSearched(true);
      if (review.removed || review.priceChanged) {
        setNotice('Giỏ phòng đã được cập nhật theo tình trạng phòng và giá mới. Vui lòng kiểm tra lại trước khi tiếp tục.');
      }
    });
  }

  function submitSearch(criteria: RoomSearchCriteriaPayload) {
    const changed = dates.checkInDate !== criteria.checkInDate || dates.checkOutDate !== criteria.checkOutDate
      || guests.adults !== criteria.adults || guests.children !== criteria.children;
    if (selected.length && changed) { setPendingSearch(criteria); return; }
    void search(criteria);
  }

  async function run(task: () => Promise<void>) {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError('');
    try {
      await task();
    } catch (failure) {
      setError(errorMessage(failure, 'Chưa thể hoàn tất thao tác. Vui lòng thử lại.'));
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  async function checkSelection() {
    if (!selected.length || !validStay(dates.checkInDate, dates.checkOutDate)) {
      throw new Error('Vui lòng chọn ít nhất một phòng và kiểm tra lại ngày lưu trú.');
    }
    const result = await queryClient.fetchQuery(availabilityOptions(dates));
    const review = reviewSelection(selected, result);
    if (review.removed || review.priceChanged) {
      saveRooms(review.rooms);
      setStep('rooms');
      setNotice('Một số phòng hoặc giá đã thay đổi. Vui lòng kiểm tra giỏ phòng và tiếp tục để chấp nhận thông tin mới.');
      requestAnimationFrame(() => document.getElementById('room-selection-heading')?.focus());
      return false;
    }
    return true;
  }

  function continueFromRooms() {
    void run(async () => {
      if (!await checkSelection()) return;
      if (!isAuthenticated) {
        navigate('/login?redirect=/booking');
        return;
      }
      setStep('details');
    });
  }

  async function openPayment(booking: BookingDetailResponse) {
    try {
      const response = await billingApi.createVnPayUrl({ bookingCode: booking.bookingCode, paymentType: 'DEPOSIT' });
      if (!response.success || !response.data?.paymentUrl) throw new Error(response.message || 'Chưa nhận được đường dẫn VNPAY.');
      window.location.replace(response.data.paymentUrl);
    } catch (failure) {
      setPaymentError(errorMessage(failure, 'Chưa thể mở cổng VNPAY. Kiểm tra lại đơn trong tài khoản trước khi thanh toán.'));
    }
  }

  async function submitBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await run(async () => {
      if (!isAuthenticated) { navigate('/login?redirect=/booking'); return; }
      if (createdBooking || !await checkSelection()) return;
      const request = {
        ...dates,
        items: bookingRequestItems(selected),
        ...preferences,
        preferAdjacentRooms: selected.length > 1 && preferences.preferAdjacentRooms,
        specialRequests: guest.specialRequests.trim() || undefined,
      };
      const customer = {
        fullName: guest.fullName.trim(),
        phoneNumber: guest.phoneNumber.trim(),
        email: guest.email.trim() || undefined,
        idType: guest.idType,
        idNumber: guest.idNumber.trim(),
      };
      const online = paymentMethod === 'VNPAY';
      const fingerprint = JSON.stringify([user?.id, request, customer, paymentMethod]);
      if (activeAttempt.current?.fingerprint !== fingerprint) {
        activeAttempt.current = { fingerprint, key: crypto.randomUUID() };
      }
      const config = { headers: { 'Idempotency-Key': activeAttempt.current.key } };

      let result;
      if (isStaff) {
        let guestId: string | undefined;
        try {
          const lookup = await guestApi.lookupGuestByPhone(customer.phoneNumber);
          if (lookup.success) guestId = lookup.data?.id;
        } catch (failure) {
          if ((failure as { response?: { status?: number } })?.response?.status !== 404) throw failure;
        }
        if (!guestId) {
          if (!isValidCitizenId(customer.idNumber)) {
            setStep('details');
            throw new Error('Khách mới cần nhập số CCCD gồm 12 chữ số.');
          }
          const profile = await guestApi.createGuest({ ...customer, idType: 'CITIZEN_ID', preferences: request.specialRequests });
          guestId = profile.data?.id;
          if (!profile.success || !guestId) throw new Error(profile.message || 'Chưa tạo được hồ sơ khách.');
        }
        result = await bookingApi.createBooking({
          ...request, guestId, sourceType: 'WEBSITE', waitForOnlinePayment: online,
          depositAmount: online ? currentDraft?.depositAmount ?? 0 : 0,
        }, config);
      } else {
        result = await bookingApi.createMyBooking({
          ...request, ...customer, idNumber: customer.idNumber || undefined, payDepositOnline: online,
        }, config);
      }
      if (!result.success || !result.data) throw new Error(result.message || 'Chưa tạo được đơn đặt phòng.');

      setCreatedBooking(result.data);
      clearDraft();
      setStep('confirmation');
      if (online && result.data.status === 'PENDING') {
        savePendingBooking(user?.id, result.data.bookingId ?? result.data.id);
        await openPayment(result.data);
      }
    });
  }

  function returnTo(next: Step) {
    if (busy) return;
    setError('');
    setStep(next);
    if (next === 'rooms') requestAnimationFrame(() => document.getElementById('room-selection-heading')?.focus());
  }

  return (
    <div className="booking-page">
      {step === 'rooms' && !resumeId ? (
        <>
          <div className="booking-hero"><ResortHeroImage hotel /></div>
          <div className="booking-container">
            <div className="booking-search-wrap"><RoomSearchFilter
              initialCheckIn={dates.checkInDate} initialCheckOut={dates.checkOutDate}
              initialAdults={guests.adults} initialChildren={guests.children}
              onSearch={submitSearch} isLoading={busy || (searched && availability.isFetching)}
            /></div>
            <div className="booking-layout">
              <section className="booking-results" aria-labelledby="room-selection-heading">
                <h1 id="room-selection-heading" tabIndex={-1}>Chọn phòng của bạn</h1>
                <p className="booking-muted">Xem giá theo ngày lưu trú và chọn phòng phù hợp với số khách.</p>
                {notice ? <p className="booking-notice" role="status">{notice}</p>
                  : (preferences.viewPreference || (preferences.floorPreference !== 'ANY') || guest.specialRequests) ? (
                    <p className="booking-notice" role="status">
                      Đang áp dụng sở thích xếp phòng:
                      {preferences.floorPreference === 'HIGH' ? ' Tầng cao' : preferences.floorPreference === 'LOW' ? ' Tầng thấp' : ''}
                      {formatRoomViewLabel(preferences.viewPreference) ? ` · ${formatRoomViewLabel(preferences.viewPreference)}` : ''}
                      {guest.specialRequests ? ` (${guest.specialRequests})` : ''}.
                    </p>
                  ) : null}
                {error && <p className="booking-notice booking-error" role="alert">{error}</p>}
                {searched && availability.isSuccess && matchingRooms.length > 0 &&
                  <BookingFilters categories={[...categories.values()]} selected={selectedCategories} onApply={setSelectedCategories} descending={descending} onSort={setDescending} />}
                {!searched ? <div className="booking-panel booking-empty"><BedDouble size={31} strokeWidth={1.5} /><p>{preferredRoom ? 'Chọn ngày lưu trú để kiểm tra hạng phòng bạn quan tâm.' : 'Chọn ngày lưu trú và tìm phòng để xem tình trạng phòng trống.'}</p></div>
                  : availability.isPending ? <div role="status" className="booking-results__loading"><span>Đang kiểm tra phòng trống…</span><div aria-hidden="true" /><div aria-hidden="true" /></div>
                  : availability.isError ? <div className="booking-panel booking-empty" role="alert"><p>Chưa tải được tình trạng phòng.</p><Button type="button" variant="outline" onClick={() => availability.refetch()}>Thử lại</Button></div>
                  : visibleRooms.length === 0 ? <div className="booking-panel booking-empty"><p>{matchingRooms.length ? 'Không có phòng phù hợp với bộ lọc.' : 'Không tìm thấy phòng phù hợp với ngày hoặc số khách đã chọn.'}</p>
                    {matchingRooms.length > 0 && <Button variant="outline" type="button" onClick={() => setSelectedCategories([])}>Xóa bộ lọc</Button>}
                  </div>
                  : <>
                    {preferredRoom && !matchingRooms.some((room) => room.roomTypeId === preferredRoom && room.availableCount > 0) &&
                      <p className="booking-notice" role="status">Hạng phòng bạn quan tâm không có phòng phù hợp cho lựa chọn này.</p>}
                    <div className="booking-room-list">{visibleRooms.map((room) => <RoomTypeCard
                      key={room.roomTypeId} room={room} preferred={room.roomTypeId === preferredRoom}
                      selectedQuantity={selected.filter((item) => item.roomTypeId === room.roomTypeId).length}
                      onQuantityChange={changeQuantity}
                      detailSearch={detailSearch}
                    />)}</div>
                  </>}
              </section>
              <BookingSummary items={selected} {...dates} nights={nights} totalPrice={currentDraft?.totalEstimatedAmount ?? 0}
                onContinue={continueFromRooms} busy={busy} disabled={!availability.isSuccess || availability.isFetching}
                onEditItem={(item) => setEditRoom(item)}
                onRemoveItem={(item) => {
                  if (busy) return;
                  saveRooms(selected.filter((room) => room.selectionId !== item.selectionId));
                  document.getElementById('booking-summary-title')?.focus();
                }}
              />
            </div>
          </div>
        </>
      ) : (
        <>
          <CheckoutStepper current={step === 'details' ? 1 : step === 'payment' || finalBooking?.status === 'PENDING' || (resumeId && !finalBooking) ? 2 : 3} complete={finalBooking?.status === 'CONFIRMED'} />
          {finalBooking || resumeId ? (
            <div className="booking-container booking-result">
              {finalBooking ? <BookingConfirmation booking={finalBooking} isStaff={isStaff} paymentError={error || paymentError} busy={busy}
                onRetry={paymentMethod === 'VNPAY' && finalBooking.status === 'PENDING' ? () => {
                  void run(async () => {
                    const current = isStaff
                      ? await bookingApi.getBookingByCode(finalBooking.bookingCode)
                      : await bookingApi.getMyBookingById(finalBooking.bookingId ?? finalBooking.id);
                    if (!current.success || !current.data) throw new Error('Chưa xác minh được trạng thái đơn. Hãy kiểm tra trong tài khoản.');
                    setCreatedBooking(current.data);
                    setPaymentError(null);
                    if (current.data.status === 'PENDING') await openPayment(current.data);
                    else savePendingBooking(user?.id, null);
                  });
                } : undefined}
                onStartNew={() => {
                  savePendingBooking(user?.id, null);
                  activeAttempt.current = null;
                  setResumeId(null);
                  setCreatedBooking(null);
                  setPaymentError(null);
                  setNotice('');
                  returnTo('rooms');
                }}
              /> : <section className="booking-panel booking-confirmation">
                <h1>Kiểm tra đơn đặt phòng</h1>
                {isAuthenticated && restoreBooking.isPending ? <p role="status">Đang tải trạng thái đơn…</p> : <>
                  <p role="alert">Chưa tải được trạng thái đơn. Vui lòng kiểm tra lại trước khi tạo đơn mới.</p>
                  {isAuthenticated ? <Button type="button" variant="outline" onClick={() => restoreBooking.refetch()} isLoading={restoreBooking.isFetching}>Kiểm tra lại</Button>
                    : <Link to="/login?redirect=/booking" className="ds-button ds-button--primary">Đăng nhập để kiểm tra</Link>}
                  <Link to={isStaff ? '/dashboard/bookings' : '/account'} className="text-link">Xem danh sách đơn</Link>
                </>}
              </section>}
            </div>
          ) : (
            <div className="booking-container booking-checkout">
              <button type="button" className="text-link" disabled={busy} onClick={() => returnTo(step === 'details' ? 'rooms' : 'details')}><ArrowLeft size={18} aria-hidden="true" /> Quay lại</button>
              <div className="booking-layout booking-layout--checkout">
                <div>
                  {error && <p className="booking-notice booking-error" role="alert">{error}</p>}
                  {step === 'details' ? <BookingCustomerForm guest={guest} showId={isStaff || !guestProfile} requireId={!isStaff && !guestProfile}
                    onChange={(changes) => setGuestDraft((previous) => ({ ...previous, ...changes }))}
                    preferences={preferences} roomCount={selected.length} onPreferences={setPreferences}
                    onContinue={() => { setGuestDraft(guest); setError(''); setStep('payment'); }}
                  /> : <form className="booking-panel booking-payment" onSubmit={submitBooking}>
                    <h1 id="checkout-heading" tabIndex={-1}>Phương thức thanh toán</h1>
                    <fieldset disabled={busy}>
                      <legend className="sr-only">Chọn phương thức thanh toán</legend>
                      <label><CreditCard size={22} aria-hidden="true" /><span><strong>Đặt cọc trực tuyến qua VNPAY</strong><small>Thanh toán trên cổng VNPAY sau khi tạo đơn.</small></span><input type="radio" name="payment" value="VNPAY" checked={paymentMethod === 'VNPAY'} onChange={() => setPaymentMethod('VNPAY')} /></label>
                      <label><Building2 size={22} aria-hidden="true" /><span><strong>Thanh toán tại khách sạn</strong><small>Thanh toán khi làm thủ tục nhận phòng.</small></span><input type="radio" name="payment" value="HOTEL" checked={paymentMethod === 'HOTEL'} onChange={() => setPaymentMethod('HOTEL')} /></label>
                    </fieldset>
                    <Button type="submit" isLoading={busy} className="booking-action" disabled={selected.length === 0}>{paymentMethod === 'VNPAY' ? 'Đặt phòng và mở VNPAY' : 'Xác nhận đặt phòng'}</Button>
                  </form>}
                </div>
                <BookingSummary items={selected} {...dates} nights={nights} totalPrice={currentDraft?.totalEstimatedAmount ?? 0}
                  depositAmount={step === 'payment' && paymentMethod === 'VNPAY' ? currentDraft?.depositAmount : undefined} />
              </div>
            </div>
          )}
        </>
      )}

      <Modal isOpen={pendingSearch !== null} title="Thay đổi tìm kiếm" onClose={() => setPendingSearch(null)}>
        <div className="booking-dialog-form">
          <p>HotelHub sẽ kiểm tra lại giá và tình trạng phòng. Các phòng không còn phù hợp sẽ được bỏ khỏi giỏ.</p>
          <Button type="button" onClick={() => { if (pendingSearch) void search(pendingSearch); }}>Tìm lại phòng</Button>
        </div>
      </Modal>
      <Modal isOpen={Boolean(editRoom)} title="Chỉnh sửa số khách" onClose={() => setEditRoom(null)}>
        {editRoom && <div className="booking-dialog-form">
          <p>{editRoom.roomTypeName}</p>
          <div className="booking-guest-row"><span>Người lớn</span><QuantityStepper label="người lớn" min={1} max={6}
            value={editRoom.adults} onChange={(adults) => setEditRoom({ ...editRoom, adults })} /></div>
          <div className="booking-guest-row"><span>Trẻ em</span><QuantityStepper label="trẻ em" max={4} value={editRoom.children}
            onChange={(children) => setEditRoom({ ...editRoom, children })} /></div>
          {(!editAvailability || !fitsGuests(editAvailability, editRoom)) && <p className="booking-error">Không thể áp dụng số khách này cho phòng đã chọn.</p>}
          <Button type="button" disabled={busy || !editAvailability || !fitsGuests(editAvailability, editRoom)} onClick={() => {
            saveRooms(selected.map((item) => item.selectionId === editRoom.selectionId ? editRoom : item));
            setEditRoom(null);
          }}>Lưu số khách</Button>
        </div>}
      </Modal>
    </div>
  );
}
