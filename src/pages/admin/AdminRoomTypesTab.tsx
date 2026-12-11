import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, RefreshCw, Trash2, Images, Eye } from 'lucide-react';
import { http } from '../../services';
import { propertyApi } from '../../features/property/services/propertyApi';
import type {
  RoomTypeResponse,
  RoomTypeCreateRequest,
} from '../../features/property/types/room.types';
import type { PageResponse } from '../../types/api.types';
import { DEFAULT_ROOM_IMAGES } from '../../constants/roomMasterData';
import {
  BED_CONFIGURATION_PRESETS,
  ROOM_VIEW_BADGE_STYLES,
  ROOM_VIEW_LABELS,
  ROOM_VIEW_OPTIONS,
  type RoomViewType,
} from '../../constants/roomView';
import { formatCurrency } from '../../utils/formatCurrency';
import { collectUniqueImages, resolveMediaUrl } from '../../utils/mediaUrl';
import { getErrorMessage } from '../../utils/errorHandler';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { RoomImageManager } from '../../features/property/components/RoomImageManager';
import { LodgingTypeFields } from '../../features/property/components/LodgingTypeFields';
import { isWholeUnit, lodgingKindLabel, readLodgingTypeFields } from '../../features/property/constants/lodging';

interface AdminRoomTypesTabProps {
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
}

