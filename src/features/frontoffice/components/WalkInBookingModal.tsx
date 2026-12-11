import React, { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle,
  CalendarPlus,
  Check,
  CheckCircle2,
  DoorOpen,
  Search,
  Trash2,
  User,
  UserCheck,
  Zap,
} from 'lucide-react';
import { Modal } from '../../../components/ui/Modal';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { Button } from '../../../components/ui/Button';
import { bookingApi } from '../../booking/services/bookingApi';
import { propertyApi } from '../../property/services/propertyApi';
import { guestApi } from '../../guest/services/guestApi';
import { frontofficeApi } from '../services/frontofficeApi';
import type { AvailableRoomOption, BookingDetailResponse, RoomAvailabilityResponse } from '../../booking/types/booking.types';
import type { GuestResponse } from '../../guest/types/guest.types';
import { formatRoomFloor, formatRoomViewLabel } from '../../../constants/roomView';
import { formatCurrency } from '../../../utils/formatCurrency';
import { calculateNights, formatDate, formatDateForApi, getTodayString, getTomorrowString } from '../../../utils/formatDate';
import { getErrorMessage } from '../../../utils/errorHandler';
import { isValidCitizenId, isValidEmail, isValidPassport, isValidPhone } from '../../../utils/validationHelper';

type CounterMode = 'walkin' | 'direct';

interface PickedRoom {
  roomTypeId: string;
  roomTypeName: string;
  pricePerNight: number;
  maxOccupancy: number;
  roomId: string;
  roomNumber: string;
  floor: number | null;
  viewType?: AvailableRoomOption['viewType'];
  adults: number;
  children: number;
}

interface WalkInBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultMode?: CounterMode;
  onSuccess: (booking: BookingDetailResponse, checkedInImmediately: boolean) => void;
}

function addDaysToIso(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const date = new Date(y, m - 1, d, 12, 0, 0);
  date.setDate(date.getDate() + Math.max(1, days));
  return formatDateForApi(date);
}

