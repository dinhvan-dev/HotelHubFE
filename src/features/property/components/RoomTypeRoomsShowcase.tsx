import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BedDouble, Check, Eye, Images, Layers, Sparkles } from 'lucide-react';
import { propertyApi } from '../services/propertyApi';
import type { PublicRoomShowcaseResponse } from '../types/room.types';
import type { FloorPreference } from '../../booking/types/booking.types';
import { RoomGalleryViewer } from './RoomGalleryViewer';
import { Button } from '../../../components/ui/Button';
import {
  ROOM_VIEW_BADGE_STYLES,
  ROOM_VIEW_LABELS,
  compareRoomNumbersNatural,
  formatRoomViewLabel,
  inferFloorPreference,
  type RoomViewType,
} from '../../../constants/roomView';
import { collectUniqueImages, resolveMediaUrl } from '../../../utils/mediaUrl';

interface RoomTypeRoomsShowcaseProps {
  roomTypeId?: string;
  roomTypeName: string;
  fallbackCoverImage?: string;
  fallbackGalleryImages?: string[];
  enabled: boolean;
  canSelectForBooking?: boolean;
  actionLabelPrefix?: string;
  onSelectRoomPreference?: (
    room: PublicRoomShowcaseResponse,
    inferredFloorPref: FloorPreference
  ) => void;
}

