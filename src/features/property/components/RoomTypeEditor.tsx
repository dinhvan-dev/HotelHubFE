import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { propertyApi } from '../services/propertyApi';
import type { RoomTypeResponse } from '../types/room.types';
import { Modal } from '../../../components/ui/Modal';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';
import { RoomImageManager } from './RoomImageManager';
import { LodgingTypeFields } from './LodgingTypeFields';
import { readLodgingTypeFields } from '../constants/lodging';
import { getErrorMessage } from '../../../utils/errorHandler';
import {
  BED_CONFIGURATION_PRESETS,
  ROOM_VIEW_OPTIONS,
  type RoomViewType,
} from '../../../constants/roomView';

export function RoomTypeEditor({ roomType }: { roomType?: RoomTypeResponse }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');
  const [roomCategoryId, setRoomCategoryId] = useState(roomType?.roomCategoryId || '');
  const [viewType, setViewType] = useState<RoomViewType | ''>(roomType?.viewType || '');
  const [coverImageUrl, setCoverImageUrl] = useState(roomType?.coverImageUrl || '');
  const client = useQueryClient();

  const { data: categoriesRes, isPending: categoriesLoading } = useQuery({
    queryKey: ['roomCategories'],
    queryFn: () => propertyApi.getRoomCategories(),
    enabled: open,
  });

  const fetchedCategories = Array.isArray(categoriesRes)
    ? categoriesRes
    : categoriesRes?.data || [];
  const categories =
    roomType?.roomCategoryId &&
    !fetchedCategories.some((cat) => (cat.id || cat.categoryId) === roomType.roomCategoryId)
      ? [
          ...fetchedCategories,
          {
            id: roomType.roomCategoryId,
            code: roomType.roomCategoryCode || '',
            name: roomType.roomCategoryName || 'Hạng phòng hiện tại',
            tierLevel: roomType.tierLevel ?? 0,
            active: false,
          },
        ]
      : fetchedCategories;

  function handleOpen() {
    setError('');
    setRoomCategoryId(roomType?.roomCategoryId || '');
    setViewType(roomType?.viewType || '');
    setCoverImageUrl(roomType?.coverImageUrl || '');
    setOpen(true);
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || isUploading) return;
    const form = new FormData(event.currentTarget);
    const selectedCategoryId = roomCategoryId.trim();
    if (!selectedCategoryId) {
      setError('Vui lòng chọn Hạng phòng trước khi lưu Loại phòng.');
      return;
    }
    const amenities = String(form.get('amenitiesText') || '')
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    const data = {
      name: String(form.get('name')).trim(),
      code: String(form.get('code')).trim().toUpperCase(),
      roomCategoryId: selectedCategoryId,
      ...readLodgingTypeFields(form),
      bedConfiguration: String(form.get('bedConfiguration') || '').trim() || undefined,
      viewType: viewType || undefined,
      basePrice: Number(form.get('price')),
      maxOccupancy: Number(form.get('capacity')),
      sizeM2: Number(form.get('sizeM2')) || roomType?.sizeM2 || 30,
      description: String(form.get('description')).trim(),
      coverImageUrl: coverImageUrl.trim(),
      galleryImages: coverImageUrl.trim() ? [coverImageUrl.trim()] : [],
      amenities,
      active: form.get('active') === 'on',
      extraAdultsAllowed: roomType?.extraAdultsAllowed ?? 0,
      extraChildrenAllowed: roomType?.extraChildrenAllowed ?? 0,
    };

    setBusy(true);
    setError('');
    try {
      const id = roomType?.id || roomType?.roomTypeId;
      const res = id
        ? await propertyApi.updateRoomType(id, data)
        : await propertyApi.createRoomType(data);
      if (!res.success) throw new Error(res.message);
      await Promise.all([
        client.invalidateQueries({ queryKey: ['roomTypes'] }),
        client.invalidateQueries({ queryKey: ['adminRoomTypes'] }),
        client.invalidateQueries({ queryKey: ['adminRoomTypesSummary'] }),
        client.invalidateQueries({ queryKey: ['publicRoomTypes'] }),
        client.invalidateQueries({ queryKey: ['publicHotelRooms'] }),
        client.invalidateQueries({ queryKey: ['roomTypeDetails'] }),
        client.invalidateQueries({ queryKey: ['roomCategories'] }),
        client.invalidateQueries({ queryKey: ['availability'] }),
        client.invalidateQueries({ queryKey: ['adminRoomsFloorPlan'] }),
        client.invalidateQueries({ queryKey: ['floorPlan'] }),
        client.invalidateQueries({ queryKey: ['managedRooms'] }),
      ]);
      setOpen(false);
    } catch (failure) {
      setError(getErrorMessage(failure, 'Không lưu được loại phòng.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Button variant="secondary" size="sm" onClick={handleOpen}>
        {roomType ? 'Sửa & Đổi ảnh' : 'Thêm loại phòng'}
      </Button>
      <Modal
        isOpen={open}
        onClose={() => {
          if (!busy && !isUploading) setOpen(false);
        }}
        title={roomType ? `Chỉnh sửa loại phòng: ${roomType.name}` : 'Thêm loại phòng'}
        maxWidth="lg"
      >
        <form onSubmit={save}>
          <fieldset disabled={busy} className="space-y-4">
            <div>
              <label htmlFor="type-category" className="block text-xs font-bold text-slate-700 mb-1">
                Thuộc Hạng phòng <span className="text-rose-500">*</span>
              </label>
              <select
                id="type-category"
                name="roomCategoryId"
                value={roomCategoryId}
                onChange={(e) => setRoomCategoryId(e.target.value)}
                required
                className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
              >
                <option value="">
                  {categoriesLoading ? 'Đang tải danh sách hạng phòng...' : '-- Chọn hạng phòng --'}
                </option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name} {cat.code ? `(${cat.code})` : ''}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input
                id="type-code"
                name="code"
                label="Mã loại phòng"
                placeholder="VD: DLX_KING, DLX_TWIN"
                defaultValue={roomType?.code}
                required
                maxLength={50}
                pattern="[A-Za-z0-9_-]+"
                readOnly={!!roomType}
              />
              <Input
                id="type-name"
                name="name"
                label="Tên loại phòng"
                placeholder="VD: Deluxe King View Phố"
                defaultValue={roomType?.name}
                required
                maxLength={100}
              />
            </div>
            <LodgingTypeFields roomType={roomType} />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <Input
                  id="type-bed"
                  name="bedConfiguration"
                  label="Kiểu giường"
                  list="roomtype-editor-bed-presets"
                  placeholder="VD: 1 Giường King / 2 Giường đơn Twin"
                  defaultValue={roomType?.bedConfiguration || '1 Giường King'}
                  maxLength={50}
                />
                <datalist id="roomtype-editor-bed-presets">
                  {BED_CONFIGURATION_PRESETS.map((preset) => (
                    <option key={preset} value={preset} />
                  ))}
                </datalist>
              </div>
              <div>
                <label htmlFor="type-view" className="block text-xs font-bold text-slate-700 mb-1">
                  Hướng nhìn mặc định (View)
                </label>
                <select
                  id="type-view"
                  name="viewType"
                  value={viewType}
                  onChange={(e) => setViewType(e.target.value as RoomViewType | '')}
                  className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                >
                  <option value="">-- Chưa chỉ định --</option>
                  {ROOM_VIEW_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <Input
                id="type-size"
                name="sizeM2"
                label="Diện tích (m²)"
                type="number"
                defaultValue={roomType?.sizeM2 || 30}
                min={10}
                max={1000}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input
                id="type-price"
                name="price"
                label="Giá cơ bản / đêm (VND)"
                type="number"
                defaultValue={roomType?.basePrice}
                min={0.01}
                max={999999999999.99}
                step="0.01"
                required
              />
              <Input
                id="type-capacity"
                name="capacity"
                label="Sức chứa tiêu chuẩn"
                type="number"
                defaultValue={roomType?.maxOccupancy || 2}
                min={1}
                max={20}
                required
              />
            </div>
            <Input
              id="type-amenities"
              name="amenitiesText"
              label="Tiện ích phòng (ngăn cách bằng dấu phẩy)"
              placeholder="VD: Wi-Fi tốc độ cao, Ban công hướng biển, Bồn tắm nằm"
              defaultValue={(roomType?.amenities || []).join(', ')}
            />
            <Input
              id="type-description"
              name="description"
              label="Mô tả"
              defaultValue={roomType?.description}
            />

            <RoomImageManager
              coverLabel="Ảnh đại diện Loại phòng (ảnh chi tiết từng phòng được thêm ở mục Phòng vật lý)"
              coverImageUrl={coverImageUrl}
              onCoverChange={setCoverImageUrl}
              showGallery={false}
              onUploadingChange={setIsUploading}
              disabled={busy}
            />

            <label className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
              <input
                type="checkbox"
                name="active"
                defaultChecked={roomType ? Boolean(roomType.active) : true}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-xs leading-relaxed">
                <strong className="block text-slate-800">Đang mở bán công khai</strong>
                <span className="text-slate-500">
                  Hiển thị loại phòng này trên Trang chủ, Trang danh sách phòng và Trang đặt phòng.
                </span>
              </span>
            </label>

            {error && (
              <p role="alert" className="text-xs font-bold text-rose-700 bg-rose-50 p-3 rounded-xl">
                {error}
              </p>
            )}
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <Button type="button" variant="secondary" onClick={() => setOpen(false)} disabled={busy || isUploading}>
                Hủy
              </Button>
              <Button type="submit" isLoading={busy} disabled={isUploading}>
                Lưu loại phòng
              </Button>
            </div>
          </fieldset>
        </form>
      </Modal>
    </>
  );
}
