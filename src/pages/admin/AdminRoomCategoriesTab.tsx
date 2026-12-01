import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, RefreshCw, Trash2, Award } from 'lucide-react';
import { propertyApi } from '../../features/property/services/propertyApi';
import type {
  RoomCategoryResponse,
  RoomCategoryCreateRequest,
} from '../../features/property/types/room.types';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { RoomImageManager } from '../../features/property/components/RoomImageManager';
import { resolveMediaUrl } from '../../utils/mediaUrl';
import { getErrorMessage } from '../../utils/errorHandler';

interface AdminRoomCategoriesTabProps {
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
}

export const AdminRoomCategoriesTab: React.FC<AdminRoomCategoriesTabProps> = ({
  onNotice,
  onError,
}) => {
  const client = useQueryClient();

  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'delete' | null>(null);
  const [selected, setSelected] = useState<RoomCategoryResponse | null>(null);
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [formError, setFormError] = useState('');

  const {
    data: categoriesRes,
    isLoading,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: ['adminRoomCategories'],
    queryFn: async () => {
      const res = await propertyApi.getAdminRoomCategories({ page: 0, size: 100 });
      if (!res.success) throw new Error(res.message);
      return res.data.items;
    },
  });

  const categories = categoriesRes || [];

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting || isUploading) return;

    setIsSubmitting(true);
    setFormError('');

    try {
      const form = new FormData(e.currentTarget);

      if (modalMode === 'create') {
        const payload: RoomCategoryCreateRequest = {
          code: String(form.get('code') || '').trim().toUpperCase(),
          name: String(form.get('name') || '').trim(),
          tierLevel: Number(form.get('tierLevel')) || 1,
          description: String(form.get('description') || '').trim() || undefined,
          coverImageUrl: coverImageUrl.trim() || undefined,
          active: form.get('active') === 'on',
        };
        const res = await propertyApi.createRoomCategory(payload);
        if (!res.success) throw new Error(res.message || 'Không thể tạo hạng phòng mới.');
        onNotice(`Đã thêm hạng phòng "${payload.name}" (${payload.code}) thành công!`);
      } else if (modalMode === 'edit' && selected) {
        const id = selected.id || selected.categoryId || '';
        const res = await propertyApi.updateRoomCategory(id, {
          name: String(form.get('name') || '').trim(),
          tierLevel: Number(form.get('tierLevel')) || selected.tierLevel || 1,
          description: String(form.get('description') || '').trim() || undefined,
          coverImageUrl: coverImageUrl.trim() || undefined,
          active: form.get('active') === 'on',
        });
        if (!res.success) throw new Error(res.message || 'Không thể cập nhật hạng phòng.');
        onNotice(`Đã cập nhật hạng phòng "${selected.name}" thành công!`);
      } else if (modalMode === 'delete' && selected) {
        const id = selected.id || selected.categoryId || '';
        const res = await propertyApi.deleteRoomCategory(id);
        if (!res.success) throw new Error(res.message || 'Không thể xóa hạng phòng.');
        onNotice(`Đã xóa hạng phòng "${selected.name}" khỏi hệ thống.`);
      }

      setModalMode(null);
      setSelected(null);
      await client.invalidateQueries({ queryKey: ['adminRoomCategories'] });
      await client.invalidateQueries({ queryKey: ['roomCategories'] });
      await client.invalidateQueries({ queryKey: ['adminRoomTypes'] });
      await client.invalidateQueries({ queryKey: ['roomTypes'] });
      await client.invalidateQueries({ queryKey: ['publicRoomTypes'] });
      await client.invalidateQueries({ queryKey: ['availability'] });
    } catch (err: unknown) {
      const msg = getErrorMessage(err, 'Thao tác với hạng phòng thất bại.');
      setFormError(msg);
      onError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4 animate-fadeIn">
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-black text-slate-900">
            Quản Lý Hạng Phòng (Room Categories)
          </h2>
          <p className="text-xs text-slate-500">
            Phân cấp hạng phòng khách sạn (Standard, Superior, Deluxe, Suite...) làm cha cho các Loại phòng chi tiết
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="primary"
            onClick={() => {
              setSelected(null);
              setCoverImageUrl('');
              setFormError('');
              setModalMode('create');
            }}
            className="font-black text-xs shadow-sm shadow-blue-500/20 h-10 px-4"
          >
            <Plus className="w-4 h-4 mr-1.5" /> Thêm Hạng Phòng
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => refetch()}
            isLoading={isRefetching}
            className="h-10 px-3 font-bold"
            title="Làm mới hạng phòng"
          >
            <RefreshCw className={`w-4 h-4 ${isRefetching ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="p-12 text-center text-slate-400 text-sm">Đang tải danh mục hạng phòng...</div>
      ) : categories.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 space-y-2">
          <Award className="w-10 h-10 mx-auto text-slate-300" />
          <p className="font-bold text-slate-600 text-sm">Chưa có hạng phòng nào được thiết lập</p>
          <p className="text-xs">
            Hãy tạo các hạng phòng chuẩn như Standard (STD), Superior (SUP), Deluxe (DLX), Suite (SUT) trước khi tạo loại phòng.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {categories.map((cat) => {
            const catImg = resolveMediaUrl(cat.coverImageUrl);
            return (
              <div
                key={cat.id}
                className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden flex flex-col justify-between hover:shadow-md transition-shadow"
              >
                <div>
                  {catImg && (
                    <div className="h-32 w-full bg-slate-100 overflow-hidden">
                      <img src={catImg} alt={cat.name} className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className="p-5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-lg bg-slate-900 text-amber-300 font-mono font-bold text-xs">
                        {cat.code}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${
                            cat.active
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-slate-100 text-slate-500 border-slate-200'
                          }`}
                        >
                          {cat.active ? 'Đang mở bán' : 'Tạm ngừng'}
                        </span>
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                          Bậc {cat.tierLevel}
                        </span>
                      </div>
                    </div>

                    <h3 className="font-black text-slate-900 text-base">{cat.name}</h3>
                    <p className="text-xs text-slate-500 line-clamp-2">
                      {cat.description || 'Chưa có mô tả cho hạng phòng này.'}
                    </p>

                    <div className="pt-2 border-t border-slate-100 text-xs text-slate-600 flex items-center justify-between">
                      <span>Loại phòng trực thuộc:</span>
                      <strong className="text-slate-900">{cat.roomTypeCount ?? 0} loại</strong>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-slate-100">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setSelected(cat);
                      setCoverImageUrl(cat.coverImageUrl || '');
                      setFormError('');
                      setModalMode('edit');
                    }}
                    className="font-bold text-xs"
                  >
                    Chỉnh sửa
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => {
                      setSelected(cat);
                      setFormError('');
                      setModalMode('delete');
                    }}
                    className="font-bold text-xs px-2.5"
                    title="Xóa hạng phòng"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={modalMode !== null}
        onClose={() => {
          if (!isSubmitting && !isUploading) setModalMode(null);
        }}
        title={
          modalMode === 'create'
            ? 'Thêm Hạng Phòng Mới'
            : modalMode === 'edit'
            ? `Chỉnh Sửa Hạng Phòng: ${selected?.name}`
            : 'Xác Nhận Xóa Hạng Phòng'
        }
        maxWidth="md"
      >
        {modalMode && (
          <form onSubmit={handleSubmit} className="space-y-4">
            {modalMode !== 'delete' ? (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    name="code"
                    label="Mã hạng phòng"
                    placeholder="VD: STD, SUP, DLX, SUT"
                    defaultValue={selected?.code || ''}
                    disabled={modalMode === 'edit'}
                    required
                  />
                  <Input
                    name="tierLevel"
                    type="number"
                    label="Cấp bậc hiển thị"
                    defaultValue={selected?.tierLevel ?? 1}
                    min={1}
                    max={100}
                    required
                  />
                </div>
                <Input
                  name="name"
                  label="Tên hạng phòng"
                  placeholder="VD: Deluxe, Executive Suite..."
                  defaultValue={selected?.name || ''}
                  required
                />
                <RoomImageManager
                  coverLabel="Ảnh đại diện Hạng phòng (Tùy chọn)"
                  coverImageUrl={coverImageUrl}
                  onCoverChange={setCoverImageUrl}
                  onUploadingChange={setIsUploading}
                  showGallery={false}
                  disabled={isSubmitting}
                />
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Mô tả hạng phòng</label>
                  <textarea
                    name="description"
                    rows={3}
                    defaultValue={selected?.description || ''}
                    placeholder="Mô tả tiêu chuẩn tiện ích của hạng phòng..."
                    className="w-full p-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <label className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    name="active"
                    defaultChecked={modalMode === 'create' ? true : Boolean(selected?.active)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-xs leading-relaxed">
                    <strong className="block text-slate-800">Đang mở bán công khai</strong>
                    <span className="text-slate-500">
                      Nếu bỏ chọn, hạng phòng này và toàn bộ loại phòng trực thuộc sẽ tự động ẩn khỏi website và không cho đặt mới.
                    </span>
                  </span>
                </label>
              </>
            ) : (
              <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-900 space-y-2">
                <p className="font-bold">Bạn có chắc chắn muốn xóa hạng phòng này?</p>
                <p>
                  Hạng phòng <strong>{selected?.name} ({selected?.code})</strong> chỉ có thể xóa khi không còn Loại phòng nào trực thuộc.
                </p>
              </div>
            )}

            {formError && (
              <p className="text-xs font-bold text-rose-700 bg-rose-50 p-3 rounded-xl">{formError}</p>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
              <Button
                type="button"
                variant="secondary"
                disabled={isSubmitting || isUploading}
                onClick={() => setModalMode(null)}
              >
                Hủy bỏ
              </Button>
              <Button
                type="submit"
                variant={modalMode === 'delete' ? 'danger' : 'primary'}
                isLoading={isSubmitting}
                disabled={isUploading}
              >
                {modalMode === 'create'
                  ? 'Thêm Hạng Phòng'
                  : modalMode === 'edit'
                  ? 'Lưu Thay Đổi'
                  : 'Xóa Hạng Phòng'}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