export const RoomTypeRoomsShowcase: React.FC<RoomTypeRoomsShowcaseProps> = ({
  roomTypeId,
  roomTypeName,
  fallbackCoverImage,
  fallbackGalleryImages,
  enabled,
  canSelectForBooking = true,
  actionLabelPrefix = 'Đặt theo tầng & view phòng',
  onSelectRoomPreference,
}) => {
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [activeViewFilter, setActiveViewFilter] = useState<RoomViewType | 'ALL'>('ALL');

  const roomsQuery = useQuery({
    queryKey: ['publicRoomTypeRooms', roomTypeId],
    enabled: Boolean(enabled && roomTypeId),
    staleTime: 60_000,
    queryFn: async ({ signal }) => {
      const res = await propertyApi.getPublicRoomsByRoomType(roomTypeId!, undefined, { signal });
      if (!res.success) throw new Error(res.message);
      return res.data ?? [];
    },
  });

  const allRooms = useMemo(
    () =>
      [...(roomsQuery.data ?? [])].sort((a, b) =>
        a.floor !== b.floor ? a.floor - b.floor : compareRoomNumbersNatural(a.roomNumber, b.roomNumber)
      ),
    [roomsQuery.data]
  );

  const availableViews = useMemo(() => {
    const counts = new Map<RoomViewType, number>();
    for (const r of allRooms) {
      if (r.viewType) {
        counts.set(r.viewType, (counts.get(r.viewType) || 0) + 1);
      }
    }
    return Array.from(counts.entries());
  }, [allRooms]);

  const filteredRooms = useMemo(
    () =>
      activeViewFilter === 'ALL'
        ? allRooms
        : allRooms.filter((r) => r.viewType === activeViewFilter),
    [allRooms, activeViewFilter]
  );

  const groupedByFloor = useMemo(() => {
    const map = new Map<number, PublicRoomShowcaseResponse[]>();
    for (const r of filteredRooms) {
      const list = map.get(r.floor);
      if (list) list.push(r);
      else map.set(r.floor, [r]);
    }
    return Array.from(map.entries()).sort(([a], [b]) => a - b);
  }, [filteredRooms]);

  const selectedRoom = allRooms.find((r) => (r.id || r.roomId) === selectedRoomId) || null;

  const overviewImages = collectUniqueImages(fallbackCoverImage, fallbackGalleryImages);
  const activeImages = selectedRoom
    ? selectedRoom.galleryImages && selectedRoom.galleryImages.length > 0
      ? selectedRoom.galleryImages
      : collectUniqueImages(selectedRoom.coverImageUrl, null, fallbackCoverImage)
    : overviewImages;

  const selectedViewLabel = selectedRoom ? formatRoomViewLabel(selectedRoom.viewType) : undefined;
  const activeBadgeText = selectedRoom
    ? `Phòng ${selectedRoom.roomNumber} · Tầng ${selectedRoom.floor}${
        selectedViewLabel ? ` · ${selectedViewLabel}` : ''
      }${selectedRoom.hasCustomImages ? ' · Ảnh thực tế' : ''}`
    : `Ảnh đại diện ${roomTypeName}`;

  return (
    <div className="space-y-4">
      {/* 1. Khung xem ảnh chính (chuyển mượt giữa ảnh đại diện Loại phòng & ảnh riêng từng số phòng) */}
      <RoomGalleryViewer
        key={selectedRoom ? selectedRoom.id : 'overview'}
        images={activeImages}
        alt={selectedRoom ? `Phòng ${selectedRoom.roomNumber}` : roomTypeName}
        badgeText={activeBadgeText}
        heightClass="h-60 sm:h-72"
      />

      {/* Thanh thông tin + nút chọn ưu tiên khi đang xem 1 phòng cụ thể */}
      {selectedRoom && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-xs">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="px-2 py-0.5 rounded-md bg-slate-900 text-white font-mono font-bold">
                Phòng {selectedRoom.roomNumber}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 font-semibold text-slate-700">
                Tầng {selectedRoom.floor}
              </span>
              {selectedRoom.viewType && (
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border font-bold ${
                    ROOM_VIEW_BADGE_STYLES[selectedRoom.viewType]
                  }`}
                >
                  <Eye className="w-3 h-3" /> {ROOM_VIEW_LABELS[selectedRoom.viewType]}
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-600">
              {selectedRoom.hasCustomImages
                ? `Đang xem ${activeImages.length} ảnh thực tế riêng của phòng ${selectedRoom.roomNumber}.`
                : `Phòng ${selectedRoom.roomNumber} hiện đang dùng ảnh đại diện của loại phòng.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setSelectedRoomId(null)}
              className="text-xs"
            >
              Ảnh đại diện loại phòng
            </Button>
            {canSelectForBooking && onSelectRoomPreference && (
              <Button
                type="button"
                size="sm"
                variant="primary"
                onClick={() =>
                  onSelectRoomPreference(
                    selectedRoom,
                    inferFloorPreference(
                      selectedRoom.floor,
                      allRooms.map((r) => r.floor)
                    )
                  )
                }
                className="text-xs font-bold"
              >
                <Sparkles className="w-3.5 h-3.5 mr-1" />
                {actionLabelPrefix} {selectedRoom.roomNumber}
              </Button>
            )}
          </div>
        </div>
      )}

      {/* 2. Danh sách đi sâu vào từng phòng theo Tầng & Hướng nhìn */}
      {roomTypeId && (
        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-blue-600" />
              <h4 className="text-xs font-black text-slate-800">
                Khám phá từng phòng thực tế theo Tầng &amp; Hướng nhìn ({allRooms.length} phòng)
              </h4>
            </div>
            <span className="text-[11px] text-slate-500">
              Bấm vào từng phòng để xem góc chụp &amp; ảnh riêng
            </span>
          </div>

          {/* Bộ lọc nhanh theo Hướng nhìn (chỉ hiện khi có từ 2 hướng trở lên) */}
          {availableViews.length > 1 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActiveViewFilter('ALL')}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
                  activeViewFilter === 'ALL'
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                }`}
              >
                Tất cả ({allRooms.length})
              </button>
              {availableViews.map(([view, count]) => (
                <button
                  key={view}
                  type="button"
                  onClick={() => setActiveViewFilter(view)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
                    activeViewFilter === view
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-blue-400'
                  }`}
                >
                  <Eye className="w-3 h-3" /> {ROOM_VIEW_LABELS[view]} ({count})
                </button>
              ))}
            </div>
          )}

          {roomsQuery.isPending ? (
            <p className="text-xs text-slate-400 py-3 text-center">
              Đang tải danh sách phòng thực tế...
            </p>
          ) : roomsQuery.isError ? (
            <p className="text-xs text-slate-400 py-2">
              Không tải được danh sách phòng chi tiết.
            </p>
          ) : groupedByFloor.length === 0 ? (
            <p className="text-xs text-slate-400 py-2 italic">
              Chưa có phòng vật lý nào được mở trưng bày cho loại phòng này.
            </p>
          ) : (
            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {groupedByFloor.map(([floor, floorRooms]) => (
                <div key={floor} className="space-y-1.5">
                  <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    Tầng {floor} ({floorRooms.length} phòng)
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {floorRooms.map((room) => {
                      const isSelected = (room.id || room.roomId) === selectedRoomId;
                      const thumb = resolveMediaUrl(room.coverImageUrl || fallbackCoverImage);
                      const photoCount = room.galleryImages?.length || (thumb ? 1 : 0);
                      return (
                        <button
                          key={room.id || room.roomNumber}
                          type="button"
                          onClick={() => setSelectedRoomId(isSelected ? null : room.id)}
                          className={`group text-left rounded-xl overflow-hidden border bg-white transition-all cursor-pointer ${
                            isSelected
                              ? 'border-blue-600 ring-2 ring-blue-500/25 shadow-xs'
                              : 'border-slate-200 hover:border-blue-400 hover:shadow-xs'
                          }`}
                        >
                          <div className="relative h-20 w-full bg-slate-100 overflow-hidden">
                            {thumb ? (
                              <img
                                src={thumb}
                                alt={`Phòng ${room.roomNumber}`}
                                loading="lazy"
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-slate-300">
                                <BedDouble className="w-6 h-6" />
                              </div>
                            )}
                            {isSelected && (
                              <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-xs">
                                <Check className="w-3 h-3" />
                              </span>
                            )}
                            {room.hasCustomImages && (
                              <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-emerald-950/75 text-emerald-200 text-[9px] font-bold">
                                Ảnh riêng
                              </span>
                            )}
                            {photoCount > 1 && (
                              <span className="absolute bottom-1 right-1 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-slate-950/75 text-white text-[9px] font-bold">
                                <Images className="w-2.5 h-2.5" /> {photoCount}
                              </span>
                            )}
                          </div>
                          <div className="p-2 space-y-1">
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-mono font-black text-xs text-slate-900">
                                Phòng {room.roomNumber}
                              </span>
                              <span className="text-[10px] font-semibold text-slate-400">
                                T{room.floor}
                              </span>
                            </div>
                            {room.viewType ? (
                              <span
                                className={`inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full border max-w-full truncate ${
                                  ROOM_VIEW_BADGE_STYLES[room.viewType]
                                }`}
                              >
                                <Eye className="w-2.5 h-2.5 shrink-0" />
                                <span className="truncate">{ROOM_VIEW_LABELS[room.viewType]}</span>
                              </span>
                            ) : (
                              <span className="text-[10px] text-slate-400 block">Tiêu chuẩn</span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
