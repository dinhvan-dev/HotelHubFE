import { useState, type FormEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { MapPin, Plus } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Modal } from '../../../components/ui/Modal';
import { Select } from '../../../components/ui/Select';
import { getErrorMessage } from '../../../utils/errorHandler';
import { propertyApi } from '../services/propertyApi';
import type { ResortZone, ResortZoneKind } from '../types/room.types';
import { useResortZones } from '../useResortZones';

const zoneKindLabels: Record<ResortZoneKind, string> = {
  BUILDING: 'Tòa nhà · Bắt buộc số tầng',
  STANDALONE: 'Khu có căn độc lập · Tầng tùy chọn',
};

export function ResortZonesPanel() {
  const zones = useResortZones();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<ResortZone | null | undefined>(undefined);
  const [name, setName] = useState('');
  const [kind, setKind] = useState<ResortZoneKind>('BUILDING');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function open(zone: ResortZone | null) {
    setName(zone?.name ?? '');
    setKind(zone?.kind ?? 'BUILDING');
    setError('');
    setEditing(zone);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || !name.trim()) return;

    setSaving(true);
    setError('');
    try {
      const response = editing
        ? await propertyApi.renameResortZone(editing.id, name.trim())
        : await propertyApi.createResortZone({ name: name.trim(), kind });
      if (!response.success) throw new Error(response.message);

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['resortZones'] }),
        queryClient.invalidateQueries({ queryKey: ['managedRooms'] }),
        queryClient.invalidateQueries({ queryKey: ['adminRoomsFloorPlan'] }),
        queryClient.invalidateQueries({ queryKey: ['floorPlan'] }),
      ]);
      setEditing(undefined);
    } catch (failure) {
      setError(getErrorMessage(failure, 'Không lưu được phân khu.'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <MapPin className="h-5 w-5 text-blue-600" /> Phân khu lưu trú
        </h2>
        <Button type="button" variant="primary" onClick={() => open(null)}>
          <Plus className="mr-1.5 h-4 w-4" /> Thêm phân khu
        </Button>
      </div>

      {zones.isPending && <p role="status" className="text-sm text-slate-600">Đang tải phân khu…</p>}
      {zones.isError && (
        <div className="flex flex-wrap items-center gap-2">
          <p role="alert" className="text-sm text-rose-700">Không tải được phân khu.</p>
          <Button variant="secondary" size="sm" onClick={() => void zones.refetch()}>Thử lại</Button>
        </div>
      )}
      {zones.data && (
        <ul className="divide-y divide-slate-100">
          {zones.data.map((zone) => (
            <li key={zone.id} className="flex items-center justify-between gap-3 py-3">
              <div>
                <p className="font-semibold text-slate-900">{zone.name}</p>
                <p className="text-sm text-slate-600">{zoneKindLabels[zone.kind]}</p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-label={`Đổi tên ${zone.name}`}
                onClick={() => open(zone)}
              >
                Đổi tên
              </Button>
            </li>
          ))}
        </ul>
      )}

      <Modal
        isOpen={editing !== undefined}
        onClose={() => { if (!saving) setEditing(undefined); }}
        title={editing ? 'Đổi tên phân khu' : 'Thêm phân khu'}
        maxWidth="md"
      >
        <form onSubmit={save} className="space-y-4">
          <Input
            label="Tên phân khu"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={100}
            required
          />
          {!editing && (
            <Select
              label="Loại phân khu"
              value={kind}
              options={Object.entries(zoneKindLabels).map(([value, label]) => ({ value, label }))}
              onChange={(event) => setKind(event.target.value as ResortZoneKind)}
            />
          )}
          {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" disabled={saving} onClick={() => setEditing(undefined)}>
              Hủy
            </Button>
            <Button type="submit" variant="primary" isLoading={saving} disabled={!name.trim()}>
              {editing ? 'Lưu tên' : 'Tạo phân khu'}
            </Button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
