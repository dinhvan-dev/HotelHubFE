import { useState } from 'react';
import { RoomCategoryEditor } from '../features/property/components/RoomCategoryEditor';
import { RoomTypeEditor } from '../features/property/components/RoomTypeEditor';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { propertyApi } from '../features/property/services/propertyApi';
import { RoomFormModal } from '../features/property/components/RoomFormModal';
import { ResortZonesPanel } from '../features/property/components/ResortZonesPanel';
import { useResortZones } from '../features/property/useResortZones';
import { lodgingKindLabel } from '../features/property/constants/lodging';
import { RoomGalleryViewer } from '../features/property/components/RoomGalleryViewer';
import type { RoomResponse, CreateRoomRequest } from '../features/property/types/room.types';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Select } from '../components/ui/Select';
import { StatusBadge } from '../components/common/StatusBadge';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { formatCurrency } from '../utils/formatCurrency';
import { collectUniqueImages, resolveMediaUrl } from '../utils/mediaUrl';
import {
  ROOM_VIEW_BADGE_STYLES,
  ROOM_VIEW_LABELS,
  ROOM_VIEW_OPTIONS,
  compareRoomFloors,
  compareRoomNumbersNatural,
  formatRoomFloor,
} from '../constants/roomView';
import { useDocumentTitle } from '../hooks';
import {
  BedDouble,
  Plus,
  Building2,
  Layers,
  Award,
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Images,
  Eye,
} from 'lucide-react';

