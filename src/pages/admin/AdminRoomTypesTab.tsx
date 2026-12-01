import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, RefreshCw, Trash2 } from 'lucide-react';
import { http } from '../../services';
import { propertyApi } from '../../features/property/services/propertyApi';
import type {
  RoomTypeResponse,
  RoomTypeCreateRequest,
} from '../../features/property/types/room.types';
import type { PageResponse } from '../../types/api.types';
import { DEFAULT_ROOM_IMAGES } from '../../constants/roomMasterData';
import { formatCurrency } from '../../utils/formatCurrency';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';

interface AdminRoomTypesTabProps {
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
}

export const AdminRoomTypesTab: React.FC<AdminRoomTypesTabProps> = ({ onNotice, onError }) => {
  const client = useQueryClient();

  const [roomTypeModal, setRoomTypeModal] = useState<'create' | 'edit' | 'delete' | null>(null);
  const [selectedRoomType, setSelectedRoomType] = useState<RoomTypeResponse | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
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
  const categoriesList = categoriesRes?.data || [];

  const roomTypesList = roomTypesRes?.data || [];

  const handleRoomTypeSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    setFormError('');

    try {
      const form = new FormData(e.currentTarget);
      const roomCategoryId = String(form.get('roomCategoryId') || '').trim();
      if (roomTypeModal !== 'delete' && !roomCategoryId) {
        throw new Error('Vui lòng chọn Hạng phòng trước khi lưu Loại phòng.');
      }

      const payload: RoomTypeCreateRequest = {
        code: String(form.get('code') || '').trim().toUpperCase(),
        name: String(form.get('name') || '').trim(),
        roomCategoryId,
        basePrice: Number(form.get('basePrice')) || 0,
        maxOccupancy: Number(form.get('maxOccupancy')) || 2,
        extraAdultsAllowed: Number(form.get('extraAdultsAllowed')) || 0,
        extraChildrenAllowed: Number(form.get('extraChildrenAllowed')) || 0,
        sizeM2: Number(form.get('sizeM2')) || 30,
        bedConfiguration: String(form.get('bedConfiguration') || '').trim(),
        description: String(form.get('description') || '').trim(),
      };

      if (roomTypeModal === 'create') {
        const res = await propertyApi.createRoomType(payload);
        if (!res.success) throw new Error(res.message || 'Không thể tạo loại phòng mới.');
        onNotice(`Đã thêm loại phòng "${payload.name}" thành công!`);
      } else if (roomTypeModal === 'edit' && selectedRoomType) {
        const targetId = selectedRoomType.id || selectedRoomType.roomTypeId || '';
        const res = await propertyApi.updateRoomType(targetId, {
          ...payload,
          active: selectedRoomType.active,
          amenities: selectedRoomType.amenities,
          coverImageUrl: selectedRoomType.coverImageUrl,
          galleryImages: selectedRoomType.galleryImages,
        });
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
      await client.invalidateQueries({ queryKey: ['adminRoomTypes'] });
      await client.invalidateQueries({ queryKey: ['roomTypes'] });
      await client.invalidateQueries({ queryKey: ['roomCategories'] });
      await client.invalidateQueries({ queryKey: ['adminRoomCategories'] });
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : 'Thao tác với loại phòng thất bại.';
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
            Quản lý từng loại phòng theo Hạng phòng, cấu hình giường, giá niêm yết mỗi đêm và sức chứa
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="primary"
            onClick={() => {
              setSelectedRoomType(null);
              setFormError('');
              setRoomTypeModal('create');
            }}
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
            title="Làm mới hạng phòng"
          >
            <RefreshCw className={`w-4 h-4 ${roomTypesRefetching ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      {/* Grid thẻ hạng phòng */}
      {roomTypesLoading ? (
        <div className="p-12 text-center text-slate-400 text-sm">
          Đang tải danh mục hạng phòng...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {roomTypesList.map((rt) => {
            const fallbackImg =
              DEFAULT_ROOM_IMAGES?.[rt.code] ||
              DEFAULT_ROOM_IMAGES?.['STD'] ||
              'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800&q=80';

            return (
              <div
                key={rt.code}
                className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden flex flex-col group hover:shadow-md transition-shadow"
              >
                <div className="h-44 relative overflow-hidden bg-slate-900">
                  <img
                    src={rt.coverImageUrl || fallbackImg}
                    alt={rt.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span className="px-3 py-1 rounded-full bg-slate-950/80 backdrop-blur-xs text-amber-300 font-mono font-black text-xs border border-white/20">
                      {rt.code}
                    </span>
                    {rt.roomCategoryName && (
                      <span className="px-2.5 py-1 rounded-full bg-blue-600/90 backdrop-blur-xs text-white font-bold text-[11px]">
                        {rt.roomCategoryName}
                      </span>
                    )}
                  </div>

                  <div className="absolute bottom-3 right-3">
                    <span className="px-3 py-1 rounded-xl bg-blue-600/90 backdrop-blur-xs text-white font-black text-xs shadow-sm">
                      {formatCurrency(rt.basePrice)} / đêm
                    </span>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-1.5">
                    <h3 className="font-black text-slate-900 text-base leading-snug">
                      {rt.name}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      {rt.description || 'Hạng phòng nghỉ dưỡng cao cấp với đầy đủ tiện nghi tiêu chuẩn 5 sao.'}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 font-medium">
                    <span>Sức chứa: <strong>{rt.maxOccupancy} người lớn</strong></span>
                    <span>Giường: <strong>{rt.bedConfiguration || 'Tiêu chuẩn'}</strong></span>
                    <span>Diện tích: <strong>{rt.sizeM2 || 35} m²</strong></span>
                  </div>

                  <div className="pt-2 flex items-center justify-end gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setSelectedRoomType(rt);
                        setFormError('');
                        setRoomTypeModal('edit');
                      }}
                      className="font-bold text-xs"
                    >
                      Chỉnh sửa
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
                      title="Xóa hạng phòng"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL QUẢN LÝ HẠNG PHÒNG */}
      <Modal
        isOpen={roomTypeModal !== null}
        onClose={() => {
          if (!isSubmitting) setRoomTypeModal(null);
        }}
        title={
          roomTypeModal === 'create'
            ? 'Thêm Loại Phòng Mới'
            : roomTypeModal === 'edit'
            ? `Chỉnh Sửa Loại Phòng: ${selectedRoomType?.name}`
            : 'Xác Nhận Xóa Loại Phòng'
        }
        maxWidth="md"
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
                    defaultValue={selectedRoomType?.roomCategoryId || ''}
                    required
                    className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-semibold"
                  >
                    <option value="">-- Chọn hạng phòng --</option>
                    {categoriesList.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name} ({cat.code}) — Bậc {cat.tierLevel}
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
                    disabled={roomTypeModal === 'edit'}
                    required
                  />
                  <Input
                    name="name"
                    label="Tên loại phòng"
                    placeholder="VD: Deluxe King"
                    defaultValue={selectedRoomType?.name || ''}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Input
                    name="basePrice"
                    type="number"
                    label="Giá niêm yết (VNĐ/đêm)"
                    placeholder="VD: 1800000"
                    defaultValue={selectedRoomType?.basePrice || 1500000}
                    required
                  />
                  <Input
                    name="maxOccupancy"
                    type="number"
                    label="Sức chứa người lớn"
                    defaultValue={selectedRoomType?.maxOccupancy || 2}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Input
                    name="sizeM2"
                    type="number"
                    label="Diện tích (m²)"
                    defaultValue={selectedRoomType?.sizeM2 || 35}
                  />
                  <Input
                    name="bedConfiguration"
                    label="Cấu hình giường"
                    placeholder="VD: 1 Giường King hoặc 2 Giường đơn"
                    defaultValue={selectedRoomType?.bedConfiguration || '1 Giường đôi King'}
                  />
                </div>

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
              </>
            ) : (
              <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-900 space-y-2">
                <p className="font-bold">Bạn có chắc chắn muốn xóa hạng phòng này?</p>
                <p>
                  Hạng phòng <strong>{selectedRoomType?.name} ({selectedRoomType?.code})</strong> sẽ được loại khỏi danh mục theo quy tắc của hệ thống.
                </p>
              </div>
            )}

            {formError && <p className="text-xs font-bold text-rose-700 bg-rose-50 p-3 rounded-xl">{formError}</p>}

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
              <Button
                type="button"
                variant="secondary"
                disabled={isSubmitting}
                onClick={() => setRoomTypeModal(null)}
              >
                Hủy bỏ
              </Button>
              <Button
                type="submit"
                variant={roomTypeModal === 'delete' ? 'danger' : 'primary'}
                isLoading={isSubmitting}
              >
                {roomTypeModal === 'create'
                  ? 'Thêm Hạng Phòng'
                  : roomTypeModal === 'edit'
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
