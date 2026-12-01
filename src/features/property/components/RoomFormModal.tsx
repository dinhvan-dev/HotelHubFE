import React, { useState } from 'react';
import { Modal } from '../../../components/ui/Modal';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { Button } from '../../../components/ui/Button';
import { RoomImageManager } from './RoomImageManager';
import { getErrorMessage } from '../../../utils/errorHandler';
import {
  ROOM_VIEW_OPTIONS,
  formatRoomViewLabel,
  type RoomViewType,
} from '../../../constants/roomView';
import type { RoomTypeResponse, CreateRoomRequest, RoomResponse } from '../types/room.types';
import { Hash, Layers, FileText, AlertCircle } from 'lucide-react';

interface RoomFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  roomTypes: RoomTypeResponse[];
  initialData?: RoomResponse | null;
  onSubmit: (data: CreateRoomRequest, id?: string) => Promise<void>;
}

export const RoomFormModal: React.FC<RoomFormModalProps> = ({
  isOpen,
  onClose,
  roomTypes,
  initialData,
  onSubmit,
}) => {
  const defaultRoomTypeId = initialData?.roomTypeId || roomTypes[0]?.id || roomTypes[0]?.roomTypeId || '';
  const syncKey = `${isOpen}-${initialData?.id ?? 'new'}-${defaultRoomTypeId}`;
  const [prevSyncKey, setPrevSyncKey] = useState(syncKey);

  const [roomNumber, setRoomNumber] = useState(initialData?.roomNumber || '');
  const [floor, setFloor] = useState<number>(initialData?.floor ?? 1);
  const [roomTypeId, setRoomTypeId] = useState(defaultRoomTypeId);
  const [viewType, setViewType] = useState<RoomViewType | ''>(initialData?.viewType || '');
  const [notes, setNotes] = useState(initialData?.note || '');
  const [coverImageUrl, setCoverImageUrl] = useState(initialData?.coverImageUrl || '');
  const [galleryImages, setGalleryImages] = useState<string[]>(initialData?.galleryImages || []);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');

  const isEditMode = Boolean(initialData);
  const isOccupied = initialData?.status === 'OCCUPIED';

  if (prevSyncKey !== syncKey) {
    setPrevSyncKey(syncKey);
    setRoomNumber(initialData?.roomNumber || '');
    setFloor(initialData?.floor ?? 1);
    setRoomTypeId(defaultRoomTypeId);
    setViewType(initialData?.viewType || '');
    setNotes(initialData?.note || '');
    setCoverImageUrl(initialData?.coverImageUrl || '');
    setGalleryImages(initialData?.galleryImages ? [...initialData.galleryImages] : []);
    setError('');
  }

  const selectedRoomType = roomTypes.find(
    (rt) => (rt.id || rt.roomTypeId) === roomTypeId
  );
  const inheritedCoverUrl =
    selectedRoomType?.coverImageUrl ||
    initialData?.roomTypeCoverImageUrl ||
    undefined;
  const inheritedViewLabel = formatRoomViewLabel(
    selectedRoomType?.viewType || initialData?.roomTypeViewType
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading || isUploading) return;
    setIsLoading(true);
    setError('');
    try {
      await onSubmit(
        {
          roomNumber: roomNumber.trim(),
          floor: Number(floor),
          roomTypeId,
          viewType: viewType || undefined,
          note: notes.trim() || undefined,
          coverImageUrl: coverImageUrl.trim(),
          galleryImages,
        },
        initialData?.id
      );
      onClose();
    } catch (failure) {
      setError(getErrorMessage(failure, 'Không thể lưu phòng.'));
    } finally {
      setIsLoading(false);
    }
  };

  const roomTypeOptions = roomTypes.map((rt) => ({
    value: rt.id || rt.roomTypeId || '',
    label: `${rt.name} (${rt.code}) - Tối đa ${rt.maxOccupancy} người`,
  }));

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        if (!isLoading && !isUploading) onClose();
      }}
      title={isEditMode ? `Chỉnh Sửa Phòng ${initialData?.roomNumber}` : 'Thêm Phòng Vật Lý Mới'}
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <p role="alert" className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-bold text-rose-700">
            {error}
          </p>
        )}
        {isOccupied && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              Phòng này đang có khách lưu trú (<strong>OCCUPIED</strong>). Số phòng và loại phòng tạm khóa để bảo toàn hóa đơn; bạn vẫn có thể cập nhật ghi chú và hình ảnh phòng.
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Số phòng vật lý"
            leftIcon={<Hash className="w-4 h-4" />}
            value={roomNumber}
            onChange={(e) => setRoomNumber(e.target.value)}
            placeholder="Ví dụ: 101, 202, 505"
            disabled={isOccupied}
            required
          />

          <Input
            label="Tầng"
            type="number"
            min={-5}
            max={150}
            leftIcon={<Layers className="w-4 h-4" />}
            value={floor}
            onChange={(e) => setFloor(Number(e.target.value))}
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Select
            label="Loại phòng"
            options={roomTypeOptions}
            value={roomTypeId}
            onChange={(e) => setRoomTypeId(e.target.value)}
            disabled={isOccupied}
            required
          />

          <Select
            label="Hướng nhìn riêng (View)"
            value={viewType}
            onChange={(e) => setViewType(e.target.value as RoomViewType | '')}
            options={[
              {
                value: '',
                label: inheritedViewLabel
                  ? `Theo Loại phòng (${inheritedViewLabel})`
                  : 'Theo Loại phòng / Chưa chỉ định',
              },
              ...ROOM_VIEW_OPTIONS,
            ]}
          />
        </div>

        <Input
          label="Ghi chú tiện ích hoặc hướng phòng (Tùy chọn)"
          leftIcon={<FileText className="w-4 h-4" />}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Ví dụ: View biển, ban công góc, gần thang máy..."
        />

        <RoomImageManager
          coverLabel="Ảnh đại diện riêng của phòng (Tùy chọn)"
          coverImageUrl={coverImageUrl}
          onCoverChange={setCoverImageUrl}
          galleryImages={galleryImages}
          onGalleryChange={setGalleryImages}
          onUploadingChange={setIsUploading}
          fallbackCoverUrl={inheritedCoverUrl}
          fallbackLabel={
            selectedRoomType
              ? `Đang dùng ảnh của loại phòng ${selectedRoomType.name}`
              : 'Đang dùng ảnh của Loại phòng cha'
          }
          disabled={isLoading}
        />

        <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
          <Button type="button" variant="outline" onClick={onClose} disabled={isLoading || isUploading}>
            Hủy bỏ
          </Button>
          <Button type="submit" variant="primary" isLoading={isLoading} disabled={isUploading}>
            {isEditMode ? 'Lưu thay đổi' : 'Tạo phòng mới'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
