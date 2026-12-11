import { Link } from 'react-router-dom';
import { compareRoomFloors, compareRoomNumbersNatural, formatRoomFloor, ROOM_VIEW_OPTIONS } from '../../../constants/roomView';
import { formatCurrency } from '../../../utils/formatCurrency';
import type { RoomCategoryOptions, RoomCodeOption, SelectedRoom } from '../roomSelection';

interface RoomCategoryPickerProps {
  categories: RoomCategoryOptions[];
  categoryId: string;
  view: string;
  selected: SelectedRoom[];
  descending: boolean;
  busy: boolean;
  detailSearch: string;
  onChooseCategory: (id: string) => void;
  onChooseView: (view: string) => void;
  onToggle: (option: RoomCodeOption) => void;
}

export function RoomCategoryPicker({
  categories, categoryId, view, selected, descending, busy, detailSearch,
  onChooseCategory, onChooseView, onToggle,
}: RoomCategoryPickerProps) {
  const category = categories.find(({ id }) => id === categoryId);
  const selectedIds = new Set(selected.map(({ roomId }) => roomId));
  const viewOptions = [...ROOM_VIEW_OPTIONS, { value: 'UNSPECIFIED', label: 'Chưa xác định hướng nhìn' }]
    .filter(({ value }) => category?.views.has(value));
  const activeView = category?.views.has(view) ? view : '';
  const choices = [...(category?.views.get(activeView) ?? [])].sort((a, b) =>
    (descending ? b.roomType.pricePerNight - a.roomType.pricePerNight : a.roomType.pricePerNight - b.roomType.pricePerNight)
      || (a.room.zoneName ?? '').localeCompare(b.room.zoneName ?? '', 'vi')
      || compareRoomFloors(a.room.floor, b.room.floor)
      || compareRoomNumbersNatural(a.room.roomNumber, b.room.roomNumber),
  );

  return (
    <div className="booking-panel booking-category-picker">
      <fieldset className="booking-category-picker__field" disabled={busy}>
        <legend>Hạng phòng</legend>
        <div className="booking-category-picker__categories">
          {categories.map((option) => (
            <button
              key={option.id}
              type="button"
              className="booking-filter-control"
              aria-pressed={option.id === categoryId}
              onClick={() => onChooseCategory(option.id)}
            >
              {option.name}
            </button>
          ))}
        </div>
      </fieldset>
      {!category && categoryId && <p className="booking-muted" role="status">Hạng này chưa có phòng phù hợp. Bạn có thể chọn hạng khác.</p>}
      {category && (
        <label className="booking-category-picker__field">
          <span>Hướng nhìn</span>
          <select value={activeView} disabled={busy} onChange={(event) => onChooseView(event.target.value)}>
            <option value="">Chọn hướng nhìn</option>
            {viewOptions.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      )}
      {category && view && !activeView && <p className="booking-muted">Hướng nhìn này đã hết phòng phù hợp.</p>}
      {choices.length > 0 && (
        <fieldset className="booking-category-picker__field" disabled={busy}>
          <legend>Tích chọn số phòng</legend>
          <ul className="booking-room-code-list">
            {choices.map((option) => {
              const { room, roomType } = option;
              const checked = selectedIds.has(room.roomId);
              const selectedOfType = selected.filter((item) => item.roomTypeId === roomType.roomTypeId);
              const atCapacity = selectedOfType.length >= roomType.availableCount
                && selectedOfType.every((item) => item.roomId);
              const location = [room.zoneName, room.floor != null && formatRoomFloor(room.floor)].filter(Boolean).join(' · ');
              const query = new URLSearchParams(detailSearch);
              query.set('room', room.roomId);
              const capacity = roomType.maxOccupancy
                ? roomType.maxOccupancy + (roomType.extraAdultsAllowed ?? 0) + (roomType.extraChildrenAllowed ?? 0)
                : undefined;

              return (
                <li key={room.roomId} className="booking-room-code">
                  <label className="booking-room-code__choice">
                    <input
                      type="checkbox"
                      aria-label={`Phòng ${room.roomNumber}`}
                      checked={checked}
                      disabled={!checked && atCapacity}
                      onChange={() => onToggle(option)}
                    />
                    <span>
                      <strong>Phòng {room.roomNumber}</strong>
                      <small>{[location, capacity && `Tối đa ${capacity} khách`].filter(Boolean).join(' · ')}</small>
                      {roomType.bedConfiguration && <small>{roomType.bedConfiguration}</small>}
                    </span>
                    <span className="booking-room-code__price">{formatCurrency(roomType.pricePerNight)} / đêm</span>
                  </label>
                  <Link
                    className="text-link"
                    to={`/rooms/${encodeURIComponent(roomType.roomTypeId)}?${query}`}
                    aria-label={`Xem chi tiết phòng ${room.roomNumber}`}
                  >
                    Chi tiết
                  </Link>
                </li>
              );
            })}
          </ul>
        </fieldset>
      )}
    </div>
  );
}
