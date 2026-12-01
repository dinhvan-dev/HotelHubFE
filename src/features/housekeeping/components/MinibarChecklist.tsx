import React, { useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { formatCurrency } from '../../../utils/formatCurrency';
import { Refrigerator, CheckCheck } from 'lucide-react';
import type { MinibarConsumptionItem } from '../types/housekeeping.types';

export interface MinibarChecklistResult {
  summary: string;
  totalAmount: number;
  items: MinibarConsumptionItem[];
  notes?: string;
}

interface MinibarChecklistProps {
  roomNumber: string;
  onConfirm: (result: MinibarChecklistResult) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

const DEFAULT_PAR_STOCK: Array<{
  id: string;
  name: string;
  parStock: number;
  unitPrice: number;
}> = [
  { id: 'mb-water', name: 'Nước suối Dasani 500ml', parStock: 2, unitPrice: 0 },
  { id: 'mb-coca', name: 'Lon Coca-Cola 330ml', parStock: 2, unitPrice: 20000 },
  { id: 'mb-beer', name: 'Bia Tiger lon 330ml', parStock: 2, unitPrice: 35000 },
  { id: 'mb-snack', name: 'Bim bim khoai tây Lay’s', parStock: 1, unitPrice: 25000 },
  { id: 'mb-nuts', name: 'Hạt điều rang muối 50g', parStock: 1, unitPrice: 40000 },
];

export const MinibarChecklist: React.FC<MinibarChecklistProps> = ({
  roomNumber,
  onConfirm,
  onCancel,
  isLoading,
}) => {
  // Trạng thái số lượng còn lại trong tủ lạnh của từng món (Mặc định bằng định mức chuẩn = chưa dùng món nào)
  const [remainings, setRemainings] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    DEFAULT_PAR_STOCK.forEach((item) => {
      init[item.id] = item.parStock;
    });
    return init;
  });

  const [notes, setNotes] = useState('');

  const handleRemainingChange = (id: string, parStock: number, val: number) => {
    const sanitized = Math.max(0, Math.min(parStock, val));
    setRemainings((prev) => ({ ...prev, [id]: sanitized }));
  };

  // Tính toán số lượng tiêu thụ và thành tiền
  const consumptionItems: MinibarConsumptionItem[] = DEFAULT_PAR_STOCK.map((item) => {
    const remaining = remainings[item.id] ?? item.parStock;
    const consumed = Math.max(0, item.parStock - remaining);
    const amount = consumed * item.unitPrice;
    return {
      id: item.id,
      name: item.name,
      parStock: item.parStock,
      remaining,
      consumed,
      unitPrice: item.unitPrice,
      amount,
    };
  });

  const usedItems = consumptionItems.filter((i) => i.consumed > 0);
  const totalAmount = usedItems.reduce((sum, i) => sum + i.amount, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const summary =
      usedItems.length > 0
        ? usedItems.map((u) => `${u.name} x${u.consumed}`).join(', ')
        : 'Không sử dụng đồ minibar';

    onConfirm({
      summary,
      totalAmount,
      items: usedItems,
      notes: notes.trim() || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 animate-fadeIn">
      {/* 1. Tiêu đề & Hướng dẫn kiểm đếm */}
      <div className="flex items-start justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
            <Refrigerator className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-extrabold text-base text-slate-800">
              Kiểm Kê Minibar - Phòng {roomNumber}
            </h4>
            <p className="text-xs text-slate-400">
              Chỉ cần kiểm đếm số lượng còn lại trong tủ, hệ thống sẽ tự tính tiền tiêu thụ
            </p>
          </div>
        </div>

        <span className="text-xs font-mono font-bold px-2.5 py-1 bg-slate-100 text-slate-700 rounded-lg">
          Par Stock
        </span>
      </div>

      {/* 2. Danh sách đồ uống theo định mức */}
      <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
        {consumptionItems.map((item) => {
          return (
            <div
              key={item.id}
              className={`p-3 rounded-2xl border transition-all ${
                item.consumed > 0
                  ? 'bg-amber-50/70 border-amber-300'
                  : 'bg-white border-slate-200/80 hover:border-slate-300'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-800">{item.name}</span>
                    {item.unitPrice === 0 ? (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                        Miễn phí
                      </span>
                    ) : (
                      <span className="text-xs font-semibold text-slate-500">
                        {formatCurrency(item.unitPrice)}
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-400 block mt-0.5">
                    Định mức chuẩn: {item.parStock} món
                  </span>
                </div>

                {/* Bộ điều khiển số lượng còn lại trong tủ */}
                <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-medium text-slate-500 mr-1">Còn lại:</span>
                    <button
                      type="button"
                      onClick={() => handleRemainingChange(item.id, item.parStock, item.remaining - 1)}
                      className="w-7 h-7 rounded-lg bg-slate-100 font-black text-slate-700 hover:bg-slate-200 transition-colors flex items-center justify-center text-sm"
                    >
                      -
                    </button>
                    <span className="w-7 text-center font-bold text-sm text-slate-900">
                      {item.remaining}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemainingChange(item.id, item.parStock, item.remaining + 1)}
                      className="w-7 h-7 rounded-lg bg-slate-100 font-black text-slate-700 hover:bg-slate-200 transition-colors flex items-center justify-center text-sm"
                    >
                      +
                    </button>
                  </div>

                  {/* Hiển thị số lượng tiêu thụ */}
                  <div className="w-24 text-right">
                    {item.consumed > 0 ? (
                      <div>
                        <span className="text-xs font-bold text-amber-700 block">
                          Dùng {item.consumed}
                        </span>
                        <span className="text-[11px] font-extrabold text-amber-900">
                          +{formatCurrency(item.amount)}
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400 italic">Đủ định mức</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 3. Tổng chi phí Minibar phát sinh */}
      <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between">
        <div>
          <span className="text-xs font-semibold text-slate-500 block">Tổng tiền Minibar phát sinh:</span>
          <span className="text-base sm:text-lg font-black text-blue-700">
            {formatCurrency(totalAmount)}
          </span>
        </div>

        <div className="text-right">
          <span className="text-xs font-medium text-slate-600">
            Đã tiêu thụ: <strong>{usedItems.length} loại món</strong>
          </span>
        </div>
      </div>

      {/* 4. Ghi chú vật dụng hoặc hỏng hóc */}
      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">
          Ghi chú buồng phòng / Vệ sinh bổ sung:
        </label>
        <textarea
          rows={2}
          className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 focus:bg-white transition-colors"
          placeholder="VD: Khách làm ố khăn tắm, đã bổ sung thêm dầu gội..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      {/* 5. Nút bấm xác nhận */}
      <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={isLoading}>
          Hủy bỏ
        </Button>
        <Button type="submit" variant="primary" isLoading={isLoading} className="font-bold">
          <CheckCheck className="w-4 h-4 mr-1.5" /> Hoàn Tất Dọn Phòng
        </Button>
      </div>
    </form>
  );
};
