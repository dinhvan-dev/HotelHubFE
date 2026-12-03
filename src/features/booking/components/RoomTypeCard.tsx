import { Link } from 'react-router-dom';
import { BedDouble, Check, DoorOpen, Eye, Maximize, Users } from 'lucide-react';
import { RoomPhoto } from '../../../components/common/Hospitality';
import { Button } from '../../../components/ui/Button';
import { formatCurrency } from '../../../utils/formatCurrency';
import { formatRoomViewLabel } from '../../../constants/roomView';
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
  const viewLabel = formatRoomViewLabel(room.viewType);
  const detailHref = `/rooms/${encodeURIComponent(room.roomTypeId)}${
    detailSearch ? `?${detailSearch}` : '?from=booking'
  }`;

  const physicalRooms = room.availableRooms ?? [];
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
          Xem chi tiết &amp; ảnh từng phòng
        </Link>

        {/* Chọn trực tiếp số phòng vật lý ngay trong hạng phòng */}
        {physicalRooms.length > 0 && onTogglePhysicalRoom && (
          <div className="mt-1 mb-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)]/75 p-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                <DoorOpen size={15} className="text-[var(--color-primary)]" aria-hidden="true" />
                Chọn số phòng muốn ở
              </span>
              {selectedRoomNumbers.length > 0 ? (
                <span className="font-bold text-[var(--color-primary-hover)]">
                  Đã chọn: Phòng {selectedRoomNumbers.join(', ')}
                </span>
              ) : availableCount > 0 ? (
                <span className="text-[11px] text-slate-500">
                  Bấm vào số phòng trống để chọn đúng phòng
                </span>
              ) : (
                <span className="text-[11px] text-rose-700 font-medium">Hết phòng trống</span>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {physicalRooms.map((opt) => {
                const isSelected = selectedRoomIds.has(opt.roomId);
                const optView = formatRoomViewLabel(opt.viewType);
                const isDisabled = !opt.available || (!isSelected && reachedCap);

                return (
                  <button
                    key={opt.roomId}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => onTogglePhysicalRoom(room, opt)}
                    aria-pressed={isSelected}
                    title={
                      !opt.available
                        ? `Phòng ${opt.roomNumber} đã có khách đặt trong ngày đã chọn`
                        : !isSelected && reachedCap
                        ? `Bạn đã chọn đủ ${availableCount} phòng trống của loại phòng này`
                        : isSelected
                        ? `Bỏ chọn Phòng ${opt.roomNumber}`
                        : `Chọn đặt đúng Phòng ${opt.roomNumber} (Tầng ${opt.floor}${optView ? ` · ${optView}` : ''})`
                    }
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs transition-all text-left ${
                      isSelected
                        ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)] shadow-xs cursor-pointer'
                        : !opt.available
                        ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                        : reachedCap
                        ? 'bg-white/70 text-slate-400 border-[var(--border-color)] cursor-not-allowed opacity-60'
                        : 'bg-white text-slate-800 border-[var(--border-color)] hover:border-[var(--color-primary)] hover:bg-blue-50/60 cursor-pointer'
                    }`}
                  >
                    {isSelected && <Check size={13} className="shrink-0" aria-hidden="true" />}
                    <span className={`font-mono font-bold ${!opt.available ? 'line-through' : ''}`}>
                      P.{opt.roomNumber}
                    </span>
                    <span
                      className={`text-[11px] ${
                        isSelected
                          ? 'text-white/90'
                          : !opt.available
                          ? 'text-slate-400'
                          : 'text-slate-500'
                      }`}
                    >
                      T{opt.floor}
                      {optView ? ` · ${optView}` : ''}
                    </span>
                    {!opt.available && (
                      <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded bg-slate-200 text-slate-500">
                        Đã đặt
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
