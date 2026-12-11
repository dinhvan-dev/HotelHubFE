import { Link } from 'react-router-dom';
import { BedDouble, Check, DoorOpen, Eye, Maximize, Users } from 'lucide-react';
import { RoomPhoto } from '../../../components/common/Hospitality';
import { Button } from '../../../components/ui/Button';
import { formatCurrency } from '../../../utils/formatCurrency';
import { formatRoomFloor, formatRoomViewLabel } from '../../../constants/roomView';
import { isWholeUnit, lodgingKindLabel } from '../../property/constants/lodging';
import type { AvailableRoomOption, RoomAvailabilityResponse } from '../types/booking.types';
import type { SelectedRoom } from '../roomSelection';
import { QuantityStepper } from './QuantityStepper';

interface RoomTypeCardProps {
  room: RoomAvailabilityResponse;
  selectedQuantity?: number;
  selectedItems?: SelectedRoom[];
  onTogglePhysicalRoom?: (room: RoomAvailabilityResponse, physicalRoom: AvailableRoomOption) => void;
  onQuantityChange?: (room: RoomAvailabilityResponse, quantity: number) => void;
  onBook?: (room: RoomAvailabilityResponse) => void;
  detailSearch?: string;
  isLoading?: boolean;
  preferred?: boolean;
}

export function RoomTypeCard({
  room,
  selectedQuantity = 0,
  selectedItems = [],
  onTogglePhysicalRoom,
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
  const wholeUnit = isWholeUnit(room.lodgingKind);
  const unitNoun = wholeUnit ? 'căn' : 'phòng';
  const viewLabel = formatRoomViewLabel(room.viewType);
  const detailHref = `/rooms/${encodeURIComponent(room.roomTypeId)}${
    detailSearch ? `?${detailSearch}` : '?from=booking'
  }`;

  const physicalRooms = (room.availableRooms ?? []).filter((option) => option.available);
  const selectedRoomIds = new Set(
    selectedItems.map((item) => item.roomId).filter((id): id is string => Boolean(id))
  );
  const selectedRoomNumbers = selectedItems
    .map((item) => item.roomNumber)
    .filter((num): num is string => Boolean(num));
  const hasUnassignedSlot = selectedItems.some((item) => !item.roomId);
  const canSwapSingle = selectedQuantity === 1 && availableCount === 1 && !hasUnassignedSlot;
  const reachedCap = selectedQuantity >= availableCount && !hasUnassignedSlot && !canSwapSingle;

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
        {wholeUnit && (
          <p className="booking-muted">{lodgingKindLabel(room.lodgingKind)} nguyên căn · {room.bedroomCount ?? 1} phòng ngủ</p>
        )}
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
          Xem chi tiết và ảnh từng {unitNoun}
        </Link>

        {/* Chọn trực tiếp số phòng vật lý ngay trong hạng phòng */}
        {physicalRooms.length > 0 && onTogglePhysicalRoom && (
          <div className="mt-1 mb-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)]/75 p-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                <DoorOpen size={15} className="text-[var(--color-primary)]" aria-hidden="true" />
                Chọn mã {unitNoun} còn trống
              </span>
              {selectedRoomNumbers.length > 0 ? (
                <span className="font-bold text-[var(--color-primary-hover)]">
                  Đã chọn {selectedRoomNumbers.join(', ')}
                </span>
              ) : null}
            </div>

            <div className="flex flex-wrap gap-2">
              {physicalRooms.map((opt) => {
                const isSelected = selectedRoomIds.has(opt.roomId);
                const unitLabel = `${lodgingKindLabel(room.lodgingKind)} ${opt.roomNumber}`;
                const location = [opt.zoneName, opt.floor != null ? formatRoomFloor(opt.floor) : undefined,
                  formatRoomViewLabel(opt.viewType)].filter(Boolean).join(' · ');

                return (
                  <button
                    key={opt.roomId}
                    type="button"
                    disabled={isLoading || (!isSelected && reachedCap)}
                    onClick={() => onTogglePhysicalRoom(room, opt)}
                    aria-pressed={isSelected}
                    aria-label={`${isSelected ? 'Bỏ chọn' : 'Chọn'} ${unitLabel}`}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs transition-all text-left ${
                      isSelected
                        ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)] shadow-xs cursor-pointer'
                        : reachedCap
                        ? 'bg-white/70 text-slate-400 border-[var(--border-color)] cursor-not-allowed opacity-60'
                        : 'bg-white text-slate-800 border-[var(--border-color)] hover:border-[var(--color-primary)] hover:bg-blue-50/60 cursor-pointer'
                    }`}
                  >
                    {isSelected && <Check size={13} className="shrink-0" aria-hidden="true" />}
                    <span className="font-mono font-bold">{opt.roomNumber}</span>
                    {location && (
                      <span className={`text-[11px] ${isSelected ? 'text-white/90' : 'text-slate-500'}`}>
                        {location}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="booking-room-card__bottom">
          <div>
            <p>
              <strong>{formatCurrency(pricePerNight)}</strong> <small>{wholeUnit ? '/ căn / đêm' : '/ đêm'}</small>
            </p>
            <p className={availableCount > 0 && availableCount <= 2 ? 'booking-error' : 'booking-muted'}>
              {availableCount > 0 ? `Còn ${availableCount} ${unitNoun}` : `Hết ${unitNoun} trong ngày đã chọn`}
            </p>
          </div>
          {onQuantityChange && !wholeUnit ? (
            <QuantityStepper
              label={`${unitNoun} ${roomTypeName}`}
              value={selectedQuantity}
              max={availableCount}
              disabled={isLoading}
              onChange={(quantity) => onQuantityChange(room, quantity)}
            />
          ) : (
            onBook && (
              <Button type="button" disabled={!availableCount} isLoading={isLoading} onClick={() => onBook(room)}>
                Chọn {unitNoun}
              </Button>
            )
          )}
        </div>
      </div>
    </article>
  );
}
