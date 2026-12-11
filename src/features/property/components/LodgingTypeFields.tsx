import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { LODGING_KIND_OPTIONS } from '../constants/lodging';
import type { RoomTypeResponse } from '../types/room.types';

export function LodgingTypeFields({ roomType }: { roomType?: RoomTypeResponse | null }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <Select
        name="lodgingKind"
        label="Hình thức lưu trú"
        defaultValue={roomType?.lodgingKind ?? 'ROOM'}
        options={LODGING_KIND_OPTIONS}
        helperText="Villa và bungalow được đặt nguyên căn."
        required
      />
      <Input
        name="bedroomCount"
        label="Số phòng ngủ"
        type="number"
        min={1}
        step={1}
        defaultValue={roomType?.bedroomCount ?? 1}
        required
      />
    </div>
  );
}

