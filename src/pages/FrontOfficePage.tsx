import { Link, useSearchParams } from 'react-router-dom';
import { ArrivalBoard } from '../features/frontoffice/components/ArrivalBoard';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import React, { useState, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { propertyApi } from '../features/property/services/propertyApi';
import { frontofficeApi } from '../features/frontoffice/services/frontofficeApi';
import { RoomMatrixGrid } from '../features/frontoffice/components/RoomMatrixGrid';
import { FloorFilter } from '../features/property/components/FloorFilter';
import { ResortZoneFilter } from '../features/property/components/ResortZoneFilter';
import { CheckInModal } from '../features/frontoffice/components/CheckInModal';
import { CheckOutModal } from '../features/frontoffice/components/CheckOutModal';
import { WalkInBookingModal } from '../features/frontoffice/components/WalkInBookingModal';
import { ExtraChargesForm } from '../features/frontoffice/components/ExtraChargesForm';
import { RoomStatusModal } from '../features/property/components/RoomStatusModal';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Button } from '../components/ui/Button';
import type { RoomResponse } from '../features/property/types/room.types';
import { ROOM_STATUS_OPTIONS, type RoomStatusType } from '../constants/roomStatus';
import type { ExtraChargePayload } from '../features/frontoffice/types/frontoffice.types';
import { useDocumentTitle } from '../hooks';
import { RefreshCw, CheckCircle2, Zap, KeyRound } from 'lucide-react';
import { getRoomStatusConfig } from '../utils/roomStatusHelper';

const statusOptions = [{ value: 'ALL', label: 'Tất cả trạng thái' }, ...ROOM_STATUS_OPTIONS];

