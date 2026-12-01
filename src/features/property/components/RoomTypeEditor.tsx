import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { propertyApi } from '../services/propertyApi';
import type { RoomTypeResponse } from '../types/room.types';
import { Modal } from '../../../components/ui/Modal';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';

export function RoomTypeEditor({ roomType }: { roomType?: RoomTypeResponse }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const client = useQueryClient();

  const { data: categoriesRes } = useQuery({
    queryKey: ['roomCategories'],
    queryFn: () => propertyApi.getRoomCategories(),
    enabled: open,
  });

  const categories = categoriesRes?.data || [];

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const roomCategoryId = String(form.get('roomCategoryId') || '').trim();
    if (!roomCategoryId) {
      setError('Vui lòng chọn Hạng phòng trước khi lưu Loại phòng.');
      return;
    }
    const data = {
      name: String(form.get('name')).trim(),
      code: String(form.get('code')).trim().toUpperCase(),
      roomCategoryId,
      bedConfiguration: String(form.get('bedConfiguration') || '').trim() || undefined,
      basePrice: Number(form.get('price')),
      maxOccupancy: Number(form.get('capacity')),
      sizeM2: Number(form.get('sizeM2')) || roomType?.sizeM2 || 30,
      description: String(form.get('description')).trim(),
    };
    setBusy(true);
    setError('');
    try {
      const id = roomType?.id || roomType?.roomTypeId;
      const res = id
        ? await propertyApi.updateRoomType(id, {
            ...data,
            active: roomType?.active ?? true,
            amenities: roomType?.amenities,
            coverImageUrl: roomType?.coverImageUrl,
            extraAdultsAllowed: roomType?.extraAdultsAllowed,
            extraChildrenAllowed: roomType?.extraChildrenAllowed,
          })
        : await propertyApi.createRoomType(data);
      if (!res.success) throw new Error(res.message);
      await client.invalidateQueries({ queryKey: ['roomTypes'] });
      await client.invalidateQueries({ queryKey: ['adminRoomTypes'] });
      await client.invalidateQueries({ queryKey: ['roomCategories'] });
      setOpen(false);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Không lưu được loại phòng.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        onClick={() => {
          setError('');
          setOpen(true);
        }}
      >
        {roomType ? 'Sửa loại phòng & giá' : 'Thêm loại phòng'}
      </Button>
      <Modal
        isOpen={open}
        onClose={() => {
          if (!busy) setOpen(false);
        }}
        title={roomType ? 'Chỉnh sửa loại phòng' : 'Thêm loại phòng'}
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
                defaultValue={roomType?.roomCategoryId || ''}
                required
                className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
              >
                <option value="">-- Chọn hạng phòng --</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name} ({cat.code})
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
            <div className="grid grid-cols-2 gap-3">
              <Input
                id="type-bed"
                name="bedConfiguration"
                label="Cấu hình giường"
                placeholder="VD: 1 Giường King / 2 Giường đơn Twin"
                defaultValue={roomType?.bedConfiguration || '1 Giường đôi King'}
                maxLength={50}
              />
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
              id="type-description"
              name="description"
              label="Mô tả"
              defaultValue={roomType?.description}
            />
            {error && (
              <p role="alert" className="text-xs font-bold text-rose-700 bg-rose-50 p-3 rounded-xl">
                {error}
              </p>
            )}
            <Button type="submit" isLoading={busy}>
              Lưu loại phòng
            </Button>
          </fieldset>
        </form>
      </Modal>
    </>
  );
}
