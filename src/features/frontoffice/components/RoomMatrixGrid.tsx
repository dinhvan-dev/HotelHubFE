import React from 'react';
import type { FloorPlanResponse, RoomResponse } from '../../property/types/room.types';
import { RoomCard } from './RoomCard';
import { Layers } from 'lucide-react';
import { ROOM_STATUS_OPTIONS } from '../../../constants/roomStatus';
import { getRoomStatusConfig } from '../../../utils/roomStatusHelper';

interface RoomMatrixGridProps {
  floorPlans: FloorPlanResponse[];
  isFiltered?: boolean;
  onRoomClick?: (room: RoomResponse) => void;
}

export const RoomMatrixGrid: React.FC<RoomMatrixGridProps> = ({
  floorPlans,
  isFiltered = false,
  onRoomClick,
}) => {
  if (!floorPlans || floorPlans.length === 0) {
    return (
      <div className="bg-white rounded-xl p-12 text-center border border-slate-200">
        <Layers className="w-10 h-10 text-slate-300 mx-auto mb-3" />
        <p className="text-slate-500 text-sm">Chưa có dữ liệu phòng theo tầng</p>
      </div>
    );
  }

  // Sắp xếp tầng từ trên xuống dưới (ví dụ tầng cao hiển thị ở trên)
  const sortedFloors = [...floorPlans].sort((a, b) => b.floor - a.floor);

  return (
    <div className="space-y-6">
      {sortedFloors.map((fp) => {
        const rooms = fp.rooms ?? [];
        const totalRooms = fp.totalRooms ?? rooms.length;
        const floorRoomCount = isFiltered
          ? `${rooms.length}/${totalRooms} phòng phù hợp`
          : `${totalRooms} phòng`;

        return (
          <div
            key={fp.floor}
            className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-2 border-b border-slate-100">
              <div className="flex flex-wrap items-center gap-x-2">
                <h4 className="font-bold text-slate-800 text-sm">Tầng {fp.floor}</h4>
                <span className="text-xs text-slate-600">{floorRoomCount}</span>
              </div>

              {!isFiltered && (
                <div className="hidden sm:flex flex-wrap items-center gap-2 text-xs">
                  {ROOM_STATUS_OPTIONS.map(({ value, label }) => {
                    const count = rooms.filter((room) => room.status === value).length;
                    if (count === 0) return null;
                    return (
                      <span key={value} className={`px-2 py-0.5 rounded font-medium ${getRoomStatusConfig(value).badgeClass}`}>
                        {label} {count}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-3">
              {rooms.map((room) => (
                <RoomCard key={room.id || room.roomId || room.roomNumber} room={room} onClick={onRoomClick} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};
