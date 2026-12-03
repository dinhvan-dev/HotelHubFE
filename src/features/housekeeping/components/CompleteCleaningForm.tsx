import { useState } from 'react';
import { Button } from '../../../components/ui/Button';
import type { CompleteTaskRequest } from '../types/housekeeping.types';

interface Props {
  inspection: boolean;
  busy: boolean;
  onComplete: (request: CompleteTaskRequest) => void;
  onCancel: () => void;
}

export function CompleteCleaningForm({ inspection, busy, onComplete, onCancel }: Props) {
  const [notes, setNotes] = useState('');
  const [result, setResult] = useState('');

  return <form className="space-y-4" onSubmit={event => {
    event.preventDefault();
    onComplete({ notes: notes.trim() || undefined, inspectionPassed: inspection ? result === 'pass' : undefined });
  }}>
    {inspection && <label className="block text-sm">
      Kết quả kiểm tra
      <select required value={result} onChange={event => setResult(event.target.value)}
        className="mt-1 block w-full rounded-md border border-slate-300 p-2" disabled={busy}>
        <option value="">Chọn kết quả</option>
        <option value="pass">Đạt, có thể bàn giao phòng</option>
        <option value="fail">Cần dọn lại</option>
      </select>
    </label>}
    <label className="block text-sm">
      Ghi chú hoàn tất
      <textarea value={notes} onChange={event => setNotes(event.target.value)} maxLength={500} rows={3}
        className="mt-1 block w-full rounded-md border border-slate-300 p-2" disabled={busy} />
    </label>
    <div className="flex justify-end gap-2">
      <Button type="button" variant="outline" disabled={busy} onClick={onCancel}>Quay lại</Button>
      <Button type="submit" isLoading={busy}>{inspection ? 'Xác nhận kết quả kiểm tra' : 'Xác nhận dọn xong'}</Button>
    </div>
  </form>;
}