export const AdminRoomTypesTab: React.FC<AdminRoomTypesTabProps> = ({ onNotice, onError }) => {
  const client = useQueryClient();

  const [roomTypeModal, setRoomTypeModal] = useState<'create' | 'edit' | 'delete' | null>(null);
  const [selectedRoomType, setSelectedRoomType] = useState<RoomTypeResponse | null>(null);
  const [roomCategoryId, setRoomCategoryId] = useState('');
  const [viewType, setViewType] = useState<RoomViewType | ''>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [viewFilter, setViewFilter] = useState<string>('ALL');
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [formError, setFormError] = useState('');

  const {
    data: roomTypesRes,
    isLoading: roomTypesLoading,
    refetch: refetchRoomTypes,
    isRefetching: roomTypesRefetching,
  } = useQuery({
    queryKey: ['adminRoomTypes'],
    queryFn: async () => {
      const first = await http.get<PageResponse<RoomTypeResponse>>('/api/v1/room-types/admin', {
        params: { page: 0, size: 100 },
      });
      if (!first.success) throw new Error(first.message);
      const items = [...first.data.items];
      for (let page = 1; page < first.data.totalPages; page++) {
        const next = await http.get<PageResponse<RoomTypeResponse>>('/api/v1/room-types/admin', {
          params: { page, size: 100 },
        });
        if (!next.success) throw new Error(next.message);
        items.push(...next.data.items);
      }
      return { ...first, data: items };
    },
  });

  const { data: categoriesRes } = useQuery({
    queryKey: ['roomCategories'],
    queryFn: () => propertyApi.getRoomCategories(),
  });
  const fetchedCategories = Array.isArray(categoriesRes)
    ? categoriesRes
    : categoriesRes?.data || [];
  const categoriesList =
    selectedRoomType?.roomCategoryId &&
    !fetchedCategories.some((cat) => (cat.id || cat.categoryId) === selectedRoomType.roomCategoryId)
      ? [
          ...fetchedCategories,
          {
            id: selectedRoomType.roomCategoryId,
            code: selectedRoomType.roomCategoryCode || '',
            name: selectedRoomType.roomCategoryName || 'Hạng phòng hiện tại',
            tierLevel: selectedRoomType.tierLevel ?? 0,
            active: false,
          },
        ]
      : fetchedCategories;

  const roomTypesList = [...(roomTypesRes?.data || [])].sort((a, b) => {
    const tierDiff = (a.tierLevel ?? 999) - (b.tierLevel ?? 999);
    if (tierDiff !== 0) return tierDiff;
    const priceDiff = Number(a.basePrice || 0) - Number(b.basePrice || 0);
    if (priceDiff !== 0) return priceDiff;
    return a.name.localeCompare(b.name, 'vi');
  });

  const filteredRoomTypes = roomTypesList.filter((rt) => {
    if (categoryFilter !== 'ALL' && (rt.roomCategoryId || 'UNASSIGNED') !== categoryFilter) {
      return false;
    }
    if (viewFilter !== 'ALL' && (rt.viewType || 'NONE') !== viewFilter) {
      return false;
    }
    return true;
  });

  const groupedRoomTypes = (() => {
    const groups = new Map<
      string,
      { key: string; name: string; code?: string; tierLevel: number; items: RoomTypeResponse[] }
    >();
    for (const rt of filteredRoomTypes) {
      const key = rt.roomCategoryId || 'UNASSIGNED';
      const existing = groups.get(key);
      if (existing) {
        existing.items.push(rt);
      } else {
        groups.set(key, {
          key,
          name: rt.roomCategoryName || 'Chưa phân hạng phòng',
          code: rt.roomCategoryCode,
          tierLevel: rt.tierLevel ?? 999,
          items: [rt],
        });
      }
    }
    return Array.from(groups.values()).sort((a, b) => a.tierLevel - b.tierLevel);
  })();

  const openCreateModal = () => {
    setSelectedRoomType(null);
    setRoomCategoryId(fetchedCategories[0]?.id || '');
    setViewType('');
    setCoverImageUrl('');
    setFormError('');
    setRoomTypeModal('create');
  };

  const openEditModal = (rt: RoomTypeResponse) => {
    setSelectedRoomType(rt);
    setRoomCategoryId(rt.roomCategoryId || '');
    setViewType(rt.viewType || '');
    setCoverImageUrl(rt.coverImageUrl || '');
    setFormError('');
    setRoomTypeModal('edit');
  };

  const handleRoomTypeSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting || isUploading) return;

    setIsSubmitting(true);
    setFormError('');

    try {
      const form = new FormData(e.currentTarget);
      const selectedCategoryId = roomCategoryId.trim();
      if (roomTypeModal !== 'delete' && !selectedCategoryId) {
        throw new Error('Vui lòng chọn Hạng phòng trước khi lưu Loại phòng.');
      }

      const rawAmenities = String(form.get('amenitiesText') || '')
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);

      const payload: RoomTypeCreateRequest = {
        code: String(form.get('code') || '').trim().toUpperCase(),
        name: String(form.get('name') || '').trim(),
        roomCategoryId: selectedCategoryId,
        ...readLodgingTypeFields(form),
        basePrice: Number(form.get('basePrice')) || 0,
        maxOccupancy: Number(form.get('maxOccupancy')) || 2,
        extraAdultsAllowed: Number(form.get('extraAdultsAllowed')) || 0,
        extraChildrenAllowed: Number(form.get('extraChildrenAllowed')) || 0,
        sizeM2: Number(form.get('sizeM2')) || 30,
        bedConfiguration: String(form.get('bedConfiguration') || '').trim(),
        viewType: viewType || undefined,
        description: String(form.get('description') || '').trim(),
        coverImageUrl: coverImageUrl.trim(),
        galleryImages: coverImageUrl.trim() ? [coverImageUrl.trim()] : [],
        amenities: rawAmenities,
        active: form.get('active') === 'on',
      };

      if (roomTypeModal === 'create') {
        const res = await propertyApi.createRoomType(payload);
        if (!res.success) throw new Error(res.message || 'Không thể tạo loại phòng mới.');
        onNotice(`Đã thêm loại phòng "${payload.name}" thành công!`);
      } else if (roomTypeModal === 'edit' && selectedRoomType) {
        const targetId = selectedRoomType.id || selectedRoomType.roomTypeId || '';
        const res = await propertyApi.updateRoomType(targetId, payload);
        if (!res.success) throw new Error(res.message || 'Không thể cập nhật loại phòng.');
        onNotice(`Đã cập nhật loại phòng "${payload.name}" thành công!`);
      } else if (roomTypeModal === 'delete' && selectedRoomType) {
        const targetId = selectedRoomType.id || selectedRoomType.roomTypeId || '';
        const res = await propertyApi.deleteRoomType(targetId);
        if (!res.success) throw new Error(res.message || 'Không thể xóa loại phòng này.');
        onNotice(`Đã xóa loại phòng "${selectedRoomType.name}" khỏi hệ thống.`);
      }

      setRoomTypeModal(null);
      setSelectedRoomType(null);
      await Promise.all([
        client.invalidateQueries({ queryKey: ['adminRoomTypes'] }),
        client.invalidateQueries({ queryKey: ['adminRoomTypesSummary'] }),
        client.invalidateQueries({ queryKey: ['roomTypes'] }),
        client.invalidateQueries({ queryKey: ['publicRoomTypes'] }),
        client.invalidateQueries({ queryKey: ['publicHotelRooms'] }),
        client.invalidateQueries({ queryKey: ['roomTypeDetails'] }),
        client.invalidateQueries({ queryKey: ['roomCategories'] }),
        client.invalidateQueries({ queryKey: ['adminRoomCategories'] }),
        client.invalidateQueries({ queryKey: ['availability'] }),
        client.invalidateQueries({ queryKey: ['adminRoomsFloorPlan'] }),
        client.invalidateQueries({ queryKey: ['floorPlan'] }),
        client.invalidateQueries({ queryKey: ['managedRooms'] }),
      ]);
    } catch (err: unknown) {
      const errMsg = getErrorMessage(err, 'Thao tác với loại phòng thất bại.');
      setFormError(errMsg);
      onError(errMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4 animate-fadeIn">
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-black text-slate-900">
            Danh Mục Loại Phòng (Room Types)
          </h2>
          <p className="text-xs text-slate-500">
            Quản lý từng loại phòng theo Hạng phòng, cấu hình giường, giá niêm yết, ảnh đại diện & thư viện ảnh hiển thị cho khách
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-10 px-3 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="ALL">Tất cả hạng phòng</option>
            {fetchedCategories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                Hạng {cat.name} ({cat.code})
              </option>
            ))}
          </select>

          <select
            value={viewFilter}
            onChange={(e) => setViewFilter(e.target.value)}
            className="h-10 px-3 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="ALL">Tất cả hướng nhìn</option>
            {ROOM_VIEW_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <Button
            variant="primary"
            onClick={openCreateModal}
            className="font-black text-xs shadow-sm shadow-blue-500/20 h-10 px-4"
          >
            <Plus className="w-4 h-4 mr-1.5" /> Thêm Loại Phòng Mới
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => refetchRoomTypes()}
            isLoading={roomTypesRefetching}
            className="h-10 px-3 font-bold"
            title="Làm mới loại phòng"
          >
            <RefreshCw className={`w-4 h-4 ${roomTypesRefetching ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      {/* Nhóm thẻ loại phòng theo Hạng phòng (tierLevel ASC -> basePrice ASC) */}
      {roomTypesLoading ? (
        <div className="p-12 text-center text-slate-400 text-sm">
          Đang tải danh mục loại phòng...
        </div>
      ) : groupedRoomTypes.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 text-sm">
          Không có loại phòng nào phù hợp với bộ lọc hiện tại.
        </div>
      ) : (
        <div className="space-y-6">
          {groupedRoomTypes.map((group) => (
            <section key={group.key} className="space-y-3">
              <div className="flex items-center justify-between gap-2 px-1">
                <div className="flex items-center gap-2">
                  {group.code && (
                    <span className="px-2.5 py-0.5 rounded-lg bg-slate-900 text-amber-300 font-mono font-bold text-xs">
                      {group.code}
                    </span>
                  )}
                  <h3 className="text-sm font-black text-slate-800 uppercase tracking-wide">
                    Hạng {group.name}
                  </h3>
                  <span className="text-xs text-slate-500 font-semibold">
                    ({group.items.length} loại phòng)
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {group.items.map((rt) => {
                  const fallbackImg =
                    DEFAULT_ROOM_IMAGES?.[rt.code] ||
                    DEFAULT_ROOM_IMAGES?.['STD'] ||
                    'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800&q=80';
                  const displayCover = resolveMediaUrl(rt.coverImageUrl) || fallbackImg;
                  const totalImages = collectUniqueImages(rt.coverImageUrl, rt.galleryImages).length;

                  return (
                    <div
                      key={rt.id || rt.code}
                      className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden flex flex-col group hover:shadow-md transition-shadow"
                    >
                      <div className="h-44 relative overflow-hidden bg-slate-900">
                        <img
                          src={displayCover}
                          alt={rt.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
                          <span className="px-3 py-1 rounded-full bg-slate-950/80 backdrop-blur-xs text-amber-300 font-mono font-black text-xs border border-white/20">
                            {rt.code}
                          </span>
                          {rt.viewType && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sky-600/90 backdrop-blur-xs text-white font-bold text-[11px]">
                              <Eye className="w-3 h-3" /> {ROOM_VIEW_LABELS[rt.viewType]}
                            </span>
                          )}
                        </div>

                        {totalImages > 0 && (
                          <div className="absolute top-3 right-3">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-950/75 text-white text-[11px] font-bold">
                              <Images className="w-3 h-3" /> {totalImages} ảnh
                            </span>
                          </div>
                        )}

                        <div className="absolute bottom-3 right-3">
                          <span className="px-3 py-1 rounded-xl bg-blue-600/90 backdrop-blur-xs text-white font-black text-xs shadow-sm">
                            {formatCurrency(rt.basePrice)} / đêm
                          </span>
                        </div>
                      </div>

                      <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="font-black text-slate-900 text-base leading-snug">
                              {rt.name}
                            </h4>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${
                                rt.active
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : 'bg-slate-100 text-slate-500 border-slate-200'
                              }`}
                            >
                              {rt.active ? 'Đang bán' : 'Đang ẩn'}
                            </span>
                          </div>
                          {rt.viewType && (
                            <span
                              className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full border ${
                                ROOM_VIEW_BADGE_STYLES[rt.viewType]
                              }`}
                            >
                              <Eye className="w-3 h-3" /> {ROOM_VIEW_LABELS[rt.viewType]}
                            </span>
                          )}
                          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                            {rt.description || 'Loại phòng nghỉ dưỡng cao cấp với đầy đủ tiện nghi tiêu chuẩn 5 sao.'}
                          </p>
                        </div>

                        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 font-medium">
                          <span>{lodgingKindLabel(rt.lodgingKind)}{isWholeUnit(rt.lodgingKind) ? ' nguyên căn' : ''}</span>
                          <span>{rt.bedroomCount ?? 1} phòng ngủ</span>
                          <span>Sức chứa: <strong>{rt.maxOccupancy} người lớn</strong></span>
                          <span>Giường: <strong>{rt.bedConfiguration || 'Tiêu chuẩn'}</strong></span>
                          <span>Diện tích: <strong>{rt.sizeM2 || 35} m²</strong></span>
                        </div>

                        <div className="pt-2 flex items-center justify-end gap-2">
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => openEditModal(rt)}
                            className="font-bold text-xs"
                          >
                            Chỉnh sửa & Đổi ảnh
                          </Button>

                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => {
                              setSelectedRoomType(rt);
                              setFormError('');
                              setRoomTypeModal('delete');
                            }}
                            className="font-bold text-xs px-2.5"
                            title="Xóa loại phòng"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* MODAL QUẢN LÝ LOẠI PHÒNG */}
      <Modal
        isOpen={roomTypeModal !== null}
        onClose={() => {
          if (!isSubmitting && !isUploading) setRoomTypeModal(null);
        }}
        title={
          roomTypeModal === 'create'
            ? 'Thêm Loại Phòng Mới'
            : roomTypeModal === 'edit'
            ? `Chỉnh Sửa Loại Phòng: ${selectedRoomType?.name}`
            : 'Xác Nhận Xóa Loại Phòng'
        }
        maxWidth={roomTypeModal === 'delete' ? 'md' : 'lg'}
      >
        {roomTypeModal && (
          <form onSubmit={handleRoomTypeSubmit} className="space-y-4">
            {roomTypeModal !== 'delete' ? (
              <>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Thuộc Hạng Phòng <span className="text-rose-500">*</span>
                  </label>
                  <select
                    name="roomCategoryId"
                    value={roomCategoryId}
                    onChange={(e) => setRoomCategoryId(e.target.value)}
                    required
                    className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-semibold"
                  >
                    <option value="">-- Chọn hạng phòng --</option>
                    {categoriesList.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name} {cat.code ? `(${cat.code})` : ''} — Bậc {cat.tierLevel}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Input
                    name="code"
                    label="Mã loại phòng"
                    placeholder="VD: DLX_KING, DLX_TWIN"
                    defaultValue={selectedRoomType?.code || ''}
                    readOnly={roomTypeModal === 'edit'}
                    required
                  />
                  <Input
                    name="name"
                    label="Tên loại phòng"
                    placeholder="Ví dụ Deluxe King hoặc Villa biển 2 phòng ngủ"
                    defaultValue={selectedRoomType?.name || ''}
                    required
                  />
                </div>

                <LodgingTypeFields roomType={selectedRoomType} />

                <div className="grid grid-cols-2 gap-3">
                  <Input
                    name="basePrice"
                    type="number"
                    label="Giá mỗi đêm cho một phòng hoặc một căn (VNĐ)"
                    placeholder="VD: 1800000"
                    defaultValue={selectedRoomType?.basePrice || 1500000}
                    required
                  />
                  <Input
                    name="maxOccupancy"
                    type="number"
                    label="Sức chứa người lớn mỗi phòng/căn"
                    defaultValue={selectedRoomType?.maxOccupancy || 2}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <Input
                    name="sizeM2"
                    type="number"
                    label="Diện tích (m²)"
                    defaultValue={selectedRoomType?.sizeM2 || 35}
                  />
                  <div>
                    <Input
                      name="bedConfiguration"
                      label="Kiểu giường"
                      list="admin-roomtype-bed-presets"
                      placeholder="VD: 1 Giường King hoặc 2 Giường đơn"
                      defaultValue={selectedRoomType?.bedConfiguration || '1 Giường King'}
                    />
                    <datalist id="admin-roomtype-bed-presets">
                      {BED_CONFIGURATION_PRESETS.map((preset) => (
                        <option key={preset} value={preset} />
                      ))}
                    </datalist>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Hướng nhìn mặc định (View)
                    </label>
                    <select
                      name="viewType"
                      value={viewType}
                      onChange={(e) => setViewType(e.target.value as RoomViewType | '')}
                      className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-semibold"
                    >
                      <option value="">-- Chưa chỉ định --</option>
                      {ROOM_VIEW_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Input
                    name="extraAdultsAllowed"
                    type="number"
                    min={0}
                    max={5}
                    label="Người lớn thêm tối đa"
                    defaultValue={selectedRoomType?.extraAdultsAllowed ?? 0}
                  />
                  <Input
                    name="extraChildrenAllowed"
                    type="number"
                    min={0}
                    max={5}
                    label="Trẻ em thêm tối đa"
                    defaultValue={selectedRoomType?.extraChildrenAllowed ?? 0}
                  />
                </div>

                <Input
                  name="amenitiesText"
                  label="Tiện ích phòng (ngăn cách bằng dấu phẩy)"
                  placeholder="VD: Wi-Fi tốc độ cao, Ban công hướng biển, Bồn tắm nằm"
                  defaultValue={(selectedRoomType?.amenities || []).join(', ')}
                />

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Mô tả phòng</label>
                  <textarea
                    name="description"
                    rows={3}
                    defaultValue={selectedRoomType?.description || ''}
                    placeholder="Mô tả không gian và trải nghiệm nghỉ dưỡng..."
                    className="w-full p-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <RoomImageManager
                  coverLabel="Ảnh đại diện Loại phòng (ảnh chi tiết từng phòng được thêm ở mục Phòng vật lý)"
                  coverImageUrl={coverImageUrl}
                  onCoverChange={setCoverImageUrl}
                  showGallery={false}
                  onUploadingChange={setIsUploading}
                  disabled={isSubmitting}
                />

                <label className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    name="active"
                    defaultChecked={roomTypeModal === 'create' ? true : Boolean(selectedRoomType?.active)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-xs leading-relaxed">
                    <strong className="block text-slate-800">Đang mở bán công khai</strong>
                    <span className="text-slate-500">
                      Hiển thị loại phòng này trên Trang chủ, Trang danh sách phòng và Trang đặt phòng.
                    </span>
                  </span>
                </label>
              </>
            ) : (
              <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-900 space-y-2">
                <p className="font-bold">Bạn có chắc chắn muốn xóa loại phòng này?</p>
                <p>
                  Loại phòng <strong>{selectedRoomType?.name} ({selectedRoomType?.code})</strong> chỉ có thể xóa khi không còn phòng vật lý nào trực thuộc.
                </p>
              </div>
            )}

            {formError && <p className="text-xs font-bold text-rose-700 bg-rose-50 p-3 rounded-xl">{formError}</p>}

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
              <Button
                type="button"
                variant="secondary"
                disabled={isSubmitting || isUploading}
                onClick={() => setRoomTypeModal(null)}
              >
                Hủy bỏ
              </Button>
              <Button
                type="submit"
                variant={roomTypeModal === 'delete' ? 'danger' : 'primary'}
                isLoading={isSubmitting}
                disabled={isUploading}
              >
                {roomTypeModal === 'create'
                  ? 'Thêm Loại Phòng'
                  : roomTypeModal === 'edit'
                  ? 'Lưu Thay Đổi'
                  : 'Xóa Loại Phòng'}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
