import React, { useState, useEffect, useCallback } from 'react';
import { Modal } from '../../../components/ui/Modal';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { Button } from '../../../components/ui/Button';
import type { RoomResponse } from '../../property/types/room.types';
import type {
  BookingDetailResponse,
  AutoAssignSuggestionResponse,
} from '../../booking/types/booking.types';
import { bookingApi } from '../../booking/services/bookingApi';
import { frontofficeApi } from '../services/frontofficeApi';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { formatRoomFloor, formatRoomViewLabel } from '../../../constants/roomView';
import { lodgingKindLabel } from '../../property/constants/lodging';
import { formatCurrency } from '../../../utils/formatCurrency';
import { formatDate } from '../../../utils/formatDate';
import { isValidCitizenId, isValidPassport, isValidPhone } from '../../../utils/validationHelper';
import {
  User,
  Phone,
  Search,
  Zap,
  CalendarCheck,
  CheckCircle2,
  Wand2,
  AlertTriangle,
} from 'lucide-react';

interface CheckInModalProps {
  isOpen: boolean;
  onClose: () => void;
  room: RoomResponse | null;
  initialBookingCode?: string;
  onSuccess: () => void;
}

export const CheckInModal: React.FC<CheckInModalProps> = ({
  isOpen,
  onClose,
  room,
  initialBookingCode,
  onSuccess,
}) => {
  const [activeTab, setActiveTab] = useState<'reserved' | 'walkin'>('reserved');

  // --- State Tab 1: Khách đã đặt trước (hỗ trợ 1 hoặc nhiều phòng + Auto-Assign) ---
  const [bookingCode, setBookingCode] = useState(initialBookingCode || '');
  const [foundBooking, setFoundBooking] = useState<BookingDetailResponse | null>(null);
  const [suggestion, setSuggestion] = useState<AutoAssignSuggestionResponse | null>(null);
  const [selectedRoomsByItem, setSelectedRoomsByItem] = useState<Record<string, string>>({});
  const [isSearchingBooking, setIsSearchingBooking] = useState(false);
  const [isLoadingSuggestion, setIsLoadingSuggestion] = useState(false);
  const [searchError, setSearchError] = useState('');

  // --- State Tab 2: Khách vãng lai nhận ngay (Walk-in) ---
  const [walkInData, setWalkInData] = useState({
    guestName: '',
    idType: 'CITIZEN_ID' as 'CITIZEN_ID' | 'PASSPORT',
    idNumber: '',
    phone: '',
    email: '',
    nights: 1,
    note: '',
  });

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [generalError, setGeneralError] = useState('');

  const loadSmartSuggestions = useCallback(
    async (booking: BookingDetailResponse, preferClickedRoom: boolean) => {
      const bookingId = booking.id || booking.bookingId || '';
      if (!bookingId) return;

      setIsLoadingSuggestion(true);
      setGeneralError('');
      try {
        const res = await bookingApi.getSuggestedRooms(bookingId);
        if (res.success && res.data) {
          setSuggestion(res.data);

          const initialMap: Record<string, string> = {};
          const usedRoomIds = new Set<string>();
          let clickedRoomConsumed = false;

          for (const item of res.data.itemSuggestions) {
            if (item.currentAssignedRoomId) {
              initialMap[item.bookingItemId] = item.currentAssignedRoomId;
              usedRoomIds.add(item.currentAssignedRoomId);
              continue;
            }

            // Nếu lễ tân mở Check-in từ 1 phòng cụ thể trên sơ đồ và phòng đó hợp lệ cho item đầu tiên
            if (
              preferClickedRoom &&
              room &&
              !clickedRoomConsumed &&
              item.roomTypeId === room.roomTypeId &&
              item.candidateRooms.some((c) => c.id === room.id) &&
              !usedRoomIds.has(room.id)
            ) {
              initialMap[item.bookingItemId] = room.id;
              usedRoomIds.add(room.id);
              clickedRoomConsumed = true;
              continue;
            }

            if (item.suggestedRoom && !usedRoomIds.has(item.suggestedRoom.id)) {
              initialMap[item.bookingItemId] = item.suggestedRoom.id;
              usedRoomIds.add(item.suggestedRoom.id);
            } else {
              const fallback = item.candidateRooms.find((c) => !usedRoomIds.has(c.id));
              if (fallback) {
                initialMap[item.bookingItemId] = fallback.id;
                usedRoomIds.add(fallback.id);
              }
            }
          }

          setSelectedRoomsByItem(initialMap);
        }
      } catch (err: unknown) {
        const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
        setGeneralError(msg || 'Không tải được gợi ý phân phòng tự động.');
      } finally {
        setIsLoadingSuggestion(false);
      }
    },
    [room]
  );

  const runLookupBooking = useCallback(
    async (codeToSearch: string) => {
      if (!codeToSearch.trim()) {
        setSearchError('Vui lòng nhập mã đơn đặt phòng (Ví dụ: BK-20261124-0001)');
        return;
      }

      setSearchError('');
      setGeneralError('');
      setIsSearchingBooking(true);
      setFoundBooking(null);
      setSuggestion(null);
      setSelectedRoomsByItem({});

      try {
        const res = await bookingApi.getBookingByCode(codeToSearch.trim());
        if (res.success && res.data) {
          setFoundBooking(res.data);
          if (res.data.status === 'CONFIRMED' || res.data.status === 'PENDING') {
            await loadSmartSuggestions(res.data, Boolean(room));
          }
        } else {
          setSearchError('Không tìm thấy đơn đặt phòng với mã đã nhập');
        }
      } catch {
        setSearchError('Không tìm thấy đơn đặt phòng hoặc mã không hợp lệ');
      } finally {
        setIsSearchingBooking(false);
      }
    },
    [loadSmartSuggestions, room]
  );

  useEffect(() => {
    if (!isOpen || !initialBookingCode) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await bookingApi.getBookingByCode(initialBookingCode.trim());
        if (cancelled) return;
        if (res.success && res.data) {
          setFoundBooking(res.data);
          if (res.data.status === 'CONFIRMED' || res.data.status === 'PENDING') {
            await loadSmartSuggestions(res.data, Boolean(room));
          }
        } else {
          setSearchError('Không tìm thấy đơn đặt phòng với mã đã nhập');
        }
      } catch {
        if (!cancelled) {
          setSearchError('Không tìm thấy đơn đặt phòng hoặc mã không hợp lệ');
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isOpen, initialBookingCode, loadSmartSuggestions, room]);

  if (!isOpen) return null;

  const canBookingCheckIn =
    foundBooking?.status === 'CONFIRMED' || foundBooking?.status === 'PENDING';
  const allItemsPreAssigned = Boolean(
    suggestion &&
      suggestion.itemSuggestions.length > 0 &&
      suggestion.itemSuggestions.every((item) => Boolean(item.currentAssignedRoomId))
  );

  const handleApplyPureAutoAssign = () => {
    if (!suggestion) return;
    const nextMap: Record<string, string> = {};
    const used = new Set<string>();
    for (const item of suggestion.itemSuggestions) {
      if (item.currentAssignedRoomId) {
        nextMap[item.bookingItemId] = item.currentAssignedRoomId;
        used.add(item.currentAssignedRoomId);
      } else if (item.suggestedRoom && !used.has(item.suggestedRoom.id)) {
        nextMap[item.bookingItemId] = item.suggestedRoom.id;
        used.add(item.suggestedRoom.id);
      }
    }
    setSelectedRoomsByItem(nextMap);
    setGeneralError('');
  };

  const handleConfirmReservedCheckIn = async () => {
    if (!foundBooking || !suggestion) return;

    const roomAssignments: { bookingItemId: string; roomId: string }[] = [];
    const chosenRoomIds = new Set<string>();

    for (const item of suggestion.itemSuggestions) {
      const assignedId = selectedRoomsByItem[item.bookingItemId];
      if (!assignedId) {
        setGeneralError(
          `Vui lòng chọn số phòng vật lý cho "${item.roomTypeName || item.roomTypeId}".`
        );
        return;
      }
      if (chosenRoomIds.has(assignedId)) {
        setGeneralError('Không được gán trùng 1 số phòng vật lý cho nhiều mục trong cùng đơn.');
        return;
      }
      chosenRoomIds.add(assignedId);
      roomAssignments.push({
        bookingItemId: item.bookingItemId,
        roomId: assignedId,
      });
    }

    setIsSubmitting(true);
    setGeneralError('');
    try {
      const result = await frontofficeApi.checkIn(
        foundBooking.id || foundBooking.bookingId || '',
        {
          roomAssignments,
          note: `Lễ tân hoàn tất Check-in (${roomAssignments.length} phòng)`,
        }
      );
      if (!result.success) throw new Error(result.message);

      onSuccess();
      onClose();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setGeneralError(msg || 'Lỗi trong quá trình Check-in, vui lòng thử lại');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmWalkIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!room) return;
    setGeneralError('');
    const errors: Record<string, string> = {};

    if (!walkInData.guestName.trim()) {
      errors.guestName = 'Họ tên khách hàng không được để trống';
    }

    if (!walkInData.idNumber.trim()) {
      errors.idNumber = 'Số giấy tờ định danh không được để trống';
    } else {
      if (walkInData.idType === 'CITIZEN_ID' && !isValidCitizenId(walkInData.idNumber)) {
        errors.idNumber = 'Số CCCD phải gồm đúng 12 chữ số hợp lệ';
      } else if (walkInData.idType === 'PASSPORT' && !isValidPassport(walkInData.idNumber)) {
        errors.idNumber = 'Số Hộ chiếu không đúng định dạng (VD: B1234567)';
      }
    }

    if (!walkInData.phone.trim() || !isValidPhone(walkInData.phone)) {
      errors.phone = 'Số điện thoại không hợp lệ';
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);
    try {
      await frontofficeApi.walkInCheckIn({
        roomId: room.id,
        roomTypeId: room.roomTypeId || '',
        guestName: walkInData.guestName.trim(),
        idType: walkInData.idType,
        idNumber: walkInData.idNumber.trim(),
        phone: walkInData.phone.trim(),
        email: walkInData.email.trim() || undefined,
        nights: Number(walkInData.nights) || 1,
        note: walkInData.note.trim() || undefined,
      });

      onSuccess();
      onClose();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setGeneralError(msg || 'Lỗi khi khởi tạo đơn nhận phòng vãng lai');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex flex-wrap items-center gap-2.5">
          <span>
            {room ? `Check-in Phòng ${room.roomNumber}` : 'Xác Nhận Check-in Theo Mã Đặt Phòng'}
          </span>
          {room && (
            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-bold">
              {room.roomTypeName || 'Tiêu chuẩn'}
            </span>
          )}
        </div>
      }
      maxWidth="lg"
    >
      <div className="space-y-4">
        {/* Toggle Tabs: Khách Đặt Trước vs Khách Vãng Lai (chỉ hiện Walk-in khi bấm từ 1 phòng cụ thể) */}
        {room && (
          <div className="flex p-1 bg-slate-100 rounded-xl select-none">
            <button
              type="button"
              onClick={() => setActiveTab('reserved')}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
                activeTab === 'reserved'
                  ? 'bg-white text-blue-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <CalendarCheck className="w-4 h-4" />
              <span>Khách Có Đặt Trước (Auto-Assign)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('walkin')}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
                activeTab === 'walkin'
                  ? 'bg-white text-blue-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Zap className="w-4 h-4" />
              <span>Khách Vãng Lai (Walk-in)</span>
            </button>
          </div>
        )}

        {generalError && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-medium flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{generalError}</span>
          </div>
        )}

        {/* TAB 1: KHÁCH ĐẶT TRƯỚC + SMART AUTO-ASSIGN */}
        {activeTab === 'reserved' && (
          <div className="space-y-4 pt-1">
            <div className="flex gap-2">
              <Input
                label="Mã đơn đặt phòng (Booking Code)"
                value={bookingCode}
                onChange={(e) => setBookingCode(e.target.value.toUpperCase())}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    void runLookupBooking(bookingCode);
                  }
                }}
                placeholder="Nhập mã khách đọc, VD: BK-20261202-0001"
                error={searchError}
                className="font-mono uppercase font-bold"
              />
              <div className="flex items-end pb-0.5">
                <Button
                  type="button"
                  variant="primary"
                  onClick={() => void runLookupBooking(bookingCode)}
                  isLoading={isSearchingBooking}
                  leftIcon={<Search className="w-4 h-4" />}
                >
                  Tìm đơn
                </Button>
              </div>
            </div>

            {foundBooking && (
              <div className="p-4 bg-blue-50/50 border border-blue-200 rounded-2xl space-y-4 animate-fadeIn">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-mono font-black text-blue-900 uppercase tracking-wide">
                    Đơn đặt: {foundBooking.bookingCode}
                  </span>
                  <StatusBadge status={foundBooking.status} domain="booking" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
                  <div>
                    <span className="text-slate-500">Khách hàng:</span>{' '}
                    <strong>{foundBooking.customerName || foundBooking.guestName}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">SĐT:</span>{' '}
                    <strong>{foundBooking.customerPhone || foundBooking.guestPhone || 'N/A'}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">Lưu trú:</span>{' '}
                    <strong>
                      {formatDate(foundBooking.checkInDate)} ➔ {formatDate(foundBooking.checkOutDate)}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-500">Tổng tiền / Đã thanh toán:</span>{' '}
                    <strong>{formatCurrency(foundBooking.totalAmount)}</strong>{' '}
                    <span className="text-emerald-700 font-semibold">
                      (Đã thu: {formatCurrency(foundBooking.paidAmount || 0)})
                    </span>
                  </div>
                </div>

                {!canBookingCheckIn ? (
                  <div
                    className={`p-3.5 rounded-xl border text-xs font-semibold flex items-start gap-2 ${
                      foundBooking.status === 'CHECKED_IN'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-amber-50 border-amber-200 text-amber-900'
                    }`}
                  >
                    {foundBooking.status === 'CHECKED_IN' ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                        <span>
                          Đơn này <strong>đã xác nhận Check-in nhận phòng</strong>
                          {foundBooking.roomNumber ? ` (Phòng ${foundBooking.roomNumber})` : ''}. Không cần thao tác Check-in lại.
                        </span>
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                        <span>
                          Đơn đang ở trạng thái không thể Check-in ({foundBooking.status}). Vui lòng kiểm tra lại mã đơn với khách.
                        </span>
                      </>
                    )}
                  </div>
                ) : (
                  <>
                    {/* Chỉ hiển thị hộp sở thích/Auto-Assign khi còn phòng chưa được khách chọn sẵn, hoặc khi có ghi chú */}
                    {suggestion && (!allItemsPreAssigned || Boolean(suggestion.specialRequests)) && (
                      <div className="p-3 rounded-xl bg-white border border-blue-200/80 space-y-1.5 text-xs">
                        {!allItemsPreAssigned && (
                          <>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-bold text-slate-800">Sở thích xếp phòng của khách:</span>
                              <Button
                                type="button"
                                size="sm"
                                variant="secondary"
                                onClick={handleApplyPureAutoAssign}
                                className="text-[11px] font-bold h-7"
                              >
                                <Wand2 className="w-3.5 h-3.5 mr-1 text-indigo-600" />
                                Áp dụng gợi ý tối ưu
                              </Button>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold text-[11px]">
                                Tầng:{' '}
                                {suggestion.floorPreference === 'HIGH'
                                  ? 'Ưu tiên tầng cao'
                                  : suggestion.floorPreference === 'LOW'
                                  ? 'Ưu tiên tầng thấp'
                                  : 'Bất kỳ'}
                              </span>
                              {formatRoomViewLabel(suggestion.viewPreference) && (
                                <span className="px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200 font-bold text-[11px]">
                                  ✓ View: {formatRoomViewLabel(suggestion.viewPreference)}
                                </span>
                              )}
                              {suggestion.preferQuietRoom && (
                                <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 font-bold text-[11px]">
                                  ✓ Phòng yên tĩnh
                                </span>
                              )}
                              {suggestion.preferAdjacentRooms && (
                                <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 font-bold text-[11px]">
                                  ✓ Xếp phòng gần nhau
                                </span>
                              )}
                            </div>
                          </>
                        )}
                        {suggestion.specialRequests && (
                          <span className="text-slate-600 italic block">
                            Ghi chú của khách: &quot;{suggestion.specialRequests}&quot;
                          </span>
                        )}
                      </div>
                    )}

                    {/* Phân phòng cho từng BookingItem */}
                    {isLoadingSuggestion ? (
                      <p className="text-xs text-slate-500 text-center py-4">
                        Đang kiểm tra tình trạng phòng sạch sẵn sàng nhận phòng...
                      </p>
                    ) : suggestion ? (
                      <div className="space-y-3">
                        {suggestion.itemSuggestions.map((item, idx) => {
                          const currentVal = selectedRoomsByItem[item.bookingItemId] || '';
                          return (
                            <div
                              key={item.bookingItemId}
                              className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-2"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="text-xs">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <strong className="text-slate-900">
                                      Phòng #{idx + 1}: {item.roomTypeName}
                                    </strong>
                                    {item.currentAssignedRoomNumber && (
                                      <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200 font-bold text-[10px]">
                                        Khách đã chọn {item.currentAssignedRoomNumber}
                                      </span>
                                    )}
                                  </div>
                                  <span className="text-slate-500 block">
                                    {item.roomCategoryName ? `Hạng ${item.roomCategoryName} · ` : ''}
                                    {item.bedConfiguration ? `${item.bedConfiguration} · ` : ''}
                                    {item.adults || 1} người lớn
                                    {item.children ? `, ${item.children} trẻ em` : ''}
                                  </span>
                                </div>

                                <select
                                  aria-label={`Chọn phòng/căn cho ${item.roomTypeName || item.bookingItemId}`}
                                  value={currentVal}
                                  onChange={(e) =>
                                    setSelectedRoomsByItem((prev) => ({
                                      ...prev,
                                      [item.bookingItemId]: e.target.value,
                                    }))
                                  }
                                  className="px-3 py-1.5 text-xs font-bold bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-[180px]"
                                >
                                  <option value="">Chọn phòng/căn trống sạch</option>
                                  {item.candidateRooms.map((cand) => {
                                    const candView = formatRoomViewLabel(
                                      cand.effectiveViewType || cand.viewType || cand.roomTypeViewType
                                    );
                                    const description = [`${lodgingKindLabel(cand.lodgingKind)} ${cand.roomNumber}`,
                                      cand.zoneName, cand.floor != null ? formatRoomFloor(cand.floor) : undefined,
                                      candView].filter(Boolean).join(' · ');
                                    return (
                                      <option key={cand.id} value={cand.id}>
                                        {description}
                                        {item.suggestedRoom?.id === cand.id ? ' ★ Gợi ý' : ''}
                                      </option>
                                    );
                                  })}
                                </select>
                              </div>

                              {item.matchReasons && item.matchReasons.length > 0 && (
                                <div className="flex flex-wrap gap-1.5">
                                  {item.matchReasons.map((reason, rIdx) => (
                                    <span
                                      key={rIdx}
                                      className="text-[11px] px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200/80 font-medium"
                                    >
                                      ✓ {reason}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          );
                        })}

                        <div className="pt-2 border-t border-blue-200/60 flex flex-wrap items-center justify-between gap-3">
                          <div className="text-xs text-emerald-700 font-semibold flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>
                              Sẵn sàng bàn giao {Object.keys(selectedRoomsByItem).length}/
                              {suggestion.itemSuggestions.length} phòng
                            </span>
                          </div>
                          <Button
                            type="button"
                            variant="primary"
                            size="sm"
                            onClick={handleConfirmReservedCheckIn}
                            isLoading={isSubmitting}
                          >
                            Xác nhận khách đã Check-in ({suggestion.itemSuggestions.length} phòng)
                          </Button>
                        </div>
                      </div>
                    ) : null}
                  </>
                )}
              </div>
            )}

            {!foundBooking && (
              <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                Nhập mã đặt phòng (VD: <span className="font-mono font-semibold text-slate-600">BK-20261202-0001</span>) do khách cung cấp để đối chiếu thông tin, kiểm tra số phòng và xác nhận Check-in lên hệ thống.
              </div>
            )}
          </div>
        )}

        {/* TAB 2: KHÁCH VÃNG LAI (WALK-IN) */}
        {activeTab === 'walkin' && room && (
          <form onSubmit={handleConfirmWalkIn} className="space-y-3.5 pt-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Họ tên khách lưu trú"
                leftIcon={<User className="w-4 h-4" />}
                value={walkInData.guestName}
                onChange={(e) => setWalkInData({ ...walkInData, guestName: e.target.value })}
                placeholder="Nguyễn Văn A"
                error={fieldErrors.guestName}
                required
              />

              <Input
                label="Số điện thoại liên hệ"
                leftIcon={<Phone className="w-4 h-4" />}
                value={walkInData.phone}
                onChange={(e) => setWalkInData({ ...walkInData, phone: e.target.value })}
                placeholder="0912345678"
                error={fieldErrors.phone}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Select
                label="Loại giấy tờ"
                value={walkInData.idType}
                onChange={(e) =>
                  setWalkInData({
                    ...walkInData,
                    idType: e.target.value as 'CITIZEN_ID' | 'PASSPORT',
                  })
                }
                options={[
                  { value: 'CITIZEN_ID', label: 'CCCD (12 số)' },
                  { value: 'PASSPORT', label: 'Hộ chiếu (Passport)' },
                ]}
                required
              />

              <div className="sm:col-span-2">
                <Input
                  label="Số CCCD / Hộ chiếu"
                  value={walkInData.idNumber}
                  onChange={(e) => setWalkInData({ ...walkInData, idNumber: e.target.value })}
                  placeholder="00120200..."
                  error={fieldErrors.idNumber}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Số đêm lưu trú"
                type="number"
                min={1}
                max={30}
                value={walkInData.nights}
                onChange={(e) => setWalkInData({ ...walkInData, nights: Number(e.target.value) })}
                required
              />

              <Input
                label="Email (Tùy chọn nhận hóa đơn)"
                type="email"
                value={walkInData.email}
                onChange={(e) => setWalkInData({ ...walkInData, email: e.target.value })}
                placeholder="khach@gmail.com"
              />
            </div>

            <Input
              label="Ghi chú lễ tân (Tùy chọn)"
              value={walkInData.note}
              onChange={(e) => setWalkInData({ ...walkInData, note: e.target.value })}
              placeholder="Khách check-in sớm, yêu cầu hóa đơn VAT..."
            />

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
              <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
                Hủy bỏ
              </Button>
              <Button type="submit" variant="primary" isLoading={isSubmitting}>
                Tạo Đơn & Nhận Phòng Ngay
              </Button>
            </div>
          </form>
        )}
      </div>
    </Modal>
  );
};