export function PropertyManagementPage() {
  useDocumentTitle('Quản lý phòng & Hạng phòng');
  const client = useQueryClient();
  const [page, setPage] = useState(0);
  const [zoneFilter, setZoneFilter] = useState('');
  const zones = useResortZones();
  const [search, setSearch] = useState('');
  const [viewFilter, setViewFilter] = useState<string>('ALL');
  const [edit, setEdit] = useState<RoomResponse | null | undefined>(undefined);
  const [previewRoom, setPreviewRoom] = useState<RoomResponse | null>(null);
  const [message, setMessage] = useState('');

  const rooms = useQuery({
    queryKey: ['managedRooms', page, zoneFilter],
    queryFn: async () => {
      const res = await propertyApi.searchRooms({ page, size: 20, zoneId: zoneFilter || undefined });
      if (!res.success) throw new Error(res.message);
      return res.data;
    },
  });

  const categories = useQuery({
    queryKey: ['roomCategories'],
    queryFn: async () => {
      const res = await propertyApi.getRoomCategories();
      if (!res.success) throw new Error(res.message);
      return res;
    },
    select: (res) => res.data ?? [],
  });

  const types = useQuery({
    queryKey: ['roomTypes'],
    queryFn: async () => {
      const res = await propertyApi.getRoomTypes();
      if (!res.success) throw new Error(res.message);
      return res.data;
    },
  });

  async function openRoom(id: string) {
    setMessage('');
    try {
      const response = await propertyApi.getRoomById(id);
      if (!response.success) throw new Error(response.message);
      setEdit(response.data);
    } catch {
      setMessage('Không tải được thông tin phòng. Vui lòng thử lại.');
    }
  }

  async function save(data: CreateRoomRequest, id?: string) {
    setMessage('');
    try {
      const res = id ? await propertyApi.updateRoom(id, data) : await propertyApi.createRoom(data);
      if (!res.success) throw new Error(res.message);
      await Promise.all([
        client.invalidateQueries({ queryKey: ['managedRooms'] }),
        client.invalidateQueries({ queryKey: ['floorPlan'] }),
        client.invalidateQueries({ queryKey: ['adminRoomsFloorPlan'] }),
        client.invalidateQueries({ queryKey: ['adminRoomSummary'] }),
        client.invalidateQueries({ queryKey: ['availability'] }),
        client.invalidateQueries({ queryKey: ['publicRoomTypeRooms'] }),
      ]);
      setMessage('Đã lưu thông tin phòng thành công.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Không lưu được phòng.');
      throw error;
    }
  }

  const filteredRooms = rooms.data?.items
    .filter((room) => {
      const matchesKeyword = `${room.roomNumber} ${room.roomTypeName || ''} ${room.note || ''}`
        .toLowerCase()
        .includes(search.toLowerCase());
      if (!matchesKeyword) return false;
      const effView = room.effectiveViewType || room.viewType || room.roomTypeViewType;
      if (viewFilter !== 'ALL' && (effView || 'NONE') !== viewFilter) return false;
      return true;
    })
    .sort((a, b) =>
      compareRoomFloors(a.floor, b.floor) || compareRoomNumbersNatural(a.roomNumber, b.roomNumber)
    );

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* 1. Header Trang */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 mb-2">
            <Building2 className="w-3.5 h-3.5 text-blue-600" />
            Cơ Sở Vật Chất & Danh Mục
          </div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">Phòng & Hạng Phòng</h1>
          <p className="text-sm text-slate-500 mt-1">
            Quản lý phân khu lưu trú, phòng vật lý và danh mục hạng phòng.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="primary"
            disabled={!types.data?.length}
            onClick={() => setEdit(null)}
            className="font-bold shadow-xs"
          >
            <Plus className="w-4 h-4 mr-1.5" /> Thêm Phòng Mới
          </Button>
        </div>
      </div>

      {/* Thông báo kết quả thao tác */}
      {message && (
        <div
          role="status"
          className="rounded-2xl bg-blue-50 border border-blue-200 p-4 text-blue-900 flex items-center justify-between animate-fadeIn text-sm"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-blue-600 shrink-0" />
            <span>{message}</span>
          </div>
          <button
            onClick={() => setMessage('')}
            className="text-xs text-blue-700 font-semibold hover:underline"
          >
            Đóng
          </button>
        </div>
      )}

      <ResortZonesPanel />

      {/* 1.5. Khối Quản lý Hạng Phòng (Room Categories) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-600" />
            <h2 className="text-lg font-bold text-slate-800">1. Danh Mục Hạng Phòng (Room Categories)</h2>
          </div>
          <RoomCategoryEditor />
        </div>

        {categories.isPending ? (
          <div className="py-6 flex justify-center bg-white rounded-2xl border border-slate-200">
            <LoadingSpinner size="md" text="Đang tải danh mục hạng phòng..." />
          </div>
        ) : categories.isError ? (
          <div
            role="alert"
            className="p-5 bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl flex items-center justify-between"
          >
            <div className="flex items-center gap-2 text-sm font-medium">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
              <span>Không tải được danh mục hạng phòng.</span>
            </div>
            <Button size="sm" variant="secondary" onClick={() => categories.refetch()}>
              Thử lại
            </Button>
          </div>
        ) : !categories.data?.length ? (
          <div className="p-8 text-center bg-white rounded-2xl border border-dashed border-slate-300 text-slate-500 text-sm">
            Chưa có Hạng phòng nào. Hãy bấm <strong>"Thêm hạng phòng"</strong> để tạo Standard, Superior, Deluxe, Suite...
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Hạng phòng">
            {categories.data.map((cat) => (
              <article
                key={cat.id}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-md bg-slate-900 text-amber-300">
                      {cat.code}
                    </span>
                    <span className="text-[11px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full">
                      Bậc {cat.tierLevel}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-base">{cat.name}</h3>
                  <p className="text-xs text-slate-500 line-clamp-2">
                    {cat.description || 'Chưa có mô tả.'}
                  </p>
                  <p className="text-xs text-slate-600">
                    Loại phòng trực thuộc: <strong>{cat.roomTypeCount ?? 0}</strong>
                  </p>
                </div>
                <div className="pt-3 border-t border-slate-100 mt-3 flex justify-end">
                  <RoomCategoryEditor category={cat} />
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* 2. Khối Quản lý Loại Phòng (Room Types) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-600" />
            <h2 className="text-lg font-bold text-slate-800">2. Danh Mục Loại Phòng (Room Types)</h2>
          </div>
          <RoomTypeEditor />
        </div>

        {types.isPending ? (
          <div className="py-8 flex justify-center bg-white rounded-2xl border border-slate-200">
            <LoadingSpinner size="md" text="Đang tải danh mục loại phòng..." />
          </div>
        ) : types.isError ? (
          <div
            role="alert"
            className="p-6 bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl flex items-center justify-between"
          >
            <div className="flex items-center gap-2 text-sm font-medium">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
              <span>Không tải được danh mục loại phòng.</span>
            </div>
            <Button size="sm" variant="secondary" onClick={() => types.refetch()}>
              Thử lại
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Loại phòng">
            {types.data?.map((type) => {
              const typeCover = resolveMediaUrl(type.coverImageUrl || type.imageUrl);
              const typePhotoCount = collectUniqueImages(type.coverImageUrl, type.galleryImages).length;
              return (
                <article
                  key={type.id || type.roomTypeId}
                  className="rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
                >
                  <div>
                    <div className="relative h-32 bg-slate-100">
                      {typeCover ? (
                        <img src={typeCover} alt={type.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-300">
                          <BedDouble className="w-8 h-8" />
                        </div>
                      )}
                      {typePhotoCount > 0 && (
                        <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-950/75 text-white text-[10px] font-bold">
                          <Images className="w-3 h-3" /> {typePhotoCount} ảnh
                        </span>
                      )}
                    </div>
                    <div className="p-4 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-bold text-slate-800 text-base">{type.name}</h3>
                        <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                          {type.code}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {type.roomCategoryName && (
                          <span className="inline-block text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                            Hạng {type.roomCategoryName}
                          </span>
                        )}
                        {type.viewType && (
                          <span
                            className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full border ${
                              ROOM_VIEW_BADGE_STYLES[type.viewType]
                            }`}
                          >
                            <Eye className="w-3 h-3" /> {ROOM_VIEW_LABELS[type.viewType]}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500">
                        Giường: <span className="font-semibold text-slate-700">{type.bedConfiguration || 'Tiêu chuẩn'}</span> · Tối đa{' '}
                        <span className="font-semibold text-slate-700">{type.maxOccupancy}</span> khách
                      </p>
                      <p className="text-sm font-black text-blue-700">
                        {formatCurrency(type.basePrice)}{' '}
                        <span className="text-xs font-normal text-slate-400">/ đêm</span>
                      </p>
                    </div>
                  </div>
                  <div className="px-4 py-3 border-t border-slate-100 flex justify-end">
                    <RoomTypeEditor roomType={type} />
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. Khối Quản lý Phòng Vật Lý (Rooms) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <BedDouble className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-bold text-slate-800">3. Danh Sách Phòng Vật Lý (Rooms)</h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <div className="w-full sm:w-48">
              <Select
                aria-label="Lọc theo phân khu"
                value={zoneFilter}
                onChange={(event) => {
                  setZoneFilter(event.target.value);
                  setPage(0);
                }}
                options={[
                  { value: '', label: 'Tất cả phân khu' },
                  ...(zones.data ?? []).map((zone) => ({ value: zone.id, label: zone.name })),
                ]}
              />
            </div>
            <select
              value={viewFilter}
              onChange={(e) => setViewFilter(e.target.value)}
              className="h-10 px-3 text-xs font-bold bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="ALL">Tất cả hướng nhìn</option>
              {ROOM_VIEW_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <div className="w-full sm:w-64">
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm theo số phòng, loại phòng..."
                className="text-xs"
              />
            </div>
          </div>
        </div>

        {rooms.isPending ? (
          <div className="py-12 flex justify-center bg-white rounded-2xl border border-slate-200">
            <LoadingSpinner size="lg" text="Đang tải danh sách phòng vật lý..." />
          </div>
        ) : rooms.isError ? (
          <div
            role="alert"
            className="p-8 bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl text-center space-y-3"
          >
            <AlertCircle className="w-8 h-8 text-rose-600 mx-auto" />
            <p className="text-sm font-medium">Không tải được danh sách phòng vật lý.</p>
            <Button size="sm" variant="secondary" onClick={() => rooms.refetch()}>
              Thử lại
            </Button>
          </div>
        ) : !filteredRooms?.length ? (
          <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 space-y-2">
            <BedDouble className="w-10 h-10 mx-auto text-slate-300" />
            <p className="font-semibold text-slate-600 text-sm">Không tìm thấy phòng phù hợp</p>
            <p className="text-xs text-slate-400">
              {search || zoneFilter ? 'Thử thay đổi bộ lọc.' : 'Chưa có phòng nào được tạo trên hệ thống.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredRooms.map((room) => {
              const roomCover = resolveMediaUrl(
                room.effectiveCoverImageUrl || room.coverImageUrl || room.roomTypeCoverImageUrl
              );
              const hasOwnImages =
                Boolean(room.coverImageUrl) || (room.galleryImages?.length ?? 0) > 0;
              const photoCount =
                room.effectiveGalleryImages?.length ||
                collectUniqueImages(
                  room.effectiveCoverImageUrl || room.coverImageUrl,
                  room.galleryImages,
                  room.roomTypeCoverImageUrl
                ).length;

              return (
                <article
                  key={room.id}
                  className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs hover:border-blue-300 transition-all flex flex-col justify-between"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => setPreviewRoom(room)}
                      className="relative w-full h-32 bg-slate-100 block group cursor-pointer overflow-hidden"
                      title="Xem ảnh phòng"
                    >
                      {roomCover ? (
                        <img
                          src={roomCover}
                          alt={`Phòng ${room.roomNumber}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-300">
                          <BedDouble className="w-8 h-8" />
                        </div>
                      )}
                      <span
                        className={`absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-bold backdrop-blur-xs ${
                          hasOwnImages
                            ? 'bg-emerald-950/75 text-emerald-200'
                            : 'bg-slate-950/70 text-slate-200'
                        }`}
                      >
                        {hasOwnImages ? 'Ảnh riêng' : 'Theo Loại phòng'}
                      </span>
                      {photoCount > 1 && (
                        <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-950/75 text-white text-[10px] font-bold">
                          <Images className="w-3 h-3" /> {photoCount} ảnh
                        </span>
                      )}
                    </button>

                    <div className="p-4 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-lg font-black text-slate-800 tracking-tight">
                          Phòng {room.roomNumber}
                        </span>
                        <StatusBadge status={room.status} />
                      </div>
                      <p className="text-xs text-slate-500">
                        <span className="font-semibold text-slate-700">{lodgingKindLabel(room.lodgingKind)} · {room.zoneName} · {formatRoomFloor(room.floor)}</span> ·{' '}
                        <span className="font-medium text-slate-700">{room.roomTypeName || 'Chưa gán loại'}</span>
                      </p>
                      {(() => {
                        const effView = room.effectiveViewType || room.viewType || room.roomTypeViewType;
                        if (!effView) return null;
                        return (
                          <span
                            className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                              ROOM_VIEW_BADGE_STYLES[effView]
                            }`}
                          >
                            <Eye className="w-3 h-3" /> {ROOM_VIEW_LABELS[effView]}
                            {room.viewType ? ' · Riêng' : ''}
                          </span>
                        );
                      })()}
                      {room.note && (
                        <p className="text-[11px] text-slate-400 italic line-clamp-1">{room.note}</p>
                      )}
                    </div>
                  </div>

                  <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPreviewRoom(room)}
                      className="text-xs"
                    >
                      <Images className="w-3.5 h-3.5 mr-1" /> Ảnh
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => void openRoom(room.id)}
                      className="text-xs font-semibold"
                    >
                      Sửa & Đổi ảnh
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Phân trang */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-200">
          <p className="text-xs text-slate-500">
            Hiển thị trang <span className="font-semibold text-slate-700">{page + 1}</span>
          </p>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={page === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
            >
              <ChevronLeft className="w-4 h-4 mr-1" /> Trước
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={!rooms.data || rooms.data.items.length < 20}
              onClick={() => setPage((p) => p + 1)}
            >
              Sau <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </div>
      </section>

      {/* 4. Modal tạo / chỉnh sửa phòng */}
      {edit !== undefined && (
        <RoomFormModal
          isOpen
          onClose={() => setEdit(undefined)}
          initialData={edit}
          roomTypes={types.data || []}
          onSubmit={save}
        />
      )}

      {/* 5. Modal xem thư viện ảnh phòng */}
      <Modal
        isOpen={previewRoom !== null}
        onClose={() => setPreviewRoom(null)}
        title={previewRoom ? `Hình ảnh Phòng ${previewRoom.roomNumber} · ${previewRoom.roomTypeName}` : ''}
        maxWidth="lg"
      >
        {previewRoom && (
          <div className="space-y-4">
            <RoomGalleryViewer
              images={
                previewRoom.effectiveGalleryImages && previewRoom.effectiveGalleryImages.length > 0
                  ? previewRoom.effectiveGalleryImages
                  : collectUniqueImages(
                      previewRoom.effectiveCoverImageUrl || previewRoom.coverImageUrl,
                      previewRoom.galleryImages,
                      previewRoom.roomTypeCoverImageUrl
                    )
              }
              alt={`Phòng ${previewRoom.roomNumber}`}
              badgeText={
                previewRoom.coverImageUrl || (previewRoom.galleryImages?.length ?? 0) > 0
                  ? `Ảnh riêng phòng ${previewRoom.roomNumber}`
                  : `Ảnh theo loại phòng ${previewRoom.roomTypeName}`
              }
            />
            <div className="flex justify-end pt-2 border-t border-slate-100">
              <Button
                size="sm"
                variant="primary"
                onClick={() => {
                  const targetId = previewRoom.id;
                  setPreviewRoom(null);
                  void openRoom(targetId);
                }}
              >
                Chỉnh sửa & Đổi ảnh phòng này
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
