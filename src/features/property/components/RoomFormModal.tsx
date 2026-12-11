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
import { useResortZones } from '../useResortZones';
import { isWholeUnit, lodgingKindLabel } from '../constants/lodging';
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
  const [floor, setFloor] = useState(initialData ? String(initialData.floor ?? '') : '1');
  const [zoneId, setZoneId] = useState(initialData?.zoneId ?? '');
  const [roomTypeId, setRoomTypeId] = useState(defaultRoomTypeId);
  const [viewType, setViewType] = useState<RoomViewType | ''>(initialData?.viewType || '');
  const [notes, setNotes] = useState(initialData?.note || '');
  const [coverImageUrl, setCoverImageUrl] = useState(initialData?.coverImageUrl || '');
  const [galleryImages, setGalleryImages] = useState<string[]>(initialData?.galleryImages || []);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');
  const zones = useResortZones();

  const isEditMode = Boolean(initialData);
  const isOccupied = initialData?.status === 'OCCUPIED';

  if (prevSyncKey !== syncKey) {
    setPrevSyncKey(syncKey);
    setRoomNumber(initialData?.roomNumber || '');
    setFloor(initialData ? String(initialData.floor ?? '') : '1');
    setZoneId(initialData?.zoneId ?? '');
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
  const selectedZone = zones.data?.find((zone) => zoneId ? zone.id === zoneId : zone.defaultZone);
  const floorRequired = selectedZone?.kind === 'BUILDING';
  const inheritedCoverUrl =
    selectedRoomType?.coverImageUrl ||
    initialData?.roomTypeCoverImageUrl ||
    undefined;
  const inheritedViewLabel = formatRoomViewLabel(
    selectedRoomType?.viewType || initialData?.roomTypeViewType
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading || isUploading || !selectedZone) return;
    setIsLoading(true);
    setError('');
    try {
      await onSubmit(
        {
          roomNumber: roomNumber.trim(),
          floor: floor === '' ? null : Number(floor),
          zoneId: selectedZone.id,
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
    label: `${lodgingKindLabel(rt.lodgingKind)} · ${rt.name} (${rt.code})`,
  }));

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        if (!isLoading && !isUploading) onClose();
      }}
      title={isEditMode ? `Chỉnh sửa ${initialData?.roomNumber}` : 'Thêm phòng hoặc căn'}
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
            label="Mã phòng/căn"
            leftIcon={<Hash className="w-4 h-4" />}
            value={roomNumber}
            onChange={(e) => setRoomNumber(e.target.value)}
            placeholder="Ví dụ 101 hoặc V-01"
            disabled={isOccupied}
            required
          />

          <Select
            label="Phân khu lưu trú"
            value={selectedZone?.id ?? ''}
            options={(zones.data ?? []).map((zone) => ({ value: zone.id, label: zone.name }))}
            onChange={(event) => {
              const nextZone = zones.data?.find((zone) => zone.id === event.target.value);
              if (nextZone?.kind === 'STANDALONE' && floorRequired) setFloor('');
              setZoneId(event.target.value);
            }}
            error={zones.isError ? 'Không tải được phân khu.' : undefined}
            disabled={zones.isPending}
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Tầng"
            type="number"
            min={-5}
            max={150}
            leftIcon={<Layers className="w-4 h-4" />}
            value={floor}
            onChange={(e) => setFloor(e.target.value)}
            required={floorRequired}
            helperText={!floorRequired && selectedZone ? 'Có thể để trống nếu căn độc lập.' : undefined}
          />
          <Select
            label="Loại chỗ ở"
            options={roomTypeOptions}
            value={roomTypeId}
            onChange={(e) => setRoomTypeId(e.target.value)}
            disabled={isOccupied}
            helperText={isWholeUnit(selectedRoomType?.lodgingKind)
              ? `Một căn đặt nguyên căn · ${selectedRoomType?.bedroomCount ?? 1} phòng ngủ`
              : undefined}
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
          <Input
            label="Ghi chú"
            leftIcon={<FileText className="w-4 h-4" />}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Ví dụ gần biển hoặc gần hồ bơi"
          />
        </div>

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
          <Button type="submit" variant="primary" isLoading={isLoading} disabled={isUploading || !selectedZone}>
            {isEditMode ? 'Lưu thay đổi' : 'Tạo phòng/căn'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
