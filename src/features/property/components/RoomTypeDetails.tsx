import { Link } from 'react-router-dom';
import type { RoomTypeResponse } from '../types/room.types';

export function RoomTypeDetails({ roomType }: { roomType: RoomTypeResponse }) {
  const identifier = roomType.id || roomType.roomTypeId || roomType.code;
  if (!identifier) return null;

  return (
    <Link
      to={`/rooms/${encodeURIComponent(identifier)}`}
      className="ds-button ds-button--outline my-3"
      aria-label={`Xem chi tiết ${roomType.name}`}
    >
      Xem chi tiết &amp; từng phòng
    </Link>
  );
}
