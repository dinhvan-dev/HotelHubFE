import { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Button } from '../../../components/ui/Button';

interface CategoryOption { id: string; name: string }

export function BookingFilters({ categories, selected, onApply, descending, onSort }: {
  categories: CategoryOption[];
  selected: string[];
  onApply: (items: string[]) => void;
  descending: boolean;
  onSort: (descending: boolean) => void;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState<string[]>([]);
  const all = categories.length > 0 && categories.every((item) => pending.includes(item.id));

  return (
    <div className="booking-filters">
      <div className="booking-filters__bar">
        {categories.length > 0 && <button type="button" className="booking-filter-control" aria-controls={id} aria-expanded={open} onClick={() => {
          if (!open) setPending(selected);
          setOpen(!open);
        }}>Hạng phòng{selected.length > 0 ? ` (${selected.length})` : ''}<ChevronDown size={17} aria-hidden="true" /></button>}
        <label className="booking-filter-control booking-filter-sort">
          <span className="sr-only">Sắp xếp theo giá</span>
          <select value={descending ? 'high' : 'low'} onChange={(event) => onSort(event.target.value === 'high')}>
            <option value="low">Giá: Thấp đến cao</option><option value="high">Giá: Cao đến thấp</option>
          </select>
        </label>
      </div>
      <div className="booking-panel booking-filter-panel" id={id} hidden={!open || categories.length === 0}>
        <div className="booking-filter-panel__head">
          <p>Để trống để xem tất cả hạng phòng.</p>
          <label className="booking-choice"><input type="checkbox" checked={all} ref={(element) => { if (element) element.indeterminate = !all && pending.length > 0; }} onChange={() => setPending(all ? [] : categories.map((item) => item.id))} /> Chọn tất cả</label>
        </div>
        <div className="booking-form-grid">
          {categories.map(({ id: categoryId, name }) => <label className="booking-choice" key={categoryId}>
            <input type="checkbox" checked={pending.includes(categoryId)} onChange={(event) => setPending(event.target.checked ? [...pending, categoryId] : pending.filter((value) => value !== categoryId))} />{name}
          </label>)}
        </div>
        <div className="booking-filter-panel__actions">
          <Button type="button" variant="outline" onClick={() => setPending([])}>Thiết lập lại</Button>
          <Button type="button" onClick={() => { onApply(all ? [] : pending); setOpen(false); document.getElementById(id)?.closest('.booking-filters')?.querySelector('button')?.focus(); }}>Áp dụng</Button>
        </div>
      </div>
    </div>
  );
}