export const WalkInBookingModal: React.FC<WalkInBookingModalProps> = ({
  isOpen,
  onClose,
  defaultMode = 'walkin',
  onSuccess,
}) => {
  const queryClient = useQueryClient();
  const today = getTodayString();

  const [mode, setMode] = useState<CounterMode>(defaultMode);
  const [checkInDate, setCheckInDate] = useState<string>(today);
  const [checkOutDate, setCheckOutDate] = useState<string>(getTomorrowString());
  const [pickedRooms, setPickedRooms] = useState<PickedRoom[]>([]);

  // Tra cứu & thông tin khách
  const [lookupInput, setLookupInput] = useState('');
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [lookupMessage, setLookupMessage] = useState<{ type: 'success' | 'info' | 'error'; text: string } | null>(null);
  const [matchedGuest, setMatchedGuest] = useState<GuestResponse | null>(null);

  const [guestName, setGuestName] = useState('');
  const [phone, setPhone] = useState('');
  const [idType, setIdType] = useState<'CITIZEN_ID' | 'PASSPORT'>('CITIZEN_ID');
  const [idNumber, setIdNumber] = useState('');
  const [email, setEmail] = useState('');
  const [depositAmount, setDepositAmount] = useState<string>('');
  const [note, setNote] = useState('');

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const effectiveCheckIn = mode === 'walkin' ? today : checkInDate;
  const isDateRangeValid = Boolean(effectiveCheckIn && checkOutDate && checkOutDate > effectiveCheckIn);
  const nights = isDateRangeValid ? calculateNights(effectiveCheckIn, checkOutDate) : 1;

  const availabilityQuery = useQuery({
    queryKey: ['counterAvailability', effectiveCheckIn, checkOutDate],
    enabled: isOpen && isDateRangeValid,
    staleTime: 15_000,
    queryFn: async () => {
      const res = await bookingApi.checkAvailability(effectiveCheckIn, checkOutDate);
      if (!res.success) throw new Error(res.message);
      return res.data ?? [];
    },
  });

  // Với chế độ Walk-in nhận phòng ngay, cần biết phòng nào hiện đang VACANT_CLEAN trên sơ đồ thực tế
  const floorPlanQuery = useQuery({
    queryKey: ['floorPlan'],
    enabled: isOpen && mode === 'walkin',
    staleTime: 15_000,
    queryFn: () => propertyApi.getFloorPlan(),
  });

  const roomStatusById = useMemo(() => {
    const map = new Map<string, string>();
    for (const fp of floorPlanQuery.data?.data ?? []) {
      for (const r of fp.rooms ?? []) {
        map.set(r.id, r.status);
      }
    }
    return map;
  }, [floorPlanQuery.data]);

  const availabilityList = useMemo(() => availabilityQuery.data ?? [], [availabilityQuery.data]);

  // Lọc bỏ các phòng đã chọn nếu đổi ngày / đổi chế độ khiến phòng không còn hợp lệ
  const validPickedRooms = useMemo(() => {
    if (!availabilityQuery.isSuccess) return pickedRooms;
    return pickedRooms.filter((p) => {
      const rt = availabilityList.find((item) => item.roomTypeId === p.roomTypeId);
      const opt = rt?.availableRooms?.find((r) => r.roomId === p.roomId);
      if (!opt || !opt.available) return false;
      if (mode === 'walkin') {
        const status = roomStatusById.get(p.roomId);
        if (status && status !== 'VACANT_CLEAN') return false;
      }
      return true;
    });
  }, [pickedRooms, availabilityQuery.isSuccess, availabilityList, mode, roomStatusById]);

  const totalEstimated = useMemo(
    () => validPickedRooms.reduce((sum, r) => sum + r.pricePerNight * nights, 0),
    [validPickedRooms, nights]
  );

  const handleModeChange = (nextMode: CounterMode) => {
    setMode(nextMode);
    setSubmitError('');
    if (nextMode === 'walkin') {
      setCheckInDate(today);
      if (checkOutDate <= today) {
        setCheckOutDate(addDaysToIso(today, 1));
      }
      setDepositAmount('0');
    } else if (depositAmount === '' || depositAmount === '0') {
      // Gợi ý cọc 30% cho đơn đặt trước tại quầy nếu đã chọn phòng
      if (totalEstimated > 0) {
        setDepositAmount(String(Math.round(totalEstimated * 0.3)));
      }
    }
  };

  const handleToggleRoom = (rt: RoomAvailabilityResponse, opt: AvailableRoomOption) => {
    setSubmitError('');
    const exists = validPickedRooms.some((p) => p.roomId === opt.roomId);
    if (exists) {
      setPickedRooms((prev) => prev.filter((p) => p.roomId !== opt.roomId));
      return;
    }

    const pickedOfThisType = validPickedRooms.filter((p) => p.roomTypeId === rt.roomTypeId).length;
    if (pickedOfThisType >= rt.availableCount) {
      setSubmitError(
        `${rt.roomTypeName} hiện chỉ còn tối đa ${rt.availableCount} phòng trống trong khoảng ngày này.`
      );
      return;
    }

    const newEntry: PickedRoom = {
      roomTypeId: rt.roomTypeId,
      roomTypeName: rt.roomTypeName,
      pricePerNight: rt.pricePerNight,
      maxOccupancy:
        (rt.maxOccupancy ?? 2) + (rt.extraAdultsAllowed ?? 0) + (rt.extraChildrenAllowed ?? 0),
      roomId: opt.roomId,
      roomNumber: opt.roomNumber,
      floor: opt.floor,
      viewType: opt.viewType ?? rt.viewType,
      adults: Math.min(2, rt.maxOccupancy ?? 2),
      children: 0,
    };

    const nextPicked = [...validPickedRooms, newEntry];
    setPickedRooms(nextPicked);

    // Nếu đang ở chế độ Đặt trước và chưa nhập cọc, tự gợi ý cọc 30%
    if (mode === 'direct' && depositAmount === '') {
      const nextTotal = nextPicked.reduce((sum, r) => sum + r.pricePerNight * nights, 0);
      setDepositAmount(String(Math.round(nextTotal * 0.3)));
    }
  };

  const handleLookupGuest = async () => {
    const q = lookupInput.trim();
    if (!q) return;

    setIsLookingUp(true);
    setLookupMessage(null);
    setSubmitError('');

    try {
      let found: GuestResponse | null = null;
      // 1. Thử tìm theo SĐT trước nếu dạng số điện thoại VN (10-11 số bắt đầu bằng 0 hoặc +84)
      if (/^(0|\+84)\d{8,10}$/.test(q)) {
        try {
          const res = await guestApi.lookupGuestByPhone(q);
          if (res.success && res.data?.id) found = res.data;
        } catch {
          // Tiếp tục thử tìm theo CCCD / từ khóa
        }
      }

      // 2. Thử tìm theo số giấy tờ (CCCD 12 số hoặc Passport)
      if (!found) {
        const guessedType = /^\d{12}$/.test(q) ? 'CITIZEN_ID' : 'PASSPORT';
        try {
          const res = await guestApi.lookupGuest(guessedType, q);
          if (res.success && res.data?.id) found = res.data;
        } catch {
          // Tiếp tục fallback tìm kiếm danh sách CRM
        }
      }

      // 3. Fallback searchGuests theo keyword
      if (!found) {
        try {
          const searchRes = await guestApi.searchGuests({ keyword: q }, 0, 5);
          if (searchRes.success && searchRes.data?.items?.length) {
            found = searchRes.data.items[0];
          }
        } catch {
          // Không tìm thấy
        }
      }

      if (found) {
        setMatchedGuest(found);
        setGuestName(found.fullName || '');
        setPhone(found.phoneNumber || found.phone || '');
        setIdType(found.idType === 'PASSPORT' ? 'PASSPORT' : 'CITIZEN_ID');
        setIdNumber(found.idNumber || '');
        setEmail(found.email || '');
        setFieldErrors({});
        setLookupMessage({
          type: found.isBlacklisted || found.status === 'BLACKLISTED' ? 'error' : 'success',
          text:
            found.isBlacklisted || found.status === 'BLACKLISTED'
              ? `Cảnh báo: Khách "${found.fullName}" đang nằm trong danh sách hạn chế (BLACKLISTED).`
              : `Đã nạp hồ sơ khách cũ: ${found.fullName}${found.vip ? ' ★ VIP' : ''} (${found.totalStays ?? found.totalBookings ?? 0} lượt lưu trú).`,
        });
      } else {
        setMatchedGuest(null);
        setLookupMessage({
          type: 'info',
          text: 'Chưa có hồ sơ khách trong hệ thống — hãy điền thông tin bên dưới để tạo mới tự động.',
        });
        if (/^(0|\+84)\d{8,10}$/.test(q)) setPhone(q);
        else if (/^\d{12}$/.test(q)) {
          setIdType('CITIZEN_ID');
          setIdNumber(q);
        }
      }
    } finally {
      setIsLookingUp(false);
    }
  };

  const handleClearMatchedGuest = () => {
    setMatchedGuest(null);
    setLookupMessage(null);
    setGuestName('');
    setPhone('');
    setIdNumber('');
    setEmail('');
    setFieldErrors({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    if (!isDateRangeValid) {
      setSubmitError('Ngày trả phòng phải sau ngày nhận phòng ít nhất 1 đêm.');
      return;
    }

    if (validPickedRooms.length === 0) {
      setSubmitError(
        mode === 'walkin'
          ? 'Vui lòng chọn ít nhất 1 số phòng đang Trống sạch để nhận khách vãng lai.'
          : 'Vui lòng chọn ít nhất 1 số phòng trống cho đơn đặt phòng.'
      );
      return;
    }

    if (matchedGuest && (matchedGuest.isBlacklisted || matchedGuest.status === 'BLACKLISTED')) {
      setSubmitError('Không thể tạo đơn cho khách đang bị hạn chế (BLACKLISTED).');
      return;
    }

    const errors: Record<string, string> = {};
    if (!guestName.trim()) errors.guestName = 'Vui lòng nhập họ tên khách hàng.';
    if (!phone.trim() || !isValidPhone(phone.trim())) {
      errors.phone = 'Số điện thoại không hợp lệ (VD: 0912345678).';
    }
    if (!matchedGuest) {
      if (!idNumber.trim()) {
        errors.idNumber = 'Vui lòng nhập số CCCD hoặc Hộ chiếu cho khách mới.';
      } else if (idType === 'CITIZEN_ID' && !isValidCitizenId(idNumber.trim())) {
        errors.idNumber = 'Số CCCD phải gồm đúng 12 chữ số.';
      } else if (idType === 'PASSPORT' && !isValidPassport(idNumber.trim())) {
        errors.idNumber = 'Số Hộ chiếu không đúng định dạng (VD: B1234567).';
      }
    }
    if (email.trim() && !isValidEmail(email.trim())) {
      errors.email = 'Địa chỉ email không đúng định dạng.';
    }

    const parsedDeposit = depositAmount.trim() === '' ? 0 : Number(depositAmount);
    if (Number.isNaN(parsedDeposit) || parsedDeposit < 0) {
      errors.depositAmount = 'Tiền cọc không được âm.';
    } else if (parsedDeposit > totalEstimated && totalEstimated > 0) {
      errors.depositAmount = 'Tiền cọc không nên lớn hơn tổng tiền phòng dự kiến.';
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);
    try {
      const result = await frontofficeApi.createCounterBooking({
        guestId: matchedGuest?.id,
        guestName: guestName.trim(),
        idType,
        idNumber: idNumber.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        checkInDate: effectiveCheckIn,
        checkOutDate,
        items: validPickedRooms.map((r) => ({
          roomTypeId: r.roomTypeId,
          roomId: r.roomId,
          adults: r.adults,
          children: r.children,
        })),
        depositAmount: parsedDeposit,
        note: note.trim() || undefined,
        checkInImmediately: mode === 'walkin',
      });

      if (!result.success || !result.data) {
        throw new Error(result.message || 'Không thể hoàn tất tạo đơn tại quầy.');
      }

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['adminBookings'] }),
        queryClient.invalidateQueries({ queryKey: ['floorPlan'] }),
        queryClient.invalidateQueries({ queryKey: ['arrivals'] }),
        queryClient.invalidateQueries({ queryKey: ['counterAvailability'] }),
      ]);

      onSuccess(result.data, mode === 'walkin');
      onClose();
    } catch (err: unknown) {
      setSubmitError(getErrorMessage(err, 'Không thể tạo đơn đặt phòng tại quầy. Vui lòng thử lại.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Tạo Đơn Tại Quầy & Nhận Khách Vãng Lai"
      maxWidth="2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* 1. Chuyển đổi nhanh 2 chế độ cho Lễ tân */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
          <button
            type="button"
            onClick={() => handleModeChange('walkin')}
            className={`py-2.5 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              mode === 'walkin'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Zap className="w-4 h-4 shrink-0" />
            <span>Khách vãng lai — Nhận phòng ngay</span>
          </button>

          <button
            type="button"
            onClick={() => handleModeChange('direct')}
            className={`py-2.5 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              mode === 'direct'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <CalendarPlus className="w-4 h-4 shrink-0" />
            <span>Đặt trước tại quầy (Direct Booking)</span>
          </button>
        </div>

        {submitError && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-medium flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        {/* 2. Thời gian lưu trú */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              1. Thời gian lưu trú
            </h3>
            <span className="text-xs font-bold text-blue-700">
              {isDateRangeValid
                ? `${formatDate(effectiveCheckIn)} → ${formatDate(checkOutDate)} (${nights} đêm)`
                : 'Khoảng ngày chưa hợp lệ'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              label="Ngày nhận phòng"
              type="date"
              min={today}
              value={effectiveCheckIn}
              disabled={mode === 'walkin'}
              onChange={(e) => {
                const nextIn = e.target.value;
                setCheckInDate(nextIn);
                if (nextIn && checkOutDate <= nextIn) {
                  setCheckOutDate(addDaysToIso(nextIn, 1));
                }
              }}
              required
            />

            <Input
              label="Ngày trả phòng"
              type="date"
              min={addDaysToIso(effectiveCheckIn || today, 1)}
              value={checkOutDate}
              onChange={(e) => setCheckOutDate(e.target.value)}
              required
            />

            <Input
              label="Số đêm nhanh"
              type="number"
              min={1}
              max={30}
              value={nights}
              onChange={(e) => {
                const n = Math.max(1, Math.min(30, Number(e.target.value) || 1));
                setCheckOutDate(addDaysToIso(effectiveCheckIn || today, n));
              }}
            />
          </div>
        </div>

        {/* 3. Chọn phòng & đúng số phòng trống */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <DoorOpen className="w-4 h-4 text-blue-600" />
              2. Chọn loại phòng &amp; số phòng cụ thể
            </h3>
            <span className="text-xs font-semibold text-slate-500">
              {mode === 'walkin'
                ? 'Chỉ chọn được phòng đang Trống sạch (VACANT_CLEAN)'
                : 'Chọn 1 hoặc nhiều số phòng trống theo ngày đã chọn'}
            </span>
          </div>

          {availabilityQuery.isPending || (mode === 'walkin' && floorPlanQuery.isPending) ? (
            <p className="text-xs text-slate-500 py-4 text-center">
              Đang kiểm tra quỹ phòng trống thực tế...
            </p>
          ) : availabilityQuery.isError ? (
            <p className="text-xs text-rose-600 py-2">
              Không tải được danh sách phòng trống. Vui lòng thử lại.
            </p>
          ) : availabilityList.length === 0 ? (
            <p className="text-xs text-slate-500 py-2">Hiện chưa có loại phòng nào mở bán.</p>
          ) : (
            <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
              {availabilityList.map((rt) => {
                const roomOptions = rt.availableRooms ?? [];
                const pickedCountForType = validPickedRooms.filter(
                  (p) => p.roomTypeId === rt.roomTypeId
                ).length;

                return (
                  <div
                    key={rt.roomTypeId}
                    className="p-3 rounded-xl bg-white border border-slate-200 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-bold text-sm text-slate-900">{rt.roomTypeName}</span>
                        {rt.roomCategoryName && (
                          <span className="ml-2 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                            {rt.roomCategoryName}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-right">
                        <strong className="text-blue-700">{formatCurrency(rt.pricePerNight)}</strong>
                        <span className="text-slate-400"> / đêm</span>
                        <span className="ml-2 text-slate-500">
                          (Còn {rt.availableCount} phòng)
                        </span>
                      </div>
                    </div>

                    {roomOptions.length === 0 ? (
                      <p className="text-[11px] text-slate-400 italic">
                        Chưa có phòng vật lý khả dụng.
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {roomOptions.map((opt) => {
                          const isPicked = validPickedRooms.some((p) => p.roomId === opt.roomId);
                          const liveStatus = roomStatusById.get(opt.roomId);
                          const blockedByDirty =
                            mode === 'walkin' && Boolean(liveStatus) && liveStatus !== 'VACANT_CLEAN';
                          const reachedCap =
                            !isPicked && pickedCountForType >= rt.availableCount;
                          const isDisabled = !opt.available || blockedByDirty || reachedCap;
                          const viewLabel = formatRoomViewLabel(opt.viewType ?? rt.viewType);

                          return (
                            <button
                              key={opt.roomId}
                              type="button"
                              disabled={isDisabled}
                              onClick={() => handleToggleRoom(rt, opt)}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs transition-all ${
                                isPicked
                                  ? 'bg-blue-600 text-white border-blue-600 font-bold shadow-xs cursor-pointer'
                                  : isDisabled
                                  ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                                  : 'bg-white text-slate-800 border-slate-200 hover:border-blue-500 hover:bg-blue-50/50 cursor-pointer'
                              }`}
                            >
                              {isPicked && <Check className="w-3.5 h-3.5 shrink-0" />}
                              <span
                                className={`font-mono font-bold ${
                                  !opt.available || blockedByDirty ? 'line-through' : ''
                                }`}
                              >
                                P.{opt.roomNumber}
                              </span>
                              <span
                                className={`text-[10px] ${
                                  isPicked ? 'text-white/90' : 'text-slate-500'
                                }`}
                              >
                                {formatRoomFloor(opt.floor)}
                                {viewLabel ? ` · ${viewLabel}` : ''}
                              </span>
                              {!opt.available ? (
                                <span className="text-[10px] px-1 rounded bg-slate-200 text-slate-500">
                                  Đã đặt
                                </span>
                              ) : blockedByDirty ? (
                                <span className="text-[10px] px-1 rounded bg-amber-100 text-amber-800">
                                  {liveStatus === 'OCCUPIED' ? 'Đang ở' : 'Chưa dọn'}
                                </span>
                              ) : null}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Danh sách phòng đã chọn + số khách từng phòng */}
          {validPickedRooms.length > 0 && (
            <div className="pt-2 border-t border-slate-200 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                <span>Phòng đã chọn ({validPickedRooms.length} phòng):</span>
                <span className="text-blue-700 text-sm">
                  Tạm tính {nights} đêm: {formatCurrency(totalEstimated)}
                </span>
              </div>
              <div className="space-y-1.5">
                {validPickedRooms.map((item) => (
                  <div
                    key={item.roomId}
                    className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white border border-blue-200 text-xs"
                  >
                    <div>
                      <span className="font-mono font-bold text-blue-700 mr-1.5">
                        Phòng {item.roomNumber}
                      </span>
                      <span className="font-semibold text-slate-800">{item.roomTypeName}</span>
                      <span className="text-slate-500 ml-1.5">
                        ({formatRoomFloor(item.floor)}
                        {formatRoomViewLabel(item.viewType)
                          ? ` · ${formatRoomViewLabel(item.viewType)}`
                          : ''}
                        )
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="inline-flex items-center gap-1 text-[11px] text-slate-600">
                        NL:
                        <input
                          type="number"
                          min={1}
                          max={Math.max(1, item.maxOccupancy)}
                          value={item.adults}
                          onChange={(e) => {
                            const val = Math.max(1, Number(e.target.value) || 1);
                            setPickedRooms((prev) =>
                              prev.map((p) => (p.roomId === item.roomId ? { ...p, adults: val } : p))
                            );
                          }}
                          className="w-12 px-1.5 py-0.5 rounded border border-slate-300 text-center font-bold"
                        />
                      </label>
                      <label className="inline-flex items-center gap-1 text-[11px] text-slate-600">
                        TE:
                        <input
                          type="number"
                          min={0}
                          max={4}
                          value={item.children}
                          onChange={(e) => {
                            const val = Math.max(0, Number(e.target.value) || 0);
                            setPickedRooms((prev) =>
                              prev.map((p) =>
                                p.roomId === item.roomId ? { ...p, children: val } : p
                              )
                            );
                          }}
                          className="w-12 px-1.5 py-0.5 rounded border border-slate-300 text-center font-bold"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setPickedRooms((prev) => prev.filter((p) => p.roomId !== item.roomId))
                        }
                        className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                        title={`Bỏ Phòng ${item.roomNumber}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 4. Thông tin khách hàng (có tra nhanh khách cũ) */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <User className="w-4 h-4 text-blue-600" />
              3. Thông tin khách hàng
            </h3>
            {matchedGuest && (
              <button
                type="button"
                onClick={handleClearMatchedGuest}
                className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
              >
                + Đổi sang nhập khách mới
              </button>
            )}
          </div>

          {/* Ô tra cứu khách cũ */}
          <div className="flex gap-2">
            <input
              type="text"
              value={lookupInput}
              onChange={(e) => setLookupInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  void handleLookupGuest();
                }
              }}
              placeholder="Tra nhanh khách cũ theo SĐT, số CCCD/Hộ chiếu hoặc họ tên..."
              className="flex-1 px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <Button
              type="button"
              variant="secondary"
              size="sm"
              isLoading={isLookingUp}
              onClick={() => void handleLookupGuest()}
              leftIcon={<Search className="w-3.5 h-3.5" />}
            >
              Tìm khách
            </Button>
          </div>

          {lookupMessage && (
            <div
              className={`px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-2 ${
                lookupMessage.type === 'success'
                  ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                  : lookupMessage.type === 'error'
                  ? 'bg-rose-50 border border-rose-200 text-rose-700'
                  : 'bg-blue-50 border border-blue-200 text-blue-800'
              }`}
            >
              {lookupMessage.type === 'success' ? (
                <UserCheck className="w-4 h-4 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              )}
              <span>{lookupMessage.text}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Họ và tên khách"
              value={guestName}
              onChange={(e) => {
                setGuestName(e.target.value);
                setMatchedGuest(null);
              }}
              placeholder="Nguyễn Văn A"
              error={fieldErrors.guestName}
              required
            />
            <Input
              label="Số điện thoại"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                setMatchedGuest(null);
              }}
              placeholder="0912345678"
              error={fieldErrors.phone}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Select
              label="Loại giấy tờ"
              value={idType}
              onChange={(e) => {
                setIdType(e.target.value as 'CITIZEN_ID' | 'PASSPORT');
                setMatchedGuest(null);
              }}
              options={[
                { value: 'CITIZEN_ID', label: 'CCCD (12 số)' },
                { value: 'PASSPORT', label: 'Hộ chiếu (Passport)' },
              ]}
            />
            <Input
              label="Số CCCD / Hộ chiếu"
              value={idNumber}
              onChange={(e) => {
                setIdNumber(e.target.value);
                setMatchedGuest(null);
              }}
              placeholder={idType === 'CITIZEN_ID' ? '001202001234' : 'B1234567'}
              error={fieldErrors.idNumber}
              required={!matchedGuest}
            />
            <Input
              label="Email (Tùy chọn)"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="khach@gmail.com"
              error={fieldErrors.email}
            />
          </div>
        </div>

        {/* 5. Tiền cọc tại quầy & Ghi chú */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Input
              label="Tiền cọc thu tại quầy (VND)"
              type="number"
              min={0}
              step={10000}
              value={depositAmount}
              onChange={(e) => setDepositAmount(e.target.value)}
              placeholder="0"
              error={fieldErrors.depositAmount}
            />
            {totalEstimated > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="text-slate-500">Chọn nhanh:</span>
                {[
                  { label: '0 đ', val: 0 },
                  { label: '30%', val: Math.round(totalEstimated * 0.3) },
                  { label: '50%', val: Math.round(totalEstimated * 0.5) },
                  { label: '100%', val: totalEstimated },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setDepositAmount(String(preset.val))}
                    className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-blue-100 text-slate-700 font-semibold cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            )}
            <p className="text-[11px] text-slate-500 leading-snug">
              {mode === 'walkin'
                ? 'Nếu thu cọc/trả trước tiền mặt ngay lúc Check-in, hệ thống sẽ tự ghi phiếu thu vào hóa đơn.'
                : 'Nhập tiền cọc > 0 đ để xác nhận đơn ngay (CONFIRMED) & ghi phiếu thu; để 0 đ đơn sẽ ở trạng thái Chờ cọc (5 phút).'}
            </p>
          </div>

          <Input
            label="Ghi chú lễ tân (Tùy chọn)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Khách nhận phòng sớm, yêu cầu hóa đơn VAT..."
          />
        </div>

        {/* 6. Action footer */}
        <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-600">
            {validPickedRooms.length > 0 ? (
              <>
                Tổng tạm tính:{' '}
                <strong className="text-base text-blue-700">
                  {formatCurrency(totalEstimated)}
                </strong>{' '}
                ({validPickedRooms.length} phòng · {nights} đêm)
              </>
            ) : (
              <span>Chọn ít nhất 1 phòng trống ở bước 2 để tiếp tục</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
              Hủy
            </Button>
            <Button
              type="submit"
              variant="primary"
              isLoading={isSubmitting}
              disabled={validPickedRooms.length === 0 || !isDateRangeValid}
            >
              {mode === 'walkin'
                ? `Tạo đơn & Check-in ngay (${validPickedRooms.length} phòng)`
                : `Tạo đơn đặt tại quầy (${validPickedRooms.length} phòng)`}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
};
