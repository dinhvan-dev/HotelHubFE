import React from 'react';
import type { RoomResponse } from '../../property/types/room.types';
import { getRoomStatusConfig } from '../../../utils/roomStatusHelper';
import { formatRoomFloor, formatRoomViewLabel } from '../../../constants/roomView';
import { lodgingKindLabel } from '../../property/constants/lodging';
import { User, ShieldAlert, Sparkles, CheckCircle2, Wrench, Eye } from 'lucide-react';

interface RoomCardProps {
  room: RoomResponse;
  onClick?: (room: RoomResponse) => void;
}

export const RoomCard: React.FC<RoomCardProps> = ({ room, onClick }) => {
  const statusConfig = getRoomStatusConfig(room.status);
  const viewLabel = formatRoomViewLabel(room.effectiveViewType || room.viewType || room.roomTypeViewType);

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
      aria-label={[`${lodgingKindLabel(room.lodgingKind)} ${room.roomNumber}`, room.zoneName, statusConfig.label].filter(Boolean).join(' · ')}
      onClick={() => onClick?.(room)}
      disabled={!onClick}
      className={`w-full min-w-0 p-3 rounded-xl border-2 transition-all enabled:cursor-pointer select-none flex flex-col justify-between min-h-28 text-left shadow-xs enabled:hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 ${statusConfig.bgClass} ${statusConfig.borderClass}`}
    >
      <span className="block w-full space-y-1">
        <span className="block truncate font-extrabold text-base text-slate-800 tracking-tight" title={room.roomNumber}>
          {room.roomNumber}
        </span>
        {room.roomTypeCode && (
          <span className="inline-block max-w-full [overflow-wrap:anywhere] rounded border border-slate-200 bg-white/80 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
            {room.roomTypeCode}
          </span>
        )}
      </span>

      <span className="my-1 w-full space-y-0.5 block">
        <span className="block truncate text-[11px] text-slate-500" title={room.roomTypeName}>
          {room.roomTypeName}
        </span>
        {viewLabel && (
          <span className="inline-flex max-w-full items-center gap-0.5 text-[10px] font-semibold text-sky-700">
            <Eye aria-hidden="true" className="w-2.5 h-2.5 shrink-0" />
            <span className="min-w-0 truncate">{viewLabel}</span>
          </span>
        )}
      </span>

      <span className="flex w-full flex-wrap items-center justify-between gap-x-1.5 gap-y-0.5 text-[11px] font-semibold pt-1 border-t border-slate-200/50">
        <span className={`inline-flex min-w-0 max-w-full items-center gap-1 ${statusConfig.textClass}`}>
          <span aria-hidden="true" className="shrink-0">{getStatusIcon()}</span>
          <span className="min-w-0 [overflow-wrap:anywhere]">{statusConfig.label}</span>
        </span>
        {room.floor != null && <span className="text-slate-500 text-[10px]">{formatRoomFloor(room.floor)}</span>}
      </span>
    </button>
  );
};
