import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, RefreshCw, Wrench, Trash2 } from 'lucide-react';
import { propertyApi } from '../../features/property/services/propertyApi';
import type {
  RoomResponse,
  RoomTypeResponse,
  CreateRoomRequest,
} from '../../features/property/types/room.types';
import { ROOM_STATUS_LABELS, type RoomStatusType } from '../../constants/roomStatus';
import { formatCurrency } from '../../utils/formatCurrency';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Modal } from '../../components/ui/Modal';
import { RoomFormModal } from '../../features/property/components/RoomFormModal';
import {
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
} from '../../components/ui/Table';

interface AdminRoomsTabProps {
  roomTypesList: RoomTypeResponse[];
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
}

export const AdminRoomsTab: React.FC<AdminRoomsTabProps> = ({
  roomTypesList,
  onNotice,
  onError,
}) => {
  const client = useQueryClient();

  const [roomModal, setRoomModal] = useState<'create' | 'status' | 'delete' | null>(null);
  const [roomToEdit, setRoomToEdit] = useState<RoomResponse | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<RoomResponse | null>(null);
  const [roomFloorFilter, setRoomFloorFilter] = useState<number | 'ALL'>('ALL');
  const [roomStatusFilter, setRoomStatusFilter] = useState<string>('ALL');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const {
    data: floorPlanRes,
    isLoading: roomsLoading,
    refetch: refetchRooms,
    isRefetching: roomsRefetching,
  } = useQuery({
    queryKey: ['adminRoomsFloorPlan'],
    queryFn: () => propertyApi.getFloorPlan(),
  });

  const allRooms: RoomResponse[] = (floorPlanRes?.data || []).flatMap((fl) => fl.rooms || []);
  const availableRoomFloors = Array.from(new Set(allRooms.map((r) => r.floor))).sort((a, b) => a - b);

  const filteredRooms = allRooms.filter((r) => {
    if (roomFloorFilter !== 'ALL' && r.floor !== roomFloorFilter) return false;
    if (roomStatusFilter !== 'ALL' && r.status !== roomStatusFilter) return false;
    return true;
  });

  const handleRoomSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    setFormError('');

    try {
      const form = new FormData(e.currentTarget);

      if (roomModal === 'create') {
        const payload: CreateRoomRequest = {
          roomNumber: String(form.get('roomNumber')).trim(),
          floor: Number(form.get('floor')),
          roomTypeId: String(form.get('roomTypeId')),
          note: String(form.get('note')).trim(),
        };
        const res = await propertyApi.createRoom(payload);
        if (!res.success) throw new Error(res.message || 'Không thể tạo phòng mới.');
        onNotice(`Đã thêm phòng ${payload.roomNumber} thành công!`);
      } else if (roomModal === 'status' && selectedRoom) {
        const newStatus = String(form.get('status')) as RoomStatusType;
        const note = String(form.get('note')).trim();
        const res = await propertyApi.updateRoomStatus(selectedRoom.id, {
          status: newStatus,
          note: note || undefined,
        });
        if (!res.success) throw new Error(res.message || 'Không thể đổi trạng thái phòng.');
        onNotice(
          `Đã chuyển trạng thái phòng ${selectedRoom.roomNumber} sang ${
            ROOM_STATUS_LABELS[newStatus] || newStatus
          }!`
        );
      } else if (roomModal === 'delete' && selectedRoom) {
        const res = await propertyApi.deleteRoom(selectedRoom.id);
        if (!res.success) throw new Error(res.message || 'Không thể xóa phòng này.');
        onNotice(`Đã xóa phòng ${selectedRoom.roomNumber} khỏi sơ đồ resort.`);
      }

      setRoomModal(null);
      setSelectedRoom(null);
      await client.invalidateQueries({ queryKey: ['adminRoomsFloorPlan'] });
      await client.invalidateQueries({ queryKey: ['floorPlan'] });
      await client.invalidateQueries({ queryKey: ['managedRooms'] });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Thao tác với phòng thất bại.';
      setFormError(msg);
      onError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4 animate-fadeIn">
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2 w-full md:w-auto">
          <Button
            variant="primary"
            onClick={() => {
              setSelectedRoom(null);
              setFormError('');
              setRoomModal('create');
            }}
            className="font-black text-xs shadow-sm shadow-blue-500/20 h-10 px-4"
          >
            <Plus className="w-4 h-4 mr-1.5" /> Thêm Phòng Mới
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          {/* Lọc theo tầng */}
          <div className="w-full sm:w-36">
            <Select
              value={roomFloorFilter}
              onChange={(e) =>
                setRoomFloorFilter(e.target.value === 'ALL' ? 'ALL' : Number(e.target.value))
              }
              options={[
                { value: 'ALL', label: 'Tất cả tầng' },
                ...availableRoomFloors.map((fl) => ({
                  value: String(fl),
                  label: `Tầng ${fl}`,
                })),
              ]}
              className="text-xs h-10 font-bold"
            />
          </div>

          {/* Lọc theo trạng thái */}
          <div className="w-full sm:w-44">
            <Select
              value={roomStatusFilter}
              onChange={(e) => setRoomStatusFilter(e.target.value)}
              options={[
                { value: 'ALL', label: 'Tất cả trạng thái' },
                ...Object.entries(ROOM_STATUS_LABELS).map(([val, label]) => ({
                  value: val,
                  label,
                })),
              ]}
              className="text-xs h-10 font-bold"
            />
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => refetchRooms()}
            isLoading={roomsRefetching}
            className="h-10 px-3 font-bold"
            title="Làm mới sơ đồ phòng"
          >
            <RefreshCw className={`w-4 h-4 ${roomsRefetching ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      {/* Bảng danh sách phòng */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
        {roomsLoading ? (
          <div className="p-12 text-center text-slate-400 text-sm">
            Đang tải danh sách phòng từ sơ đồ khách sạn...
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Số phòng</TableHead>
                <TableHead>Tầng</TableHead>
                <TableHead>Hạng phòng</TableHead>
                <TableHead>Trạng thái vận hành</TableHead>
                <TableHead>Ghi chú kỹ thuật</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRooms.map((room) => {
                return (
                  <TableRow key={room.id} className="hover:bg-slate-50/80 transition-colors">
                    <TableCell>
                      <span className="w-10 h-10 rounded-xl bg-slate-900 text-white font-mono font-black text-sm flex items-center justify-center shadow-xs">
                        {room.roomNumber}
                      </span>
                    </TableCell>

                    <TableCell>
                      <span className="font-bold text-xs text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md">
                        Tầng {room.floor}
                      </span>
                    </TableCell>

                    <TableCell>
                      <p className="font-bold text-slate-900 text-xs">
                        {room.roomTypeName || 'Tiêu chuẩn'}
                      </p>
                      <span className="text-[10px] font-mono text-slate-400">
                        {room.roomTypeCode || 'STD'}
                      </span>
                    </TableCell>

                    <TableCell>
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full border ${
                          room.status === 'VACANT_CLEAN'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : room.status === 'OCCUPIED'
                            ? 'bg-blue-50 text-blue-800 border-blue-200'
                            : room.status === 'VACANT_DIRTY'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-rose-50 text-rose-800 border-rose-200'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            room.status === 'VACANT_CLEAN'
                              ? 'bg-emerald-500'
                              : room.status === 'OCCUPIED'
                              ? 'bg-blue-500'
                              : room.status === 'VACANT_DIRTY'
                              ? 'bg-amber-500'
                              : 'bg-rose-500'
                          }`}
                        />
                        {ROOM_STATUS_LABELS[room.status] || room.status}
                      </span>
                    </TableCell>

                    <TableCell>
                      <span className="text-xs text-slate-500 italic">
                        {room.note || 'Không có'}
                      </span>
                    </TableCell>

                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setRoomToEdit(room);
                            setFormError('');
                          }}
                        >
                          Sửa phòng
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => {
                            setSelectedRoom(room);
                            setFormError('');
                            setRoomModal('status');
                          }}
                          className="font-bold text-xs h-8"
                          title="Chuyển trạng thái bảo trì / kỹ thuật"
                        >
                          <Wrench className="w-3.5 h-3.5 mr-1 text-amber-600" />
                          Bảo trì / Đổi TT
                        </Button>

                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => {
                            setSelectedRoom(room);
                            setFormError('');
                            setRoomModal('delete');
                          }}
                          className="font-bold text-xs h-8 px-2"
                          title="Xóa phòng khỏi hệ thống"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}

              {filteredRooms.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-10 text-slate-400 text-sm">
                    Không có phòng nào phù hợp với bộ lọc hiện tại.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </div>

      {/* MODAL SỬA PHÒNG BẰNG ROOM_FORM_MODAL */}
      {roomToEdit && (
        <RoomFormModal
          isOpen
          initialData={roomToEdit}
          roomTypes={roomTypesList}
          onClose={() => setRoomToEdit(null)}
          onSubmit={async (data, id) => {
            if (!id) throw new Error('Thiếu mã phòng.');
            const res = await propertyApi.updateRoom(id, data);
            if (!res.success) throw new Error(res.message);
            onNotice('Đã cập nhật thông tin phòng thành công.');
            await client.invalidateQueries({ queryKey: ['adminRoomsFloorPlan'] });
            await client.invalidateQueries({ queryKey: ['floorPlan'] });
            await client.invalidateQueries({ queryKey: ['managedRooms'] });
            setRoomToEdit(null);
          }}
        />
      )}

      {/* MODAL THÊM / ĐỔI TRẠNG THÁI / XÓA PHÒNG */}
      <Modal
        isOpen={roomModal !== null}
        onClose={() => {
          if (!isSubmitting) setRoomModal(null);
        }}
        title={
          roomModal === 'create'
            ? 'Thêm Số Phòng Mới Vào Sơ Đồ'
            : roomModal === 'status'
            ? `Chuyển Trạng Thái Phòng ${selectedRoom?.roomNumber}`
            : `Xác Nhận Xóa Phòng ${selectedRoom?.roomNumber}`
        }
        maxWidth="md"
      >
        {roomModal && (
          <form onSubmit={handleRoomSubmit} className="space-y-4">
            {roomModal === 'create' && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    name="roomNumber"
                    label="Số phòng"
                    placeholder="VD: 101, 203..."
                    required
                  />
                  <Input
                    name="floor"
                    type="number"
                    label="Tầng"
                    placeholder="VD: 1, 2, 3..."
                    defaultValue={1}
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Thuộc Hạng Phòng
                  </label>
                  <select
                    name="roomTypeId"
                    required
                    className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-semibold"
                  >
                    {roomTypesList.map((rt) => (
                      <option key={rt.id || rt.code} value={rt.id || rt.roomTypeId}>
                        {rt.name} ({rt.code}) — {formatCurrency(rt.basePrice)}/đêm
                      </option>
                    ))}
                  </select>
                </div>

                <Input
                  name="note"
                  label="Ghi chú kỹ thuật (Tùy chọn)"
                  placeholder="VD: Hướng biển, ban công rộng..."
                />
              </>
            )}

            {roomModal === 'status' && selectedRoom && (
              <>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Trạng Thái Vận Hành Mới
                  </label>
                  <select
                    name="status"
                    defaultValue={selectedRoom.status}
                    className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-semibold"
                  >
                    {Object.entries(ROOM_STATUS_LABELS).map(([val, label]) => (
                      <option key={val} value={val}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <Input
                  name="note"
                  label="Lý do thay đổi trạng thái"
                  placeholder="VD: Sửa chữa hệ thống điều hòa, sơn tường..."
                  defaultValue={selectedRoom.note || ''}
                />
              </>
            )}

            {roomModal === 'delete' && selectedRoom && (
              <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-900 space-y-2">
                <p className="font-bold">Xác nhận xóa phòng {selectedRoom.roomNumber}?</p>
                <p>
                  Phòng này sẽ bị xóa khỏi sơ đồ phòng và không thể nhận khách đặt nữa.
                </p>
              </div>
            )}

            {formError && <p className="text-xs font-bold text-rose-700 bg-rose-50 p-3 rounded-xl">{formError}</p>}

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
              <Button
                type="button"
                variant="secondary"
                disabled={isSubmitting}
                onClick={() => setRoomModal(null)}
              >
                Hủy bỏ
              </Button>
              <Button
                type="submit"
                variant={roomModal === 'delete' ? 'danger' : 'primary'}
                isLoading={isSubmitting}
              >
                {roomModal === 'create'
                  ? 'Thêm Phòng'
                  : roomModal === 'status'
                  ? 'Cập Nhật Trạng Thái'
                  : 'Xóa Phòng'}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
