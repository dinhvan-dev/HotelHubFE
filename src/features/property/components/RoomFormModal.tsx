import React, { useState } from 'react';
import { Modal } from '../../../components/ui/Modal';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { Button } from '../../../components/ui/Button';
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
  const defaultRoomTypeId = initialData?.roomTypeId || roomTypes[0]?.id || '';
  const syncKey = `${isOpen}-${initialData?.id ?? 'new'}-${defaultRoomTypeId}`;
  const [prevSyncKey, setPrevSyncKey] = useState(syncKey);

  const [roomNumber, setRoomNumber] = useState(initialData?.roomNumber || '');
  const [floor, setFloor] = useState<number>(initialData?.floor ?? 1);
  const [roomTypeId, setRoomTypeId] = useState(defaultRoomTypeId);
  const [notes, setNotes] = useState(initialData?.note || '');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const isEditMode = Boolean(initialData);
  const isOccupied = initialData?.status === 'OCCUPIED';

  if (prevSyncKey !== syncKey) {
    setPrevSyncKey(syncKey);
    setRoomNumber(initialData?.roomNumber || '');
    setFloor(initialData?.floor ?? 1);
    setRoomTypeId(defaultRoomTypeId);
    setNotes(initialData?.note || '');
    setError('');
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      await onSubmit(
        {
          roomNumber: roomNumber.trim(),
          floor: Number(floor),
          roomTypeId,
          note: notes.trim() || undefined,
        },
        initialData?.id
      );
      onClose();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Không thể lưu phòng.');
    } finally {
      setIsLoading(false);
    }
  };

  const roomTypeOptions = roomTypes.map((rt) => ({
    value: rt.id,
    label: `${rt.name} (${rt.code}) - Tối đa ${rt.maxOccupancy} người`,
  }));

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditMode ? `Chỉnh Sửa Phòng ${initialData?.roomNumber}` : 'Thêm Phòng Vật Lý Mới'}
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-rose-700">{error}</p>}
        {isOccupied && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              Phòng này đang có khách lưu trú (**OCCUPIED**). Để bảo toàn dữ liệu hóa đơn, số phòng và hạng phòng đã được khóa.
            </span>
          </div>
        )}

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
          min={1}
          max={99}
          leftIcon={<Layers className="w-4 h-4" />}
          value={floor}
          onChange={(e) => setFloor(Number(e.target.value))}
          required
        />

        <Select
          label="Hạng phòng"
          options={roomTypeOptions}
          value={roomTypeId}
          onChange={(e) => setRoomTypeId(e.target.value)}
          disabled={isOccupied}
          required
        />

        <Input
          label="Ghi chú tiện ích hoặc hướng phòng (Tùy chọn)"
          leftIcon={<FileText className="w-4 h-4" />}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Ví dụ: View biển, gần thang máy, phòng không hút thuốc..."
        />

        <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
          <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
            Hủy bỏ
          </Button>
          <Button type="submit" variant="primary" isLoading={isLoading}>
            {isEditMode ? 'Lưu thay đổi' : 'Tạo phòng mới'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
