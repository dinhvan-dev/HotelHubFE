import React from 'react';
import type { RoomResponse } from '../types/room.types';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { cn } from '../../../utils/classNames';
import { User, Sparkles, Wrench } from 'lucide-react';

interface RoomCardProps {
  room: RoomResponse;
  onClick?: (room: RoomResponse) => void;
  onStatusClick?: (room: RoomResponse) => void;
}

export const RoomCard: React.FC<RoomCardProps> = ({ room, onClick, onStatusClick }) => {
  const statusBorderMap = {
    VACANT_CLEAN: 'border-t-emerald-500 hover:border-emerald-500/80',
    VACANT_DIRTY: 'border-t-amber-500 hover:border-amber-500/80',
    CLEANING: 'border-t-blue-400 hover:border-blue-500',
    OCCUPIED: 'border-t-rose-500 hover:border-rose-500/80',
    MAINTENANCE: 'border-t-slate-400 hover:border-slate-500',
    OUT_OF_SERVICE: 'border-t-slate-400 hover:border-slate-500',
  };

  const statusBgMap = {
    VACANT_CLEAN: 'hover:bg-emerald-50/30',
    VACANT_DIRTY: 'hover:bg-amber-50/30',
    CLEANING: 'hover:bg-blue-50/30',
    OCCUPIED: 'hover:bg-rose-50/30',
    MAINTENANCE: 'hover:bg-slate-50',
    OUT_OF_SERVICE: 'hover:bg-slate-50',
  };

  const borderClass = statusBorderMap[room.status] || 'border-t-slate-300';
  const hoverBgClass = statusBgMap[room.status] || 'hover:bg-slate-50';

  return (
    <div
      onClick={() => onClick?.(room)}
      className={cn(
        'relative bg-white rounded-xl border border-slate-200 border-t-4 p-4 shadow-2xs transition-all select-none',
        'hover:shadow-md hover:-translate-y-0.5 cursor-pointer flex flex-col justify-between min-h-[120px]',
        borderClass,
        hoverBgClass
      )}
    >
      <div>
        {/* Hàng 1: Số phòng và Status Badge */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-baseline gap-1.5">
            <span className="font-extrabold text-xl text-slate-800 tracking-tight">
              {room.roomNumber}
            </span>
            <span className="text-[10px] font-bold text-slate-400 uppercase">
              T{room.floor}
            </span>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (onStatusClick) {
                onStatusClick(room);
              } else {
                onClick?.(room);
              }
            }}
            className="cursor-pointer hover:opacity-85 transition-opacity"
            title="Bấm để cập nhật trạng thái phòng"
          >
            <StatusBadge domain="room" status={room.status} />
          </button>
        </div>

        {/* Hàng 2: Hạng phòng */}
        <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
          <span className="font-medium text-slate-700 truncate max-w-[130px]">
            {room.roomTypeName || 'Tiêu chuẩn'}
          </span>
          <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-mono font-semibold">
            {room.roomTypeCode || 'STD'}
          </span>
        </div>
      </div>

      {/* Hàng 3: Ghi chú hoặc chỉ báo tiện ích */}
      <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
        <span className="truncate max-w-[150px] italic">
          {room.note || 'Không có ghi chú'}
        </span>

        {room.status === 'OCCUPIED' && (
          <span className="flex items-center gap-1 text-rose-600 font-semibold">
            <User className="w-3.5 h-3.5" /> Có khách
          </span>
        )}

        {room.status === 'VACANT_DIRTY' && (
          <span className="flex items-center gap-1 text-amber-600 font-semibold">
            <Sparkles className="w-3.5 h-3.5" /> Cần dọn
          </span>
        )}

        {(room.status === 'MAINTENANCE' || room.status === 'OUT_OF_SERVICE') && (
          <span className="flex items-center gap-1 text-slate-500 font-semibold">
            <Wrench className="w-3.5 h-3.5" /> Bảo trì
          </span>
        )}
      </div>
    </div>
  );
};
