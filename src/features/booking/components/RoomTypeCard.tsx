import { useState } from 'react';
import { BedDouble, Maximize, Users } from 'lucide-react';
import { RoomPhoto } from '../../../components/common/Hospitality';
import { Button } from '../../../components/ui/Button';
import { Modal } from '../../../components/ui/Modal';
import { formatCurrency } from '../../../utils/formatCurrency';
import type { RoomAvailabilityResponse } from '../types/booking.types';
import { QuantityStepper } from './QuantityStepper';

interface RoomTypeCardProps {
  room: RoomAvailabilityResponse;
  selectedQuantity?: number;
  onQuantityChange?: (room: RoomAvailabilityResponse, quantity: number) => void;
  onBook?: (room: RoomAvailabilityResponse) => void;
  isLoading?: boolean;
  preferred?: boolean;
}

export function RoomTypeCard({ room, selectedQuantity = 0, onQuantityChange, onBook, isLoading, preferred }: RoomTypeCardProps) {
  const [details, setDetails] = useState(false);
  const { roomTypeName, availableCount, maxOccupancy, extraAdultsAllowed, extraChildrenAllowed, sizeM2, bedConfiguration, pricePerNight } = room;
  const image = room.coverImageUrl || room.imageUrl;

  return (
    <article className={`booking-room-card${preferred ? ' booking-room-card--preferred' : ''}`}>
      <div className="booking-room-card__image"><RoomPhoto src={image} alt={roomTypeName} /></div>
      <div className="booking-room-card__body">
        {room.roomCategoryName && <p className="booking-muted">{room.roomCategoryName}</p>}
        <h3>{roomTypeName}</h3>
        <ul className="booking-room-card__facts">
          {sizeM2 ? <li><Maximize size={18} aria-hidden="true" />{sizeM2} m²</li> : null}
          {maxOccupancy ? <li><Users size={18} aria-hidden="true" />Sức chứa cơ bản {maxOccupancy} khách</li> : null}
          {bedConfiguration && <li><BedDouble size={18} aria-hidden="true" />{bedConfiguration}</li>}
        </ul>
        <button type="button" className="text-link" aria-label={`Xem chi tiết ${roomTypeName}`} onClick={() => setDetails(true)}>Xem chi tiết</button>
        <div className="booking-room-card__bottom">
          <div>
            <p><strong>{formatCurrency(pricePerNight)}</strong> <small>/ đêm</small></p>
            <p className={availableCount > 0 && availableCount <= 2 ? 'booking-error' : 'booking-muted'}>
              {availableCount > 0 ? `Còn ${availableCount} phòng` : 'Hết phòng trong ngày đã chọn'}
            </p>
          </div>
          {onQuantityChange ? (
            <QuantityStepper label={`phòng ${roomTypeName}`} value={selectedQuantity} max={availableCount} onChange={(quantity) => onQuantityChange(room, quantity)} />
          ) : onBook && <Button type="button" disabled={!availableCount} isLoading={isLoading} onClick={() => onBook(room)}>Chọn phòng</Button>}
        </div>
      </div>
      <Modal isOpen={details} title={roomTypeName} maxWidth="lg" onClose={() => setDetails(false)}>
        <div className="booking-room-details">
          {image && <RoomPhoto src={image} alt={roomTypeName} />}
          {room.description && <p>{room.description}</p>}
          {maxOccupancy != null && <p>Sức chứa cơ bản: {maxOccupancy} khách.</p>}
          {extraAdultsAllowed ? <p>Có thể thêm tối đa {extraAdultsAllowed} người lớn.</p> : null}
          {extraChildrenAllowed ? <p>Có thể thêm tối đa {extraChildrenAllowed} trẻ em.</p> : null}
          {bedConfiguration && <p>Giường: {bedConfiguration}</p>}
          {sizeM2 ? <p>Diện tích: {sizeM2} m²</p> : null}
          {room.amenities?.length ? <ul>{room.amenities.map((amenity) => <li key={amenity}>{amenity}</li>)}</ul> : null}
        </div>
      </Modal>
    </article>
  );
}
