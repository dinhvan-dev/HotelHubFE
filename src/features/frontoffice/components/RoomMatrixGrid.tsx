import type { RoomResponse } from '../../property/types/room.types';
import { compareRoomFloors, formatRoomFloor } from '../../../constants/roomView';
import { RoomCard } from './RoomCard';
import { MapPin } from 'lucide-react';
import { ROOM_STATUS_OPTIONS } from '../../../constants/roomStatus';
import { getRoomStatusConfig } from '../../../utils/roomStatusHelper';
import { groupByResortZone } from '../../property/resortZoneGroups';

interface RoomMatrixGridProps {
  rooms: RoomResponse[];
  roomsInScope: RoomResponse[];
  isFiltered: boolean;
  onRoomClick: (room: RoomResponse) => void;
}

function roomsByFloor(rooms: RoomResponse[]) {
  const groups = new Map<number | null, RoomResponse[]>();
  for (const room of rooms) {
    const floor = room.floor ?? null;
    const group = groups.get(floor);
    if (group) group.push(room);
    else groups.set(floor, [room]);
  }
  return groups;
}

export function RoomMatrixGrid({ rooms, roomsInScope, isFiltered, onRoomClick }: RoomMatrixGridProps) {
  const totalFloorsByZone = new Map(groupByResortZone(roomsInScope)
    .map((zone) => [zone.zoneId, roomsByFloor(zone.entries)]));

  return (
    <div className="space-y-6">
      {groupByResortZone(rooms).map(({ zoneId, zoneName, entries }) => {
        const floors = [...roomsByFloor(entries)].sort(([a], [b]) =>
          a == null || b == null ? compareRoomFloors(a, b) : b - a
        );

        return (
          <section key={zoneId} aria-label={zoneName} className="space-y-3">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <MapPin aria-hidden="true" className="size-5 text-blue-600" /> {zoneName}
            </h2>
            {floors.map(([floor, floorRooms]) => {
              const total = totalFloorsByZone.get(zoneId)?.get(floor)?.length ?? floorRooms.length;
              return (
                <div key={floor ?? 'standalone'} className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                    <div className="flex flex-wrap items-center gap-x-2">
                      <h3 className="text-sm font-bold text-slate-800">{floor == null ? 'Căn độc lập' : formatRoomFloor(floor)}</h3>
                      <span className="text-xs text-slate-600">
                        {isFiltered ? `${floorRooms.length}/${total} phòng/căn phù hợp` : `${total} phòng/căn`}
                      </span>
                    </div>
                    {!isFiltered && (
                      <div className="hidden flex-wrap items-center gap-2 text-xs sm:flex">
                        {ROOM_STATUS_OPTIONS.map(({ value, label }) => {
                          const count = floorRooms.filter((room) => room.status === value).length;
                          return count > 0 && (
                            <span key={value} className={`rounded px-2 py-0.5 font-medium ${getRoomStatusConfig(value).badgeClass}`}>
                              {label} {count}
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8">
                    {floorRooms.map((room) => (
                      <RoomCard key={room.id || room.roomId || room.roomNumber} room={room} onClick={onRoomClick} />
                    ))}
                  </div>
                </div>
              );
            })}
          </section>
        );
      })}
    </div>
  );
}
