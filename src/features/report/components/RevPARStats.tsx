import React from 'react';
import { formatCurrency } from '../../../utils/formatCurrency';
import { Sparkles, Bed, HelpCircle } from 'lucide-react';

interface RevPARStatsProps {
  adr: number;
  occupancyRate: number;
  totalRooms: number;
  availableRooms?: number;
}

export const RevPARStats: React.FC<RevPARStatsProps> = ({
  adr,
  occupancyRate,
  totalRooms,
  availableRooms = totalRooms,
}) => {
  // RevPAR = ADR * (Occupancy / 100)
  const safeAdr = isNaN(adr) ? 0 : Math.max(0, adr);
  const safeOcc = isNaN(occupancyRate) ? 0 : Math.min(100, Math.max(0, occupancyRate));
  const revPar = safeAdr * (safeOcc / 100);

  return (
    <div className="bg-[var(--bg-dark)] text-white p-6 rounded-lg space-y-5 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between">
          <span className="text-[11px] text-blue-300 font-bold tracking-wider uppercase flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Chỉ Số Vàng Vận Hành (RevPAR)
          </span>

          <span
            className="text-slate-400 hover:text-white transition-colors cursor-help"
            title="RevPAR phản ánh cả hiệu quả định giá và công suất phòng thực tế"
          >
            <HelpCircle className="w-4 h-4" />
          </span>
        </div>

        <h3 className="text-2xl sm:text-3xl font-black mt-2 tracking-tight text-white">
          {formatCurrency(revPar)}
        </h3>

        <p className="text-xs text-blue-200/80 mt-1.5 font-medium leading-relaxed">
          RevPAR = Giá bán phòng bình quân (ADR) × Tỷ lệ lấp đầy ({safeOcc.toFixed(1)}%)
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/10 text-xs">
        <div className="bg-white/5 p-3 rounded-2xl border border-white/10">
          <span className="text-blue-200/70 block text-[11px] mb-0.5">Phòng khả dụng</span>
          <strong className="text-sm font-extrabold text-white flex items-center gap-1">
            <Bed className="w-3.5 h-3.5 text-blue-300" />
            {availableRooms} / {totalRooms} phòng
          </strong>
        </div>

        <div className="bg-white/5 p-3 rounded-2xl border border-white/10">
          <span className="text-blue-200/70 block text-[11px] mb-0.5">ADR trung bình</span>
          <strong className="text-sm font-extrabold text-white">
            {formatCurrency(safeAdr)}
          </strong>
        </div>
      </div>
    </div>
  );
};
