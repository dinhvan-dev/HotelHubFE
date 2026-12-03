import { useId, useState, type FormEvent } from 'react';
import { DoorOpen } from 'lucide-react';
import type { FloorPreference } from '../types/booking.types';
import type { SelectedRoom } from '../roomSelection';
import { formatRoomViewLabel, ROOM_VIEW_OPTIONS, type RoomViewType } from '../../../constants/roomView';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';
import { isValidCitizenId, isValidEmail, isValidPassport, isValidPhone } from '../../../utils/validationHelper';

export type GuestDetails = {
  idType: 'CITIZEN_ID' | 'PASSPORT';
  idNumber: string;
  fullName: string;
  phoneNumber: string;
  email: string;
  specialRequests: string;
};

interface Preferences {
  floorPreference: FloorPreference;
  viewPreference?: RoomViewType;
  preferQuietRoom: boolean;
  preferAdjacentRooms: boolean;
}

export function BookingCustomerForm({
  guest,
  onChange,
  requireId,
  showId,
  roomCount,
  selectedRooms,
  preferences,
  onPreferences,
  onContinue,
}: {
  guest: GuestDetails;
  onChange: (changes: Partial<GuestDetails>) => void;
  requireId: boolean;
  showId: boolean;
  roomCount: number;
  selectedRooms: SelectedRoom[];
  preferences: Preferences;
  onPreferences: (changes: Partial<Preferences>) => void;
  onContinue: () => void;
}) {
  const id = useId();
  const [errors, setErrors] = useState<Partial<Record<keyof GuestDetails, string>>>({});
  const allRoomsPreAssigned =
    selectedRooms.length > 0 && selectedRooms.every((room) => Boolean(room.roomId));

  function change<K extends keyof GuestDetails>(field: K, value: GuestDetails[K]) {
    setErrors((previous) => ({ ...previous, [field]: undefined, ...(field === 'idType' && { idNumber: undefined }) }));
    onChange({ [field]: value });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: typeof errors = {};
    const trimmedId = guest.idNumber.trim();
    if (!guest.fullName.trim()) next.fullName = 'Vui lòng nhập họ và tên người nhận phòng.';
    if (!isValidPhone(guest.phoneNumber.trim())) next.phoneNumber = 'Vui lòng nhập số điện thoại hợp lệ.';
    if (guest.email.trim() && !isValidEmail(guest.email.trim())) next.email = 'Địa chỉ email không đúng định dạng.';
    if (requireId && !trimmedId) next.idNumber = 'Vui lòng nhập giấy tờ cho lần đặt phòng đầu tiên.';
    if (showId && trimmedId) {
      if (guest.idType === 'CITIZEN_ID' && !isValidCitizenId(trimmedId)) next.idNumber = 'Số CCCD phải gồm 12 chữ số.';
      if (guest.idType === 'PASSPORT' && !isValidPassport(trimmedId)) next.idNumber = 'Số hộ chiếu không đúng định dạng.';
    }
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first) { document.getElementById(`${id}-${first}`)?.focus(); return; }
    onContinue();
  }

  return (
    <form className="booking-panel booking-customer-form" onSubmit={submit} noValidate>
      <h1 tabIndex={-1} id="checkout-heading">Thông tin khách hàng</h1>
      <Input id={`${id}-fullName`} label="Họ và tên" autoComplete="name" required value={guest.fullName} error={errors.fullName} onChange={(event) => change('fullName', event.target.value)} />
      <div className="booking-form-grid">
        <Input id={`${id}-phoneNumber`} label="Số điện thoại" type="tel" autoComplete="tel" required value={guest.phoneNumber} error={errors.phoneNumber} onChange={(event) => change('phoneNumber', event.target.value)} />
        <Input id={`${id}-email`} label="Email" type="email" autoComplete="email" value={guest.email} error={errors.email} onChange={(event) => change('email', event.target.value)} />
      </div>
      {showId && <div className="booking-form-grid">
        <label>Loại giấy tờ<select value={guest.idType} onChange={(event) => change('idType', event.target.value as GuestDetails['idType'])}>
          <option value="CITIZEN_ID">Căn cước công dân</option><option value="PASSPORT">Hộ chiếu</option>
        </select></label>
        <Input id={`${id}-idNumber`} label={guest.idType === 'CITIZEN_ID' ? 'Số căn cước' : 'Số hộ chiếu'} required={requireId} value={guest.idNumber} error={errors.idNumber} maxLength={20} onChange={(event) => change('idNumber', event.target.value)} />
      </div>}

      {allRoomsPreAssigned ? (
        <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)]/80 p-3.5 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
            <DoorOpen size={15} className="text-[var(--color-primary)]" aria-hidden="true" />
            Số phòng bạn đã chọn
          </div>
          <ul className="flex flex-wrap gap-2">
            {selectedRooms.map((room) => {
              const viewLabel = formatRoomViewLabel(room.roomViewType);
              return (
                <li
                  key={room.selectionId}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[var(--border-color)] text-xs text-slate-800"
                >
                  <span className="font-mono font-bold text-[var(--color-primary-hover)]">
                    Phòng {room.roomNumber}
                  </span>
                  <span className="text-slate-500">
                    · {room.roomTypeName}
                    {room.roomFloor != null ? ` · Tầng ${room.roomFloor}` : ''}
                    {viewLabel ? ` · ${viewLabel}` : ''}
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="text-xs text-slate-500">
            Bạn đã chọn trực tiếp số phòng cụ thể nên không cần chọn thêm tầng hay hướng nhìn ưu tiên.
          </p>
        </div>
      ) : (
        <fieldset className="booking-preferences">
          <legend>Yêu cầu xếp phòng (cho phòng chưa chọn số)</legend>
          <div className="booking-form-grid">
            <label>Tầng ưu tiên<select value={preferences.floorPreference} onChange={(event) => onPreferences({ floorPreference: event.target.value as FloorPreference })}>
              <option value="ANY">Tầng bất kỳ</option><option value="HIGH">Tầng cao</option><option value="LOW">Tầng thấp</option>
            </select></label>
            <label>Hướng nhìn ưu tiên (View)<select value={preferences.viewPreference ?? ''} onChange={(event) => onPreferences({ viewPreference: (event.target.value || undefined) as RoomViewType | undefined })}>
              <option value="">Không yêu cầu (Bất kỳ)</option>
              {ROOM_VIEW_OPTIONS.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select></label>
          </div>
          <label className="booking-choice"><input type="checkbox" checked={preferences.preferQuietRoom} onChange={(event) => onPreferences({ preferQuietRoom: event.target.checked })} /> Ưu tiên phòng yên tĩnh</label>
          <label className="booking-choice"><input type="checkbox" disabled={roomCount < 2} checked={roomCount >= 2 && preferences.preferAdjacentRooms} onChange={(event) => onPreferences({ preferAdjacentRooms: event.target.checked })} /> Phòng gần nhau (từ 2 phòng)</label>
        </fieldset>
      )}

      <label>Ghi chú thêm<textarea rows={3} placeholder="Ví dụ: Giờ dự kiến đến nhận phòng, yêu cầu thêm gối, hỗ trợ đón sân bay..." value={guest.specialRequests} onChange={(event) => change('specialRequests', event.target.value)} /></label>
      <Button type="submit" className="booking-action">Tiếp tục</Button>
    </form>
  );
}
