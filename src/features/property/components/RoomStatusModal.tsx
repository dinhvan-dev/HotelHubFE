import React, { useState } from 'react';
import { Modal } from '../../../components/ui/Modal';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { RoomGalleryViewer } from './RoomGalleryViewer';
import { collectUniqueImages } from '../../../utils/mediaUrl';
import { formatRoomViewLabel } from '../../../constants/roomView';
import type { RoomResponse } from '../types/room.types';
import type { RoomStatusType } from '../../../constants/roomStatus';
import { AlertTriangle, Sparkles, CheckCircle2, Wrench, ShieldAlert } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface RoomStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
  room: RoomResponse | null;
  onUpdateStatus: (roomId: string, status: RoomStatusType, note?: string) => Promise<void>;
}

export const RoomStatusModal: React.FC<RoomStatusModalProps> = ({
  isOpen,
  onClose,
  room,
  onUpdateStatus,
}) => {
  const [selectedStatus, setSelectedStatus] = useState<RoomStatusType | null>(null);
  const [note, setNote] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  if (!room) return null;

  const isOccupied = room.status === 'OCCUPIED';
  const roomImages =
    room.effectiveGalleryImages && room.effectiveGalleryImages.length > 0
      ? room.effectiveGalleryImages
      : collectUniqueImages(
          room.effectiveCoverImageUrl || room.coverImageUrl,
          room.galleryImages,
          room.roomTypeCoverImageUrl
        );
  const hasOwnImages = Boolean(room.coverImageUrl) || (room.galleryImages?.length ?? 0) > 0;

  // Định nghĩa các trạng thái chuyển đổi hợp lệ theo Finite State Machine (FSM)
  const getAvailableTransitions = (): Array<{
    status: RoomStatusType;
    label: string;
    description: string;
    icon: React.ReactNode;
    colorClass: string;
  }> => {
    switch (room.status) {
      case 'VACANT_DIRTY':
        return [
          {
            status: 'VACANT_CLEAN',
            label: 'Đã dọn dẹp sạch (Clean)',
            description: 'Phòng đã được dọn sạch sẽ, bổ sung đồ dùng và sẵn sàng đón khách.',
            icon: <Sparkles className="w-5 h-5 text-emerald-600" />,
            colorClass: 'border-emerald-300 hover:bg-emerald-50/50',
          },
          {
            status: 'MAINTENANCE',
            label: 'Đưa vào bảo trì (Maintenance)',
            description: 'Phát hiện thiết bị hỏng hóc, cần kỹ thuật viên sửa chữa.',
            icon: <Wrench className="w-5 h-5 text-slate-600" />,
            colorClass: 'border-slate-300 hover:bg-slate-50',
          },
        ];

      case 'VACANT_CLEAN':
        return [
          {
            status: 'VACANT_DIRTY',
            label: 'Đánh dấu cần dọn (Dirty)',
            description: 'Phòng có bụi bẩn hoặc cần vệ sinh lại trước giờ đón khách.',
            icon: <AlertTriangle className="w-5 h-5 text-amber-600" />,
            colorClass: 'border-amber-300 hover:bg-amber-50/50',
          },
          {
            status: 'MAINTENANCE',
            label: 'Đưa vào bảo trì (Maintenance)',
            description: 'Phát hiện lỗi kỹ thuật đột xuất, tạm ngưng cho thuê.',
            icon: <Wrench className="w-5 h-5 text-slate-600" />,
            colorClass: 'border-slate-300 hover:bg-slate-50',
          },
        ];

      case 'CLEANING':
        return [{
          status: 'MAINTENANCE',
          label: 'Đưa vào bảo trì',
          description: 'Công việc buồng phòng sẽ tiếp tục sau khi xử lý sự cố.',
          icon: <Wrench className="w-5 h-5 text-slate-600" />,
          colorClass: 'border-slate-300 hover:bg-slate-50',
        }];

      case 'MAINTENANCE':
      case 'OUT_OF_SERVICE':
        return [
          {
            status: 'VACANT_DIRTY',
            label: 'Hoàn tất sửa chữa - Chờ dọn vệ sinh',
            description: 'Thiết bị đã sửa xong, cần nhân viên buồng phòng dọn dẹp.',
            icon: <Sparkles className="w-5 h-5 text-amber-600" />,
            colorClass: 'border-amber-300 hover:bg-amber-50/50',
          },
          {
            status: 'VACANT_CLEAN',
            label: 'Hoàn tất sửa chữa & Đã sạch sẽ',
            description: 'Phòng đã sẵn sàng đón khách lưu trú ngay lập tức.',
            icon: <CheckCircle2 className="w-5 h-5 text-emerald-600" />,
            colorClass: 'border-emerald-300 hover:bg-emerald-50/50',
          },
        ];

      default:
        return [];
    }
  };

  const transitions = getAvailableTransitions();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStatus) return;

    setIsLoading(true);
    try {
      await onUpdateStatus(room.id, selectedStatus, note.trim() || undefined);
      onClose();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex flex-wrap items-center gap-2">
          <span>Phòng {room.roomNumber}</span>
          <StatusBadge domain="room" status={room.status} />
          {(() => {
            const viewLabel = formatRoomViewLabel(
              room.effectiveViewType || room.viewType || room.roomTypeViewType
            );
            if (!viewLabel) return null;
            return (
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200">
                {viewLabel}
              </span>
            );
          })()}
        </div>
      }
      maxWidth="md"
    >
      {roomImages.length > 0 && (
        <div className="mb-4">
          <RoomGalleryViewer
            images={roomImages}
            alt={`Phòng ${room.roomNumber}`}
            heightClass="h-44"
            badgeText={
              hasOwnImages
                ? `Ảnh riêng phòng ${room.roomNumber}`
                : `Ảnh loại phòng ${room.roomTypeName}`
            }
          />
        </div>
      )}
      {isOccupied ? (
        // Cảnh báo nghiêm ngặt: Phòng đang có khách ở không được tự ý đổi trạng thái buồng phòng
        <div className="space-y-4 py-2">
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start gap-3">
            <ShieldAlert className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-rose-900 mb-1">Quy tắc an toàn khách sạn:</h4>
              <p className="leading-relaxed">
                Phòng này hiện đang có khách lưu trú (**OCCUPIED**). Bạn không thể chuyển phòng này thành trống sạch một cách tùy tiện vì sẽ gây mất dữ liệu hóa đơn và nguy cơ Overbooking.
              </p>
              <p className="mt-2 text-xs text-rose-700">
                Chỉ khi khách hoàn tất thủ tục **Trả phòng (Check-out)** tại quầy Lễ tân, phòng mới được tự động chuyển sang trạng thái chờ dọn dẹp.
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <Button variant="outline" onClick={onClose}>
              Đóng lại
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                onClose();
                navigate('/dashboard/frontoffice');
              }}
            >
              Xem tại Sơ đồ phòng
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-2">
              Chọn trạng thái cập nhật tiếp theo:
            </label>

            <div className="space-y-2.5">
              {transitions.map((item) => {
                const isSelected = selectedStatus === item.status;
                return (
                  <div
                    key={item.status}
                    onClick={() => setSelectedStatus(item.status)}
                    className={`p-3.5 rounded-xl border-2 cursor-pointer transition-all flex items-start gap-3 select-none ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/50 shadow-xs'
                        : `${item.colorClass} bg-white`
                    }`}
                  >
                    <div className="mt-0.5 shrink-0">{item.icon}</div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm text-slate-800">{item.label}</div>
                      <div className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                        {item.description}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <Input
            label="Ghi chú buồng phòng / bảo trì (Tùy chọn)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Ví dụ: Đã thay ga trải giường, điều hòa hoạt động tốt..."
          />

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
              Hủy
            </Button>
            <Button
              type="submit"
              variant="primary"
              isLoading={isLoading}
              disabled={!selectedStatus}
            >
              Cập nhật trạng thái
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
};
