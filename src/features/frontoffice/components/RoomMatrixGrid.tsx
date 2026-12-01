import React from 'react';
import type { FloorPlanResponse, RoomResponse } from '../../property/types/room.types';
import { RoomCard } from './RoomCard';
import { Layers } from 'lucide-react';

interface RoomMatrixGridProps {
  floorPlans: FloorPlanResponse[];
  onRoomClick?: (room: RoomResponse) => void;
}

export const RoomMatrixGrid: React.FC<RoomMatrixGridProps> = ({
  floorPlans,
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
        const cleanCount = fp.rooms?.filter((r) => r.status === 'VACANT_CLEAN').length || 0;
        const occupiedCount = fp.rooms?.filter((r) => r.status === 'OCCUPIED').length || 0;
        const dirtyCount = fp.rooms?.filter((r) => r.status === 'VACANT_DIRTY').length || 0;

        return (
          <div
            key={fp.floor}
            className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-xs"
          >
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-xs">
                  F{fp.floor}
                </span>
                <h4 className="font-bold text-slate-800 text-sm">Tầng {fp.floor}</h4>
                <span className="text-xs text-slate-400">({fp.rooms?.length || 0} phòng)</span>
              </div>

              <div className="hidden sm:flex items-center gap-3 text-xs">
                <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-medium">
                  Trống: {cleanCount}
                </span>
                <span className="text-rose-700 bg-rose-50 px-2 py-0.5 rounded font-medium">
                  Đang ở: {occupiedCount}
                </span>
                <span className="text-amber-700 bg-amber-50 px-2 py-0.5 rounded font-medium">
                  Bẩn: {dirtyCount}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-3">
              {fp.rooms?.map((room) => (
                <RoomCard key={room.id || room.roomId || room.roomNumber} room={room} onClick={onRoomClick} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};
