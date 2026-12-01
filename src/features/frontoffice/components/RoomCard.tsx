import React from 'react';
import type { RoomResponse } from '../../property/types/room.types';
import { getRoomStatusConfig } from '../../../utils/roomStatusHelper';
import { User, ShieldAlert, Sparkles, CheckCircle2 } from 'lucide-react';

interface RoomCardProps {
  room: RoomResponse;
  onClick?: (room: RoomResponse) => void;
}

export const RoomCard: React.FC<RoomCardProps> = ({ room, onClick }) => {
  const statusConfig = getRoomStatusConfig(room.status);

  const getStatusIcon = () => {
    switch (room.status) {
      case 'OCCUPIED':
        return <User className="w-3.5 h-3.5" />;
      case 'VACANT_DIRTY':
        return <Sparkles className="w-3.5 h-3.5" />;
      case 'OUT_OF_SERVICE':
        return <ShieldAlert className="w-3.5 h-3.5" />;
      default:
        return <CheckCircle2 className="w-3.5 h-3.5" />;
    }
  };

  return (
    <div
      onClick={() => onClick && onClick(room)}
      className={`p-3 rounded-xl border-2 transition-all cursor-pointer select-none flex flex-col justify-between h-28 shadow-xs hover:shadow-md hover:scale-[1.02] ${statusConfig.bgClass} ${statusConfig.borderClass}`}
    >
      <div className="flex items-center justify-between">
        <span className="font-extrabold text-base text-slate-800 tracking-tight">
          {room.roomNumber}
        </span>
        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white/80 border border-slate-200 text-slate-600">
          {room.roomTypeCode}
        </span>
      </div>

      <div className="my-1">
        <span className="text-[11px] text-slate-500 truncate block">
          {room.roomTypeName}
        </span>
      </div>

      <div className="flex items-center justify-between text-[11px] font-semibold pt-1 border-t border-slate-200/50">
        <span className={`inline-flex items-center gap-1 ${statusConfig.textClass}`}>
          {getStatusIcon()}
          <span>{statusConfig.label.split(' ')[0]}</span>
        </span>
        <span className="text-slate-400 text-[10px]">Tầng {room.floor}</span>
      </div>
    </div>
  );
};
