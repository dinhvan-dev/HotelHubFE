import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { propertyApi } from '../services/propertyApi';
import type { RoomCategoryResponse } from '../types/room.types';
import { Modal } from '../../../components/ui/Modal';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';
import { RoomImageManager } from './RoomImageManager';
import { getErrorMessage } from '../../../utils/errorHandler';

export function RoomCategoryEditor({ category }: { category?: RoomCategoryResponse }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');
  const [coverImageUrl, setCoverImageUrl] = useState(category?.coverImageUrl || '');
  const client = useQueryClient();

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || isUploading) return;
    const form = new FormData(event.currentTarget);
    const code = String(form.get('code') || '').trim().toUpperCase();
    const name = String(form.get('name') || '').trim();
    const tierLevel = Number(form.get('tierLevel')) || 1;
    const description = String(form.get('description') || '').trim();
    const trimmedCover = coverImageUrl.trim();
    const active = form.get('active') === 'on';

    setBusy(true);
    setError('');
    try {
      const id = category?.id || category?.categoryId;
      const res = id
        ? await propertyApi.updateRoomCategory(id, {
            name,
            tierLevel,
            description: description || undefined,
            coverImageUrl: trimmedCover || undefined,
            active,
          })
        : await propertyApi.createRoomCategory({
            code,
            name,
            tierLevel,
            description: description || undefined,
            coverImageUrl: trimmedCover || undefined,
            active,
          });
      if (!res.success) throw new Error(res.message);
      await client.invalidateQueries({ queryKey: ['roomCategories'] });
      await client.invalidateQueries({ queryKey: ['adminRoomCategories'] });
      await client.invalidateQueries({ queryKey: ['roomTypes'] });
      await client.invalidateQueries({ queryKey: ['publicRoomTypes'] });
      await client.invalidateQueries({ queryKey: ['availability'] });
      setOpen(false);
    } catch (failure) {
      setError(getErrorMessage(failure, 'Không lưu được hạng phòng.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Button
        variant={category ? 'secondary' : 'primary'}
        size="sm"
        onClick={() => {
          setError('');
          setCoverImageUrl(category?.coverImageUrl || '');
          setOpen(true);
        }}
      >
        {category ? 'Sửa hạng phòng' : 'Thêm hạng phòng'}
      </Button>
      <Modal
        isOpen={open}
        onClose={() => {
          if (!busy && !isUploading) setOpen(false);
        }}
        title={category ? `Chỉnh sửa hạng phòng: ${category.name}` : 'Thêm hạng phòng mới'}
      >
        <form onSubmit={save}>
          <fieldset disabled={busy} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Input
                id="cat-code"
                name="code"
                label="Mã hạng phòng"
                placeholder="VD: STD, SUP, DLX, SUT"
                defaultValue={category?.code}
                required
                maxLength={50}
                pattern="[A-Za-z0-9_-]+"
                readOnly={!!category}
              />
              <Input
                id="cat-tier"
                name="tierLevel"
                label="Cấp bậc hiển thị"
                type="number"
                defaultValue={category?.tierLevel ?? 1}
                min={1}
                max={100}
                required
              />
            </div>
            <Input
              id="cat-name"
              name="name"
              label="Tên hạng phòng"
              placeholder="VD: Deluxe, Suite, Standard..."
              defaultValue={category?.name}
              required
              maxLength={100}
            />
            <RoomImageManager
              coverLabel="Ảnh đại diện Hạng phòng (Tùy chọn)"
              coverImageUrl={coverImageUrl}
              onCoverChange={setCoverImageUrl}
              onUploadingChange={setIsUploading}
              showGallery={false}
              disabled={busy}
            />
            <div>
              <label htmlFor="cat-desc" className="block text-xs font-bold text-slate-700 mb-1">
                Mô tả hạng phòng
              </label>
              <textarea
                id="cat-desc"
                name="description"
                rows={3}
                defaultValue={category?.description || ''}
                placeholder="Mô tả tiêu chuẩn tiện ích và đẳng cấp của hạng phòng..."
                className="w-full p-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <label className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
              <input
                type="checkbox"
                name="active"
                defaultChecked={category ? Boolean(category.active) : true}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-xs leading-relaxed">
                <strong className="block text-slate-800">Đang mở bán công khai</strong>
                <span className="text-slate-500">
                  Khi tắt, toàn bộ loại phòng thuộc hạng phòng này sẽ tự động ẩn khỏi trang khách và chặn đặt phòng mới.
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
                Lưu hạng phòng
              </Button>
            </div>
          </fieldset>
        </form>
      </Modal>
    </>
  );
}
