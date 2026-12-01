import { Link } from 'react-router-dom';
import { ArrivalBoard } from '../features/frontoffice/components/ArrivalBoard';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { propertyApi } from '../features/property/services/propertyApi';
import { frontofficeApi } from '../features/frontoffice/services/frontofficeApi';
import { RoomMatrixGrid } from '../features/frontoffice/components/RoomMatrixGrid';
import { FloorFilter } from '../features/property/components/FloorFilter';
import { CheckInModal } from '../features/frontoffice/components/CheckInModal';
import { CheckOutModal } from '../features/frontoffice/components/CheckOutModal';
import { ExtraChargesForm } from '../features/frontoffice/components/ExtraChargesForm';
import { RoomStatusModal } from '../features/property/components/RoomStatusModal';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Button } from '../components/ui/Button';
import type { RoomResponse } from '../features/property/types/room.types';
import type { RoomStatusType } from '../constants/roomStatus';
import type { ExtraChargePayload } from '../features/frontoffice/types/frontoffice.types';
import { useDocumentTitle } from '../hooks';
import { RefreshCw, CheckCircle2, BedDouble, User, Sparkles, ShieldAlert } from 'lucide-react';

export const FrontOfficePage: React.FC = () => {
  useDocumentTitle('Quầy Lễ Tân - Sơ Đồ Phòng');

  const [selectedFloor, setSelectedFloor] = useState<number | null>(null);
  const [activeRoom, setActiveRoom] = useState<RoomResponse | null>(null);
  const [checkInBookingCode, setCheckInBookingCode] = useState<string | undefined>(undefined);
  const [modalType, setModalType] = useState<'checkin' | 'checkout' | 'charges' | 'status' | null>(
    null
  );
  const [lookupError, setLookupError] = useState('');
  const [lookingUp, setLookingUp] = useState(false);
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

  // Tính toán động danh sách tầng và số lượng phòng mỗi tầng bằng useMemo (O(N) thuật toán tối ưu)
  const { floors, floorCounts, totalRooms } = useMemo(() => {
    const data = floorPlanRes?.data || [];
    const floorsList = Array.from(new Set(data.map((fp) => fp.floor))).sort((a, b) => a - b);
    const counts: Record<number, number> = {};
    let total = 0;

    data.forEach((fp) => {
      counts[fp.floor] = fp.rooms?.length || 0;
      total += fp.rooms?.length || 0;
    });

    return { floors: floorsList, floorCounts: counts, totalRooms: total };
  }, [floorPlanRes?.data]);

  const allRooms = (floorPlanRes?.data || []).flatMap(floor => floor.rooms || []);
  const visibleFloors = (floorPlanRes?.data || []).filter(floor => selectedFloor === null || floor.floor === selectedFloor).map(floor => ({ ...floor, rooms: (floor.rooms || []).filter(room => (statusFilter === 'ALL' || room.status === statusFilter) && `${room.roomNumber} ${room.currentBookingCode || ''}`.toLowerCase().includes(keyword.trim().toLowerCase())) }));
  const statusOptions = [{ value: 'ALL', label: 'Tất cả trạng thái' }, { value: 'VACANT_CLEAN', label: 'Sẵn sàng đón khách' }, { value: 'OCCUPIED', label: 'Đang có khách' }, { value: 'VACANT_DIRTY', label: 'Chờ dọn' }, { value: 'OUT_OF_SERVICE', label: 'Bảo trì' }];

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

        <div className="flex items-center gap-2 self-start sm:self-auto">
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

          <FloorFilter
            selectedFloor={selectedFloor}
            onSelectFloor={setSelectedFloor}
            floors={floors}
            floorCounts={floorCounts}
            totalRooms={totalRooms}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">{statusOptions.slice(1).map(item => <button key={item.value} aria-pressed={statusFilter === item.value} onClick={() => setStatusFilter(statusFilter === item.value ? 'ALL' : item.value)} className={`text-left rounded-2xl border p-5 transition-colors ${statusFilter === item.value ? 'bg-blue-50 border-blue-500' : 'bg-white border-slate-200 hover:border-blue-300'}`}><span className="text-sm text-slate-600">{item.label}</span><span className="block text-3xl font-semibold mt-2">{floorPlanRes && !isError ? allRooms.filter(room => room.status === item.value).length : '—'}</span></button>)}</div>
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

      {/* 2. Chú Thích Trạng Thái Phòng (Room Status Legend) */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <span className="font-bold text-slate-400 uppercase text-[11px] tracking-wider">
          Quy ước màu sắc:
        </span>

        <div className="flex flex-wrap items-center gap-3">
          <span className="flex items-center gap-1.5 font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
            <BedDouble className="w-3.5 h-3.5 text-emerald-600" /> Trống sạch · Nhận phòng
          </span>

          <span className="flex items-center gap-1.5 font-semibold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-200">
            <User className="w-3.5 h-3.5 text-rose-600" /> Đang ở · Trả phòng
          </span>

          <span className="flex items-center gap-1.5 font-semibold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" /> Chờ dọn
          </span>

          <span className="flex items-center gap-1.5 font-semibold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200">
            <ShieldAlert className="w-3.5 h-3.5 text-slate-500" /> Đang bảo trì
          </span>
        </div>
      </div>

      {/* 3. Ma Trận Phòng Theo Từng Tầng */}
      {isLoading ? (
        <LoadingSpinner text="Đang tải sơ đồ phòng vật lý..." />
      ) : isError ? (
        <p role="alert" className="rounded-xl bg-rose-50 p-4 text-rose-700">Không tải được sơ đồ phòng. Hãy thử làm mới.</p>
      ) : visibleFloors.every(floor => floor.rooms.length === 0) ? (
        <p className="rounded-xl bg-white p-8 text-center text-slate-500">Không có phòng phù hợp với bộ lọc.</p>
      ) : (
        <RoomMatrixGrid
          floorPlans={visibleFloors}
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
            refetch();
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
            showToast(`Đã hoàn tất trả phòng ${activeRoom?.roomNumber} và tất toán hóa đơn!`);
            refetch();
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

      {/* 7. Modal Phụ Thu Minibar / Dịch Vụ */}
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