export const FrontOfficePage: React.FC = () => {
  useDocumentTitle('Quầy lễ tân | Sơ đồ phân khu');
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCheckInCode = searchParams.get('checkInCode') || undefined;

  const [selectedFloor, setSelectedFloor] = useState<number | null>(null);
  const [zoneId, setZoneId] = useState('');
  const [activeRoom, setActiveRoom] = useState<RoomResponse | null>(null);
  const [checkInBookingCode, setCheckInBookingCode] = useState<string | undefined>(initialCheckInCode);
  const [modalType, setModalType] = useState<'checkin' | 'checkout' | 'charges' | 'status' | 'walkin' | null>(
    initialCheckInCode ? 'checkin' : null
  );
  const [lookupError, setLookupError] = useState('');
  const [lookingUp, setLookingUp] = useState(false);
  const [quickBookingCode, setQuickBookingCode] = useState('');
  const [keyword, setKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [feedbackMsg, setFeedbackMsg] = useState('');

  const {
    data: floorPlanRes,
    isLoading,
    isError,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: ['floorPlan'],
    queryFn: () => propertyApi.getFloorPlan(),
    refetchInterval: 15000,
  });

  const roomsInScope = useMemo(() => {
    const allRooms = (floorPlanRes?.data ?? []).flatMap((floor) => floor.rooms ?? []);
    return zoneId ? allRooms.filter((room) => room.zoneId === zoneId) : allRooms;
  }, [floorPlanRes?.data, zoneId]);

  const { floors, floorCounts } = useMemo(() => {
    const counts: Record<number, number> = {};
    for (const { floor } of roomsInScope) {
      if (floor != null) counts[floor] = (counts[floor] ?? 0) + 1;
    }
    return { floors: Object.keys(counts).map(Number).sort((a, b) => a - b), floorCounts: counts };
  }, [roomsInScope]);

  const searchTerm = keyword.trim().toLowerCase();
  const hasRoomFilter = statusFilter !== 'ALL' || searchTerm !== '' || selectedFloor !== null;
  const visibleRooms = roomsInScope.filter((room) =>
    (selectedFloor === null || room.floor === selectedFloor) &&
    (statusFilter === 'ALL' || room.status === statusFilter) &&
    `${room.roomNumber} ${room.currentBookingCode ?? ''}`.toLowerCase().includes(searchTerm)
  );

  const showToast = (msg: string) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(''), 4000);
  };

  const handleRoomClick = (room: RoomResponse) => {
    setActiveRoom(room);
    setCheckInBookingCode(undefined);
    if (room.status === 'VACANT_CLEAN') {
      setModalType('checkin');
    } else if (room.status === 'OCCUPIED') {
      setModalType('checkout');
    } else {
      setModalType('status');
    }
  };

  const handleArrivalCheckIn = (bookingCode: string) => {
    setActiveRoom(null);
    setCheckInBookingCode(bookingCode);
    setModalType('checkin');
  };

  const handleQuickBookingCheckIn = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = quickBookingCode.trim().toUpperCase();
    setActiveRoom(null);
    setCheckInBookingCode(cleaned || undefined);
    setModalType('checkin');
  };

  const lookupRoom = async () => {
    if (!keyword.trim() || lookingUp) return;
    setLookingUp(true); setLookupError('');
    try {
      const result = await propertyApi.getRoomByNumber(keyword.trim());
      if (!result.success) throw new Error(result.message);
      handleRoomClick(result.data);
    } catch { setLookupError('Không tìm được phòng theo số đã nhập.'); }
    finally { setLookingUp(false); }
  };

  const handleUpdateStatus = async (roomId: string, status: RoomStatusType, note?: string) => {
    await propertyApi.updateRoomStatus(roomId, { status, note });
    showToast(`Đã cập nhật trạng thái phòng thành công!`);
    refetch();
  };

  const handleAddExtraCharge = async (payload: ExtraChargePayload) => {
    await frontofficeApi.addExtraCharge(payload);
    showToast('Đã thêm phụ phí dịch vụ vào hóa đơn của phòng thành công!');
    refetch();
    setModalType(null);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* 1. Header & Bộ lọc Tầng */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Bàn lễ tân
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Theo dõi phòng, đón khách và xử lý trả phòng trong cùng một không gian làm việc.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <Button
            variant="primary"
            size="sm"
            onClick={() => setModalType('walkin')}
            leftIcon={<Zap className="w-4 h-4" />}
            className="font-bold shrink-0"
          >
            Nhận khách vãng lai / Tạo đơn
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => refetch()}
            isLoading={isRefetching}
            className="font-bold shrink-0"
          >
            <RefreshCw className={`w-4 h-4 mr-1.5 ${isRefetching ? 'animate-spin' : ''}`} />
            Làm mới
          </Button>

        </div>
      </div>

      {/* Thanh Check-in nhanh theo mã Booking khi khách đọc mã tại quầy */}
      <form
        onSubmit={handleQuickBookingCheckIn}
        className="rounded-2xl border border-blue-200 bg-blue-50/70 p-4 flex flex-col sm:flex-row sm:items-end gap-3"
      >
        <div className="flex-1">
          <Input
            label="Check-in nhanh theo mã đặt phòng (Booking Code)"
            placeholder="Khách đọc mã đơn, VD: BK-20261202-0001"
            value={quickBookingCode}
            onChange={(e) => setQuickBookingCode(e.target.value.toUpperCase())}
            className="font-mono uppercase font-bold bg-white"
          />
        </div>
        <Button
          type="submit"
          variant="primary"
          leftIcon={<KeyRound className="w-4 h-4" />}
          className="shrink-0 font-bold"
        >
          Tra mã &amp; Xác nhận Check-in
        </Button>
      </form>

      <div className="flex flex-wrap items-end gap-3">
        <div className="w-full sm:w-64">
          <ResortZoneFilter value={zoneId} onChange={(id) => { setZoneId(id); setSelectedFloor(null); }} />
        </div>
        {floors.length > 0 && (
          <FloorFilter
            selectedFloor={selectedFloor}
            onSelectFloor={setSelectedFloor}
            floors={floors}
            floorCounts={floorCounts}
            totalRooms={roomsInScope.length}
          />
        )}
      </div>

      <section aria-labelledby="room-summary-title" className="space-y-2">
        <h2 id="room-summary-title" className="text-sm font-semibold text-slate-700">
          {zoneId ? 'Trạng thái phòng/căn trong phân khu' : 'Trạng thái phòng/căn toàn khu nghỉ dưỡng'}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3">
          {ROOM_STATUS_OPTIONS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={statusFilter === value}
              onClick={() => setStatusFilter(statusFilter === value ? 'ALL' : value)}
              className={`text-left rounded-2xl border p-4 transition-colors cursor-pointer ${statusFilter === value ? 'bg-blue-50 border-blue-500' : 'bg-white border-slate-200 hover:border-slate-300'}`}
            >
              <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${getRoomStatusConfig(value).badgeClass}`}>
                {label}
              </span>
              <span className="block text-3xl font-semibold mt-2">
                {floorPlanRes && !isError ? roomsInScope.filter((room) => room.status === value).length : '—'}
              </span>
            </button>
          ))}
        </div>
      </section>
      <div className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-wrap items-end gap-4"><div className="flex-1 min-w-48"><Input label="Tìm phòng hoặc mã đặt phòng" placeholder="Ví dụ: 203" value={keyword} onChange={event => setKeyword(event.target.value)} /></div><div className="w-full sm:w-56"><Select label="Trạng thái phòng" options={statusOptions} value={statusFilter} onChange={event => setStatusFilter(event.target.value)} /></div><Link to="/dashboard/bookings" className="px-4 py-3 rounded-xl bg-blue-600 text-white text-sm font-semibold">Danh sách đặt phòng →</Link></div>
      <div className="flex items-center gap-3"><Button variant="secondary" disabled={!keyword.trim()} isLoading={lookingUp} onClick={lookupRoom}>Tra số phòng chính xác</Button>{lookupError && <p role="alert" className="text-rose-700 text-sm">{lookupError}</p>}</div>
      <ArrivalBoard onCheckInBooking={handleArrivalCheckIn} />
      {/* Thông báo thao tác thành công (Toast) */}
      {feedbackMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-2xl flex items-center gap-2 shadow-xs animate-fadeIn">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{feedbackMsg}</span>
        </div>
      )}

      {isLoading ? (
        <LoadingSpinner text="Đang tải sơ đồ phòng vật lý..." />
      ) : isError ? (
        <p role="alert" className="rounded-xl bg-rose-50 p-4 text-rose-700">Không tải được sơ đồ phòng. Hãy thử làm mới.</p>
      ) : visibleRooms.length === 0 ? (
        <p className="rounded-xl bg-white p-8 text-center text-slate-500">
          {roomsInScope.length === 0 && zoneId ? 'Phân khu này chưa có phòng/căn.' : 'Không có phòng/căn phù hợp.'}
        </p>
      ) : (
        <RoomMatrixGrid
          rooms={visibleRooms}
          roomsInScope={roomsInScope}
          isFiltered={hasRoomFilter}
          onRoomClick={handleRoomClick}
        />
      )}

      {/* 4. Modal Check-in Khách (Hỗ trợ Smart Auto-Assign) */}
      {modalType === 'checkin' && (
        <CheckInModal
          key={checkInBookingCode || activeRoom?.id || 'checkin'}
          isOpen={true}
          onClose={() => {
            setModalType(null);
            setCheckInBookingCode(undefined);
            if (searchParams.has('checkInCode')) {
              const next = new URLSearchParams(searchParams);
              next.delete('checkInCode');
              setSearchParams(next, { replace: true });
            }
          }}
          room={activeRoom}
          initialBookingCode={checkInBookingCode}
          onSuccess={() => {
            showToast(
              activeRoom
                ? `Khách đã nhận phòng ${activeRoom.roomNumber} thành công!`
                : `Check-in đơn ${checkInBookingCode || ''} thành công!`
            );
            setCheckInBookingCode(undefined);
            setQuickBookingCode('');
            if (searchParams.has('checkInCode')) {
              const next = new URLSearchParams(searchParams);
              next.delete('checkInCode');
              setSearchParams(next, { replace: true });
            }
            refetch();
            void queryClient.invalidateQueries({ queryKey: ['arrivals'] });
            void queryClient.invalidateQueries({ queryKey: ['adminBookings'] });
          }}
        />
      )}

      {/* 5. Modal Check-out & Tất Toán Hóa Đơn */}
      {modalType === 'checkout' && (
        <CheckOutModal
          isOpen={true}
          onClose={() => setModalType(null)}
          room={activeRoom}
          onSuccess={() => {
            showToast('Đã hoàn tất trả phòng. Phiếu dọn đã chuyển đến Buồng phòng.');
            void queryClient.invalidateQueries({ queryKey: ['arrivals'] });
            void queryClient.invalidateQueries({ queryKey: ['adminBookings'] });
          }}
        />
      )}

      {/* 6. Modal Cập Nhật Trạng Thái Phòng */}
      {modalType === 'status' && (
        <RoomStatusModal
          isOpen={true}
          onClose={() => setModalType(null)}
          room={activeRoom}
          onUpdateStatus={handleUpdateStatus}
        />
      )}

      {/* 7. Modal Tạo đơn tại quầy & Nhận khách vãng lai */}
      {modalType === 'walkin' && (
        <WalkInBookingModal
          isOpen={true}
          defaultMode="walkin"
          onClose={() => setModalType(null)}
          onSuccess={(created, checkedInImmediately) => {
            const roomText = created.roomNumber ? ` (Phòng ${created.roomNumber})` : '';
            showToast(
              checkedInImmediately
                ? `Đã nhận khách vãng lai & Check-in đơn ${created.bookingCode}${roomText} thành công!`
                : `Đã tạo đơn đặt phòng tại quầy ${created.bookingCode}${roomText} thành công!`
            );
            refetch();
            void queryClient.invalidateQueries({ queryKey: ['arrivals'] });
            void queryClient.invalidateQueries({ queryKey: ['adminBookings'] });
          }}
        />
      )}

      {/* 8. Modal Phụ Thu Minibar / Dịch Vụ */}
      {modalType === 'charges' && activeRoom?.currentBookingCode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full shadow-2xl border border-slate-200">
            <ExtraChargesForm
              bookingCode={activeRoom.currentBookingCode}
              onSubmit={handleAddExtraCharge}
              onCancel={() => setModalType(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
};
