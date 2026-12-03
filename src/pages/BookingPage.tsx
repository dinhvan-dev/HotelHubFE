import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, BedDouble, Building2, CreditCard, Wallet } from 'lucide-react';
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
import type { AvailableRoomOption, BookingDetailResponse, RoomAvailabilityResponse } from '../features/booking/types/booking.types';
import { formatRoomViewLabel } from '../constants/roomView';
import { billingApi } from '../features/billing/services/billingApi';
import { walletApi } from '../features/billing/services/walletApi';
import { guestApi } from '../features/guest/services/guestApi';
import { propertyApi } from '../features/property/services/propertyApi';
import type { UserResponse } from '../features/auth/types/auth.types';
import { useDocumentTitle } from '../hooks';
import { usePermission } from '../hooks/usePermission';
import { http } from '../services';
import { useAuthStore, useBookingStore } from '../stores';
import { formatCurrency } from '../utils/formatCurrency';
import { calculateNights, formatDate, getTodayString } from '../utils/formatDate';
import { isValidCitizenId } from '../utils/validationHelper';

type Stay = { checkInDate: string; checkOutDate: string };
type Step = 'rooms' | 'details' | 'payment' | 'confirmation';
type PaymentMethod = 'WALLET' | 'VNPAY' | 'HOTEL';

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
  const [preferredPhysicalRoomId] = useState(() => searchParams.get('roomId'));
  const autoSelectedPreferredRef = useRef(false);
  const [step, setStep] = useState<Step>('rooms');
  const [resumeId, setResumeId] = useState(() => readPendingBooking(user?.id));
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [descending, setDescending] = useState(false);
  const [pendingSearch, setPendingSearch] = useState<RoomSearchCriteriaPayload | null>(null);
  const [editRoom, setEditRoom] = useState<SelectedRoom | null>(null);
  const [guestDraft, setGuestDraft] = useState<Partial<GuestDetails>>({});
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('VNPAY');
  const [walletPayFull, setWalletPayFull] = useState(false);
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
  const myWalletQuery = useQuery({
    queryKey: ['myWallet', user?.id],
    queryFn: () => walletApi.getMyWallet(),
    enabled: isAuthenticated && !isStaff && (step === 'details' || step === 'payment'),
    retry: false,
  });
  const walletBalance = myWalletQuery.data?.data?.balance ?? 0;
  const estimatedTotal = currentDraft?.totalEstimatedAmount ?? 0;
  const estimatedDeposit = currentDraft?.depositAmount ?? Math.round(estimatedTotal * 0.3);
  const walletRequiredAmount = walletPayFull ? estimatedTotal : estimatedDeposit;
  const walletHasEnough = walletBalance >= walletRequiredAmount && walletRequiredAmount > 0;
  const walletShortfall = Math.max(0, walletRequiredAmount - walletBalance);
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
  const allRoomsPreAssigned = selected.length > 0 && selected.every((item) => Boolean(item.roomId));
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

  // Tự động chọn sẵn đúng phòng vật lý (hoặc loại phòng) khi khách bấm đặt từ /, /rooms hoặc /rooms/:roomTypeId
  useEffect(() => {
    if (!preferredRoom || !availability.isSuccess || autoSelectedPreferredRef.current) return;
    autoSelectedPreferredRef.current = true;

    const match = matchingRooms.find((room) => room.roomTypeId === preferredRoom && room.availableCount > 0);
    if (!match) return;

    const typeItems = selected.filter((item) => item.roomTypeId === preferredRoom);

    if (preferredPhysicalRoomId) {
      if (selected.some((item) => item.roomId === preferredPhysicalRoomId)) return;
      const chosenPhysical = match.availableRooms?.find(
        (opt) => opt.roomId === preferredPhysicalRoomId && opt.available
      );
      if (!chosenPhysical) return;

      let nextItems: SelectedRoom[];
      const unassignedIndex = selected.findIndex(
        (item) => item.roomTypeId === preferredRoom && !item.roomId
      );
      if (unassignedIndex >= 0) {
        nextItems = selected.map((item, idx) =>
          idx === unassignedIndex
            ? {
                ...item,
                roomId: chosenPhysical.roomId,
                roomNumber: chosenPhysical.roomNumber,
                roomFloor: chosenPhysical.floor,
                roomViewType: chosenPhysical.viewType ?? match.viewType,
                imageUrl: chosenPhysical.coverImageUrl || item.imageUrl,
              }
            : item
        );
      } else if (typeItems.length < match.availableCount) {
        nextItems = [...selected, makeSelectedRoom(match, guests, chosenPhysical)];
      } else if (typeItems.length === 1 && match.availableCount === 1) {
        nextItems = selected.map((item) =>
          item.roomTypeId === preferredRoom ? makeSelectedRoom(match, guests, chosenPhysical) : item
        );
      } else {
        return;
      }

      setDraft({
        ...dates,
        items: nextItems,
        searchAdults: guests.adults,
        searchChildren: guests.children,
        lockedUntil: null,
      });
      return;
    }

    if (typeItems.length > 0) return;
    const firstAvailablePhysical = match.availableRooms?.find((opt) => opt.available);
    setDraft({
      ...dates,
      items: [...selected, makeSelectedRoom(match, guests, firstAvailablePhysical)],
      searchAdults: guests.adults,
      searchChildren: guests.children,
      lockedUntil: null,
    });
  }, [
    preferredRoom,
    preferredPhysicalRoomId,
    availability.isSuccess,
    matchingRooms,
    selected,
    dates,
    guests,
    setDraft,
  ]);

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
    if (quantity > typeRooms.length) {
      const usedRoomIds = new Set(
        selected.map((item) => item.roomId).filter((id): id is string => Boolean(id))
      );
      const nextPhysical = room.availableRooms?.find(
        (opt) => opt.available && !usedRoomIds.has(opt.roomId)
      );
      saveRooms([...selected, makeSelectedRoom(room, guests, nextPhysical)]);
    }
    if (quantity < typeRooms.length) {
      saveRooms(selected.filter((item) => item.selectionId !== typeRooms.at(-1)?.selectionId));
    }
    setError('');
  }

  function handleTogglePhysicalRoom(
    room: RoomAvailabilityResponse,
    physicalRoom: AvailableRoomOption
  ) {
    if (busy || !physicalRoom.available) return;
    setError('');

    // Nếu số phòng này đang được chọn -> bỏ chọn
    const existing = selected.find((item) => item.roomId === physicalRoom.roomId);
    if (existing) {
      saveRooms(selected.filter((item) => item.selectionId !== existing.selectionId));
      setNotice('');
      return;
    }

    const typeItems = selected.filter((item) => item.roomTypeId === room.roomTypeId);
    const viewLabel = formatRoomViewLabel(physicalRoom.viewType ?? room.viewType);

    // Nếu đã có slot chưa gắn số phòng cùng loại -> gán số phòng này vào slot đó
    const unassigned = typeItems.find((item) => !item.roomId);
    if (unassigned) {
      saveRooms(
        selected.map((item) =>
          item.selectionId === unassigned.selectionId
            ? {
                ...item,
                roomId: physicalRoom.roomId,
                roomNumber: physicalRoom.roomNumber,
                roomFloor: physicalRoom.floor,
                roomViewType: physicalRoom.viewType ?? room.viewType,
                imageUrl: physicalRoom.coverImageUrl || item.imageUrl,
              }
            : item
        )
      );
      setNotice(
        `Đã chọn Phòng ${physicalRoom.roomNumber} (${room.roomTypeName} · Tầng ${physicalRoom.floor}${
          viewLabel ? ` · ${viewLabel}` : ''
        }).`
      );
      return;
    }

    // Nếu loại phòng chỉ còn 1 phòng trống và khách đang chọn 1 phòng khác -> chuyển nhanh sang số phòng mới bấm
    if (typeItems.length === 1 && room.availableCount === 1) {
      saveRooms(
        selected.map((item) =>
          item.selectionId === typeItems[0].selectionId
            ? makeSelectedRoom(room, guests, physicalRoom)
            : item
        )
      );
      setNotice(
        `Đã đổi sang Phòng ${physicalRoom.roomNumber} (${room.roomTypeName} · Tầng ${physicalRoom.floor}${
          viewLabel ? ` · ${viewLabel}` : ''
        }).`
      );
      return;
    }

    if (typeItems.length >= room.availableCount) {
      setNotice(
        `${room.roomTypeName} hiện chỉ còn tối đa ${room.availableCount} phòng trống. Hãy bỏ chọn một số phòng trước khi chọn phòng khác.`
      );
      return;
    }

    saveRooms([...selected, makeSelectedRoom(room, guests, physicalRoom)]);
    setNotice(
      `Đã chọn Phòng ${physicalRoom.roomNumber} (${room.roomTypeName} · Tầng ${physicalRoom.floor}${
        viewLabel ? ` · ${viewLabel}` : ''
      }).`
    );
  }

  const preferredRoomUnavailableNotice =
    preferredPhysicalRoomId && availability.isSuccess
      ? (() => {
          if (selected.some((item) => item.roomId === preferredPhysicalRoomId)) return '';
          const opt = availableRooms
            .flatMap((r) => r.availableRooms ?? [])
            .find((r) => r.roomId === preferredPhysicalRoomId);
          if (opt && !opt.available) {
            return `Phòng ${opt.roomNumber} hiện đã có khách đặt trong khoảng ngày ${formatDate(dates.checkInDate)} – ${formatDate(dates.checkOutDate)}. Vui lòng chọn số phòng trống khác bên dưới.`;
          }
          return '';
        })()
      : '';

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
      const effectivePreferences = allRoomsPreAssigned
        ? {
            floorPreference: 'ANY' as const,
            viewPreference: undefined,
            preferQuietRoom: false,
            preferAdjacentRooms: false,
          }
        : {
            ...preferences,
            preferAdjacentRooms: selected.length > 1 && preferences.preferAdjacentRooms,
          };
      const request = {
        ...dates,
        items: bookingRequestItems(selected),
        ...effectivePreferences,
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
      const useWallet = !isStaff && paymentMethod === 'WALLET';
      if (useWallet && !walletHasEnough) {
        throw new Error(
          `Số dư Ví HotelHub hiện tại (${formatCurrency(walletBalance)}) chưa đủ để thanh toán (${formatCurrency(walletRequiredAmount)}). Vui lòng nạp thêm vào Ví hoặc chọn phương thức khác.`
        );
      }
      const fingerprint = JSON.stringify([user?.id, request, customer, paymentMethod, useWallet ? walletPayFull : false]);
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
        const backendPaymentMethod =
          paymentMethod === 'WALLET' ? 'WALLET' : paymentMethod === 'VNPAY' ? 'VN_PAY' : 'CASH';
        result = await bookingApi.createMyBooking({
          ...request,
          ...customer,
          idNumber: customer.idNumber || undefined,
          payDepositOnline: online,
          paymentMethod: backendPaymentMethod,
          payFullAmount: useWallet && walletPayFull,
        }, config);
      }
      if (!result.success || !result.data) throw new Error(result.message || 'Chưa tạo được đơn đặt phòng.');

      if (useWallet) {
        void queryClient.invalidateQueries({ queryKey: ['myWallet'] });
        void queryClient.invalidateQueries({ queryKey: ['myWalletTransactions'] });
      }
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
                  : preferredRoomUnavailableNotice ? <p className="booking-notice booking-error" role="status">{preferredRoomUnavailableNotice}</p>
                  : !allRoomsPreAssigned && (preferences.viewPreference || (preferences.floorPreference !== 'ANY') || guest.specialRequests) ? (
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
                    <div className="booking-room-list">{visibleRooms.map((room) => {
                      const roomSelectedItems = selected.filter((item) => item.roomTypeId === room.roomTypeId);
                      return (
                        <RoomTypeCard
                          key={room.roomTypeId}
                          room={room}
                          preferred={room.roomTypeId === preferredRoom}
                          selectedQuantity={roomSelectedItems.length}
                          selectedItems={roomSelectedItems}
                          onTogglePhysicalRoom={handleTogglePhysicalRoom}
                          onQuantityChange={changeQuantity}
                          detailSearch={detailSearch}
                        />
                      );
                    })}</div>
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
                    preferences={preferences} roomCount={selected.length} selectedRooms={selected} onPreferences={setPreferences}
                    onContinue={() => { setGuestDraft(guest); setError(''); setStep('payment'); }}
                  /> : <form className="booking-panel booking-payment" onSubmit={submitBooking}>
                    <h1 id="checkout-heading" tabIndex={-1}>Phương thức thanh toán</h1>
                    <fieldset disabled={busy}>
                      <legend className="sr-only">Chọn phương thức thanh toán</legend>
                      {!isStaff && (
                        <label>
                          <Wallet size={22} aria-hidden="true" />
                          <span>
                            <strong className="flex flex-wrap items-center gap-2">
                              Thanh toán bằng Ví HotelHub
                              <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 tabular-nums">
                                Số dư: {myWalletQuery.isLoading ? '...' : formatCurrency(walletBalance)}
                              </span>
                            </strong>
                            <small>Dùng tiền đã nạp hoặc tiền hoàn cọc trong tài khoản để xác nhận phòng ngay lập tức.</small>
                          </span>
                          <input
                            type="radio"
                            name="payment"
                            value="WALLET"
                            checked={paymentMethod === 'WALLET'}
                            onChange={() => setPaymentMethod('WALLET')}
                          />
                        </label>
                      )}
                      <label>
                        <CreditCard size={22} aria-hidden="true" />
                        <span>
                          <strong>Đặt cọc trực tuyến qua VNPAY</strong>
                          <small>Thanh toán cọc 30% qua cổng VNPAY (QR / ATM / Thẻ). Nếu hủy phòng sau này, tiền hoàn sẽ được cộng tự động vào Ví HotelHub.</small>
                        </span>
                        <input
                          type="radio"
                          name="payment"
                          value="VNPAY"
                          checked={paymentMethod === 'VNPAY'}
                          onChange={() => setPaymentMethod('VNPAY')}
                        />
                      </label>
                      <label>
                        <Building2 size={22} aria-hidden="true" />
                        <span>
                          <strong>Thanh toán tiền mặt tại khách sạn</strong>
                          <small>Xác nhận giữ phòng và thanh toán tiền mặt trực tiếp tại quầy lễ tân khi nhận phòng.</small>
                        </span>
                        <input
                          type="radio"
                          name="payment"
                          value="HOTEL"
                          checked={paymentMethod === 'HOTEL'}
                          onChange={() => setPaymentMethod('HOTEL')}
                        />
                      </label>
                    </fieldset>

                    {!isStaff && paymentMethod === 'WALLET' && (
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                        <p className="text-xs font-bold text-slate-700">Chọn mức thanh toán từ Ví HotelHub:</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => setWalletPayFull(false)}
                            className={`p-3 rounded-xl border text-left transition-all ${
                              !walletPayFull
                                ? 'border-[var(--color-primary)] bg-white shadow-xs ring-1 ring-[var(--color-primary)]'
                                : 'border-slate-200 bg-white/70 hover:border-slate-300'
                            }`}
                          >
                            <span className="block text-xs font-bold text-slate-900">Đặt cọc 30% giữ phòng</span>
                            <span className="block text-sm font-black text-blue-700 tabular-nums mt-0.5">
                              {formatCurrency(estimatedDeposit)}
                            </span>
                            <span className="block text-[11px] text-slate-500 mt-0.5">
                              Phần còn lại thanh toán khi check-out
                            </span>
                          </button>

                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => setWalletPayFull(true)}
                            className={`p-3 rounded-xl border text-left transition-all ${
                              walletPayFull
                                ? 'border-[var(--color-primary)] bg-white shadow-xs ring-1 ring-[var(--color-primary)]'
                                : 'border-slate-200 bg-white/70 hover:border-slate-300'
                            }`}
                          >
                            <span className="block text-xs font-bold text-slate-900">Thanh toán toàn bộ 100%</span>
                            <span className="block text-sm font-black text-emerald-700 tabular-nums mt-0.5">
                              {formatCurrency(estimatedTotal)}
                            </span>
                            <span className="block text-[11px] text-slate-500 mt-0.5">
                              Trả đủ tiền phòng ngay, nhận phòng cực nhanh
                            </span>
                          </button>
                        </div>

                        {walletHasEnough ? (
                          <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                            Đủ số dư! Hệ thống sẽ trừ <strong>{formatCurrency(walletRequiredAmount)}</strong> từ Ví HotelHub và xác nhận đơn ngay. Số dư còn lại dự kiến:{' '}
                            <strong className="tabular-nums">{formatCurrency(walletBalance - walletRequiredAmount)}</strong>.
                          </p>
                        ) : (
                          <div className="text-xs text-rose-800 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2.5 space-y-1.5">
                            <p>
                              Số dư Ví hiện tại (<strong>{formatCurrency(walletBalance)}</strong>) chưa đủ để thanh toán{' '}
                              <strong>{formatCurrency(walletRequiredAmount)}</strong> (còn thiếu{' '}
                              <strong className="tabular-nums">{formatCurrency(walletShortfall)}</strong>).
                            </p>
                            <Link
                              to="/account"
                              className="inline-block font-bold text-blue-700 hover:underline"
                            >
                              Nạp thêm tiền vào Ví HotelHub qua VNPAY →
                            </Link>
                          </div>
                        )}
                      </div>
                    )}

                    <Button
                      type="submit"
                      isLoading={busy}
                      className="booking-action"
                      disabled={selected.length === 0 || (!isStaff && paymentMethod === 'WALLET' && !walletHasEnough)}
                    >
                      {paymentMethod === 'VNPAY'
                        ? 'Đặt phòng và mở VNPAY'
                        : paymentMethod === 'WALLET'
                          ? `Trừ Ví ${formatCurrency(walletRequiredAmount)} & Xác nhận`
                          : 'Xác nhận đặt phòng'}
                    </Button>
                  </form>}
                </div>
                <BookingSummary
                  items={selected}
                  {...dates}
                  nights={nights}
                  totalPrice={estimatedTotal}
                  depositAmount={
                    step === 'payment'
                      ? paymentMethod === 'VNPAY'
                        ? estimatedDeposit
                        : !isStaff && paymentMethod === 'WALLET'
                          ? walletRequiredAmount
                          : undefined
                      : undefined
                  }
                  depositLabel={
                    paymentMethod === 'WALLET'
                      ? walletPayFull
                        ? 'Trừ Ví thanh toán (100%)'
                        : 'Trừ Ví đặt cọc (30%)'
                      : 'Tiền cọc VNPAY (30%)'
                  }
                />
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
          <p>
            {editRoom.roomTypeName}
            {editRoom.roomNumber ? ` · Phòng ${editRoom.roomNumber}` : ''}
          </p>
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
