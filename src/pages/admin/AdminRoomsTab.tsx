import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, RefreshCw, Wrench, Trash2, Images, BedDouble, Eye } from 'lucide-react';
import { propertyApi } from '../../features/property/services/propertyApi';
import type {
  RoomResponse,
  RoomTypeResponse,
  CreateRoomRequest,
} from '../../features/property/types/room.types';
import { ROOM_STATUS_LABELS, type RoomStatusType } from '../../constants/roomStatus';
import {
  ROOM_VIEW_BADGE_STYLES,
  ROOM_VIEW_LABELS,
  ROOM_VIEW_OPTIONS,
  compareRoomFloors,
  compareRoomNumbersNatural,
  formatRoomFloor,
} from '../../constants/roomView';
import { collectUniqueImages, resolveMediaUrl } from '../../utils/mediaUrl';
import { getErrorMessage } from '../../utils/errorHandler';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Modal } from '../../components/ui/Modal';
import { RoomFormModal } from '../../features/property/components/RoomFormModal';
import { useResortZones } from '../../features/property/useResortZones';
import { lodgingKindLabel } from '../../features/property/constants/lodging';
import { RoomGalleryViewer } from '../../features/property/components/RoomGalleryViewer';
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

  const [roomModal, setRoomModal] = useState<'status' | 'delete' | null>(null);
  const [roomFormState, setRoomFormState] = useState<{ open: boolean; room: RoomResponse | null }>({
    open: false,
    room: null,
  });
  const [previewRoom, setPreviewRoom] = useState<RoomResponse | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<RoomResponse | null>(null);
  const [roomFloorFilter, setRoomFloorFilter] = useState<number | 'ALL'>('ALL');
  const [zoneFilter, setZoneFilter] = useState('');
  const zones = useResortZones();
  const [roomTypeFilter, setRoomTypeFilter] = useState<string>('ALL');
  const [roomViewFilter, setRoomViewFilter] = useState<string>('ALL');
  const [roomStatusFilter, setRoomStatusFilter] = useState<string>('ALL');
  const [roomKeyword, setRoomKeyword] = useState('');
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

  const allRooms: RoomResponse[] = (floorPlanRes?.data || [])
    .flatMap((fl) => fl.rooms || [])
    .sort((a, b) =>
      compareRoomFloors(a.floor, b.floor) || compareRoomNumbersNatural(a.roomNumber, b.roomNumber)
    );
  const availableRoomFloors = Array.from(new Set(allRooms.map((r) => r.floor).filter((floor) => floor != null)))
    .sort((a, b) => a - b);

  const keywordLower = roomKeyword.trim().toLocaleLowerCase('vi');
  const filteredRooms = allRooms.filter((r) => {
    if (zoneFilter && r.zoneId !== zoneFilter) return false;
    if (roomFloorFilter !== 'ALL' && r.floor !== roomFloorFilter) return false;
    if (roomTypeFilter !== 'ALL' && r.roomTypeId !== roomTypeFilter) return false;
    const effectiveView = r.effectiveViewType || r.viewType || r.roomTypeViewType;
    if (roomViewFilter !== 'ALL' && (effectiveView || 'NONE') !== roomViewFilter) return false;
    if (roomStatusFilter !== 'ALL' && r.status !== roomStatusFilter) return false;
    if (
      keywordLower &&
      !`${r.roomNumber} ${r.roomTypeName || ''} ${r.roomTypeCode || ''} ${r.note || ''}`
        .toLocaleLowerCase('vi')
        .includes(keywordLower)
    ) {
      return false;
    }
    return true;
  });

  const invalidateRoomQueries = async () => {
    await Promise.all([
      client.invalidateQueries({ queryKey: ['adminRoomsFloorPlan'] }),
      client.invalidateQueries({ queryKey: ['adminRoomSummary'] }),
      client.invalidateQueries({ queryKey: ['floorPlan'] }),
      client.invalidateQueries({ queryKey: ['managedRooms'] }),
      client.invalidateQueries({ queryKey: ['availability'] }),
      client.invalidateQueries({ queryKey: ['publicRoomTypeRooms'] }),
    ]);
  };

  const handleRoomSave = async (data: CreateRoomRequest, id?: string) => {
    if (id) {
      const res = await propertyApi.updateRoom(id, data);
      if (!res.success) throw new Error(res.message || 'Không thể cập nhật thông tin phòng.');
      onNotice(`Đã cập nhật phòng ${data.roomNumber} thành công!`);
    } else {
      const res = await propertyApi.createRoom(data);
      if (!res.success) throw new Error(res.message || 'Không thể tạo phòng mới.');
      onNotice(`Đã thêm phòng ${data.roomNumber} thành công!`);
    }
    await invalidateRoomQueries();
    setRoomFormState({ open: false, room: null });
  };

  const handleRoomActionSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting || !selectedRoom) return;

    setIsSubmitting(true);
    setFormError('');

    try {
      const form = new FormData(e.currentTarget);

      if (roomModal === 'status') {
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
      } else if (roomModal === 'delete') {
        const res = await propertyApi.deleteRoom(selectedRoom.id);
        if (!res.success) throw new Error(res.message || 'Không thể xóa phòng này.');
        onNotice(`Đã xóa phòng ${selectedRoom.roomNumber} khỏi sơ đồ resort.`);
      }

      setRoomModal(null);
      setSelectedRoom(null);
      await invalidateRoomQueries();
    } catch (err: unknown) {
      const msg = getErrorMessage(err, 'Thao tác với phòng thất bại.');
      setFormError(msg);
      onError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const previewImages = previewRoom
    ? previewRoom.effectiveGalleryImages && previewRoom.effectiveGalleryImages.length > 0
      ? previewRoom.effectiveGalleryImages
      : collectUniqueImages(
          previewRoom.effectiveCoverImageUrl || previewRoom.coverImageUrl,
          previewRoom.galleryImages,
          previewRoom.roomTypeCoverImageUrl
        )
    : [];

  return (
    <div className="space-y-4 animate-fadeIn">
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2 w-full md:w-auto">
          <Button
            variant="primary"
            disabled={roomTypesList.length === 0}
            onClick={() => {
              setFormError('');
              setRoomFormState({ open: true, room: null });
            }}
            className="font-black text-xs shadow-sm shadow-blue-500/20 h-10 px-4"
            title={roomTypesList.length === 0 ? 'Vui lòng tạo ít nhất 1 Loại phòng trước' : undefined}
          >
            <Plus className="w-4 h-4 mr-1.5" /> Thêm Phòng Mới
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Tìm nhanh số phòng */}
          <div className="w-full sm:w-40">
            <Input
              value={roomKeyword}
              onChange={(e) => setRoomKeyword(e.target.value)}
              placeholder="Tìm số phòng..."
              className="text-xs h-10"
            />
          </div>

          <div className="w-full sm:w-52">
            <Select
              aria-label="Lọc theo phân khu"
              value={zoneFilter}
              onChange={(event) => setZoneFilter(event.target.value)}
              options={[
                { value: '', label: 'Tất cả phân khu' },
                ...(zones.data ?? []).map((zone) => ({ value: zone.id, label: zone.name })),
              ]}
              className="text-xs h-10 font-bold"
            />
          </div>
          <div className="w-full sm:w-32">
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

          {/* Lọc theo loại phòng */}
          <div className="w-full sm:w-44">
            <Select
              value={roomTypeFilter}
              onChange={(e) => setRoomTypeFilter(e.target.value)}
              options={[
                { value: 'ALL', label: 'Tất cả loại phòng' },
                ...roomTypesList.map((rt) => ({
                  value: rt.id || rt.roomTypeId || '',
                  label: `${rt.name} (${rt.code})`,
                })),
              ]}
              className="text-xs h-10 font-bold"
            />
          </div>

          {/* Lọc theo hướng nhìn (View) */}
          <div className="w-full sm:w-36">
            <Select
              value={roomViewFilter}
              onChange={(e) => setRoomViewFilter(e.target.value)}
              options={[
                { value: 'ALL', label: 'Tất cả hướng nhìn' },
                ...ROOM_VIEW_OPTIONS,
              ]}
              className="text-xs h-10 font-bold"
            />
          </div>

          {/* Lọc theo trạng thái */}
          <div className="w-full sm:w-40">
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
            Đang tải danh sách phòng và căn từ sơ đồ resort...
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ảnh & Số phòng</TableHead>
                <TableHead>Phân khu, tầng & hướng nhìn</TableHead>
                <TableHead>Loại chỗ ở</TableHead>
                <TableHead>Trạng thái vận hành</TableHead>
                <TableHead>Ghi chú kỹ thuật</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRooms.map((room) => {
                const thumbUrl = resolveMediaUrl(
                  room.effectiveCoverImageUrl || room.coverImageUrl || room.roomTypeCoverImageUrl
                );
                const hasCustomMedia =
                  Boolean(room.coverImageUrl) || (room.galleryImages?.length ?? 0) > 0;
                const photoCount =
                  room.effectiveGalleryImages?.length ||
                  collectUniqueImages(
                    room.effectiveCoverImageUrl || room.coverImageUrl,
                    room.galleryImages,
                    room.roomTypeCoverImageUrl
                  ).length;

                return (
                  <TableRow key={room.id} className="hover:bg-slate-50/80 transition-colors">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setPreviewRoom(room)}
                          className="relative w-16 h-12 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0 group cursor-pointer"
                          title="Bấm để xem ảnh phòng"
                        >
                          {thumbUrl ? (
                            <img
                              src={thumbUrl}
                              alt={`Phòng ${room.roomNumber}`}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-400">
                              <BedDouble className="w-4 h-4" />
                            </div>
                          )}
                          {photoCount > 1 && (
                            <span className="absolute bottom-1 right-1 px-1 py-0.5 rounded bg-slate-950/75 text-white text-[9px] font-bold">
                              +{photoCount - 1}
                            </span>
                          )}
                        </button>
                        <div>
                          <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-lg bg-slate-900 text-white font-mono font-black text-xs shadow-xs">
                            {room.roomNumber}
                          </span>
                          <div className="mt-1">
                            {hasCustomMedia ? (
                              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-md">
                                Ảnh riêng
                              </span>
                            ) : (
                              <span className="text-[10px] font-medium text-slate-400">
                                Theo Loại phòng
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="flex flex-col items-start gap-1">
                        <span className="font-bold text-xs text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md">
                          {room.zoneName} · {formatRoomFloor(room.floor)}
                        </span>
                        {(() => {
                          const effView = room.effectiveViewType || room.viewType || room.roomTypeViewType;
                          if (!effView) {
                            return <span className="text-[10px] text-slate-400">Chưa gắn view</span>;
                          }
                          return (
                            <span
                              className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${ROOM_VIEW_BADGE_STYLES[effView]}`}
                              title={room.viewType ? 'Hướng nhìn riêng của phòng' : 'Kế thừa từ Loại phòng'}
                            >
                              <Eye className="w-3 h-3" />
                              {ROOM_VIEW_LABELS[effView]}
                              {room.viewType ? ' · Riêng' : ''}
                            </span>
                          );
                        })()}
                      </div>
                    </TableCell>

                    <TableCell>
                      <p className="font-bold text-slate-900 text-xs">
                        {room.roomTypeName || 'Tiêu chuẩn'}
                        <span className="block text-xs text-slate-500">{lodgingKindLabel(room.lodgingKind)}</span>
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
                          onClick={() => setPreviewRoom(room)}
                          className="h-8 px-2 text-xs"
                          title="Xem thư viện ảnh phòng"
                        >
                          <Images className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setRoomFormState({ open: true, room });
                            setFormError('');
                          }}
                          className="h-8 text-xs font-bold"
                        >
                          Sửa / Đổi ảnh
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
                          Đổi TT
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

      {/* MODAL THÊM / SỬA PHÒNG + ĐỔI ẢNH */}
      {roomFormState.open && (
        <RoomFormModal
          isOpen
          initialData={roomFormState.room}
          roomTypes={roomTypesList}
          onClose={() => setRoomFormState({ open: false, room: null })}
          onSubmit={handleRoomSave}
        />
      )}

      {/* MODAL XEM THƯ VIỆN ẢNH PHÒNG */}
      <Modal
        isOpen={previewRoom !== null}
        onClose={() => setPreviewRoom(null)}
        title={previewRoom ? `Hình ảnh Phòng ${previewRoom.roomNumber} · ${previewRoom.roomTypeName}` : ''}
        maxWidth="lg"
      >
        {previewRoom && (
          <div className="space-y-4">
            <RoomGalleryViewer
              images={previewImages}
              alt={`Phòng ${previewRoom.roomNumber}`}
              badgeText={
                previewRoom.coverImageUrl || (previewRoom.galleryImages?.length ?? 0) > 0
                  ? `Ảnh riêng phòng ${previewRoom.roomNumber}`
                  : `Ảnh theo loại phòng ${previewRoom.roomTypeName}`
              }
            />
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs text-slate-600">
              <span>
                <strong>{previewRoom.zoneName} · {formatRoomFloor(previewRoom.floor)}</strong> · Ghi chú:{' '}
                <span className="italic">{previewRoom.note || 'Không có'}</span>
              </span>
              <Button
                size="sm"
                variant="primary"
                onClick={() => {
                  const target = previewRoom;
                  setPreviewRoom(null);
                  setRoomFormState({ open: true, room: target });
                }}
              >
                Chỉnh sửa & Đổi ảnh phòng này
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* MODAL ĐỔI TRẠNG THÁI / XÓA PHÒNG */}
      <Modal
        isOpen={roomModal !== null}
        onClose={() => {
          if (!isSubmitting) setRoomModal(null);
        }}
        title={
          roomModal === 'status'
            ? `Chuyển Trạng Thái Phòng ${selectedRoom?.roomNumber}`
            : `Xác Nhận Xóa Phòng ${selectedRoom?.roomNumber}`
        }
        maxWidth="md"
      >
        {roomModal && selectedRoom && (
          <form onSubmit={handleRoomActionSubmit} className="space-y-4">
            {roomModal === 'status' && (
              <>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Trạng Thái Vận Hành Mới
                  </label>
                  <select
                    name="status"
                    defaultValue={selectedRoom.status === 'CLEANING' ? 'MAINTENANCE' : selectedRoom.status}
                    className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-semibold"
                  >
                    {Object.entries(ROOM_STATUS_LABELS).filter(([val]) => val !== 'CLEANING' &&
                      (selectedRoom.status !== 'CLEANING' || val === 'MAINTENANCE')).map(([val, label]) => (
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

            {roomModal === 'delete' && (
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
                {roomModal === 'status' ? 'Cập Nhật Trạng Thái' : 'Xóa Phòng'}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
