import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '../../../components/ui/Button';
import { formatCurrency } from '../../../utils/formatCurrency';
import { housekeepingApi } from '../services/housekeepingApi';
import type { CompleteTaskRequest } from '../types/housekeeping.types';

interface MinibarChecklistProps {
  onConfirm: (result: CompleteTaskRequest) => void;
  onCancel: () => void;
  isLoading: boolean;
}

export function MinibarChecklist({ onConfirm, onCancel, isLoading }: MinibarChecklistProps) {
  const [used, setUsed] = useState<Record<string, number>>({});
  const [notes, setNotes] = useState('');
  const catalog = useQuery({
    queryKey: ['minibarCatalog'],
    queryFn: async () => (await housekeepingApi.getMinibarCatalog()).data,
  });

  if (catalog.isPending) return <p>Đang tải danh mục minibar…</p>;
  if (catalog.isError) {
    return <p role="alert">Không tải được danh mục. <Button onClick={() => void catalog.refetch()}>Thử lại</Button></p>;
  }

  return (
    <form className="space-y-4" onSubmit={event => {
      event.preventDefault();
      const minibarItems = Object.fromEntries(Object.entries(used).filter(([, quantity]) => quantity > 0));
      onConfirm({ minibarItems, notes: notes.trim() || undefined });
    }}>
      <p className="text-sm text-slate-600">Nhập số lượng khách đã dùng. Lễ tân sẽ đối chiếu và ghi vào bảng kê.</p>
      {catalog.data.map(item => (
        <label key={item.code} className="flex items-center justify-between gap-3 border-b border-slate-100 py-2">
          <span className="text-sm font-medium">{item.name} <span className="block text-xs text-slate-500">{formatCurrency(item.unitPrice)}</span></span>
          <input type="number" min={0} max={item.parStock} step={1} required value={used[item.code] ?? 0}
            onChange={event => setUsed({ ...used, [item.code]: Number(event.target.value) })}
            className="w-20 rounded-md border border-slate-300 p-2 text-right" disabled={isLoading} />
        </label>
      ))}
      <label className="block text-sm">
        Ghi chú
        <textarea rows={2} maxLength={500} value={notes} onChange={event => setNotes(event.target.value)}
          className="mt-1 block w-full rounded-md border border-slate-300 p-2" disabled={isLoading} />
      </label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" required /> Đã đối chiếu tất cả các món</label>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>Quay lại</Button>
        <Button type="submit" isLoading={isLoading}>Gửi kết quả cho lễ tân</Button>
      </div>
    </form>
  );
}
