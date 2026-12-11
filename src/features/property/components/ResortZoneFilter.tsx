import { Select } from '../../../components/ui/Select';
import { useResortZones } from '../useResortZones';

export function ResortZoneFilter({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const zones = useResortZones();

  return (
    <Select
      label="Phân khu lưu trú"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      options={[
        { value: '', label: 'Tất cả phân khu' },
        ...(zones.data ?? []).map((zone) => ({ value: zone.id, label: zone.name })),
      ]}
      disabled={zones.isPending}
      helperText={zones.isError ? 'Chưa tải được danh mục phân khu.' : undefined}
    />
  );
}
