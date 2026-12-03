import React from 'react';
import type { RoomResponse } from '../../property/types/room.types';
import { getRoomStatusConfig } from '../../../utils/roomStatusHelper';
import { formatRoomViewLabel } from '../../../constants/roomView';
import { User, ShieldAlert, Sparkles, CheckCircle2, Wrench, Eye } from 'lucide-react';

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
      case 'CLEANING':
        return <Sparkles className="w-3.5 h-3.5" />;
      case 'OUT_OF_SERVICE':
        return <ShieldAlert className="w-3.5 h-3.5" />;
      case 'MAINTENANCE':
        return <Wrench className="w-3.5 h-3.5" />;
      default:
        return <CheckCircle2 className="w-3.5 h-3.5" />;
    }
  };

  return (
    <button
      type="button"
      onClick={() => onClick?.(room)}
      disabled={!onClick}
      className={`w-full min-w-0 p-3 rounded-xl border-2 transition-all enabled:cursor-pointer select-none flex flex-col justify-between min-h-28 text-left shadow-xs enabled:hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 ${statusConfig.bgClass} ${statusConfig.borderClass}`}
    >
      <span className="flex w-full items-center justify-between gap-1.5">
        <span className="font-extrabold text-base text-slate-800 tracking-tight">
          {room.roomNumber}
        </span>
        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white/80 border border-slate-200 text-slate-600">
          {room.roomTypeCode}
        </span>
      </span>

      <span className="my-1 w-full space-y-0.5 block">
        <span className="block w-full truncate text-[11px] text-slate-500">
          {room.roomTypeName}
        </span>
        {(() => {
          const viewLabel = formatRoomViewLabel(
            room.effectiveViewType || room.viewType || room.roomTypeViewType
          );
          if (!viewLabel) return null;
          return (
            <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-sky-700 truncate max-w-full">
              <Eye className="w-2.5 h-2.5 shrink-0" /> {viewLabel}
            </span>
          );
        })()}
      </span>

      <span className="flex w-full flex-wrap items-center justify-between gap-x-1.5 gap-y-0.5 text-[11px] font-semibold pt-1 border-t border-slate-200/50">
        <span className={`inline-flex items-center gap-1 ${statusConfig.textClass}`}>
          <span aria-hidden="true" className="shrink-0">{getStatusIcon()}</span>
          <span>{statusConfig.label}</span>
        </span>
        <span className="text-slate-400 text-[10px]">Tầng {room.floor}</span>
      </span>
    </button>
  );
};
