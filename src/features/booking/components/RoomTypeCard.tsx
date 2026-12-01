import { Link } from 'react-router-dom';
import { BedDouble, Eye, Maximize, Users } from 'lucide-react';
import { RoomPhoto } from '../../../components/common/Hospitality';
import { Button } from '../../../components/ui/Button';
import { formatCurrency } from '../../../utils/formatCurrency';
import { formatRoomViewLabel } from '../../../constants/roomView';
import type { RoomAvailabilityResponse } from '../types/booking.types';
import { QuantityStepper } from './QuantityStepper';

interface RoomTypeCardProps {
  room: RoomAvailabilityResponse;
  selectedQuantity?: number;
  onQuantityChange?: (room: RoomAvailabilityResponse, quantity: number) => void;
  onBook?: (room: RoomAvailabilityResponse) => void;
  detailSearch?: string;
  isLoading?: boolean;
  preferred?: boolean;
}

export function RoomTypeCard({
  room,
  selectedQuantity = 0,
  onQuantityChange,
  onBook,
  detailSearch,
  isLoading,
  preferred,
}: RoomTypeCardProps) {
  const {
    roomTypeName,
    availableCount,
    maxOccupancy,
    sizeM2,
    bedConfiguration,
    pricePerNight,
  } = room;
  const image = room.coverImageUrl || room.imageUrl;
  const viewLabel = formatRoomViewLabel(room.viewType);
  const detailHref = `/rooms/${encodeURIComponent(room.roomTypeId)}${
    detailSearch ? `?${detailSearch}` : '?from=booking'
  }`;

  return (
    <article className={`booking-room-card${preferred ? ' booking-room-card--preferred' : ''}`}>
      <div className="booking-room-card__image">
        <RoomPhoto src={image} alt={roomTypeName} />
      </div>
      <div className="booking-room-card__body">
        {room.roomCategoryName && <p className="booking-muted">{room.roomCategoryName}</p>}
        <h3>
          <Link to={detailHref} className="hover:underline underline-offset-4">
            {roomTypeName}
          </Link>
        </h3>
        <ul className="booking-room-card__facts">
          {sizeM2 ? (
            <li>
              <Maximize size={18} aria-hidden="true" />
              {sizeM2} m²
            </li>
          ) : null}
          {maxOccupancy ? (
            <li>
              <Users size={18} aria-hidden="true" />
              Sức chứa cơ bản {maxOccupancy} khách
            </li>
          ) : null}
          {bedConfiguration && (
            <li>
              <BedDouble size={18} aria-hidden="true" />
              {bedConfiguration}
            </li>
          )}
          {viewLabel && (
            <li>
              <Eye size={18} aria-hidden="true" />
              {viewLabel}
            </li>
          )}
        </ul>
        <Link
          to={detailHref}
          className="text-link"
          aria-label={`Xem chi tiết ${roomTypeName}`}
        >
          Xem chi tiết &amp; từng phòng
        </Link>
        <div className="booking-room-card__bottom">
          <div>
            <p>
              <strong>{formatCurrency(pricePerNight)}</strong> <small>/ đêm</small>
            </p>
            <p className={availableCount > 0 && availableCount <= 2 ? 'booking-error' : 'booking-muted'}>
              {availableCount > 0 ? `Còn ${availableCount} phòng` : 'Hết phòng trong ngày đã chọn'}
            </p>
          </div>
          {onQuantityChange ? (
            <QuantityStepper
              label={`phòng ${roomTypeName}`}
              value={selectedQuantity}
              max={availableCount}
              onChange={(quantity) => onQuantityChange(room, quantity)}
            />
          ) : (
            onBook && (
              <Button type="button" disabled={!availableCount} isLoading={isLoading} onClick={() => onBook(room)}>
                Chọn phòng
              </Button>
            )
          )}
        </div>
      </div>
    </article>
  );
}
