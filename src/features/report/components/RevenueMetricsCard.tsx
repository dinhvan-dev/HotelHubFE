import React from 'react';
import { formatCurrency } from '../../../utils/formatCurrency';
import { TrendingUp, DollarSign, Percent, Bed, ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface RevenueMetricsCardProps {
  totalRevenue: number;
  occupancyRate: number;
  adr: number;
  revPar: number;
  revenueGrowth?: number | null;
  occupancyGrowth?: number | null;
}

export const RevenueMetricsCard: React.FC<RevenueMetricsCardProps> = ({
  totalRevenue,
  occupancyRate,
  adr,
  revPar,
  revenueGrowth,
  occupancyGrowth,
}) => {
  // Phòng thủ triệt để ngoại lệ chia cho 0 và NaN
  const safeRevenue = isNaN(totalRevenue) ? 0 : Math.max(0, totalRevenue);
  const safeOccupancy = isNaN(occupancyRate) ? 0 : Math.min(100, Math.max(0, occupancyRate));
  const safeADR = isNaN(adr) ? 0 : Math.max(0, adr);
  const safeRevPAR = isNaN(revPar) ? 0 : Math.max(0, revPar);

  const cards: Array<{
    title: string;
    value: string;
    subtext: string;
    growth?: number | null;
    icon: typeof DollarSign;
    color: string;
  }> = [
    {
      title: 'Tổng Doanh Thu',
      value: formatCurrency(safeRevenue),
      subtext: 'Doanh thu thuần từ phòng & dịch vụ',
      growth: revenueGrowth,
      icon: DollarSign,
      color: 'bg-blue-50 text-blue-600 border-blue-200',
    },
    {
      title: 'Tỷ Lệ Lấp Đầy (Occupancy)',
      value: `${safeOccupancy.toFixed(1)}%`,
      subtext: 'Công suất phòng đã bán / Phòng sẵn có',
      growth: occupancyGrowth,
      icon: Percent,
      color: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    },
    {
      title: 'Giá Bình Quân Ngày (ADR)',
      value: formatCurrency(safeADR),
      subtext: 'Average Daily Rate (Doanh thu / Phòng bán)',
      icon: TrendingUp,
      color: 'bg-indigo-50 text-indigo-600 border-indigo-200',
    },
    {
      title: 'Doanh Thu Phòng Sẵn Có (RevPAR)',
      value: formatCurrency(safeRevPAR),
      subtext: 'RevPAR = ADR × Occupancy Rate',
      icon: Bed,
      color: 'bg-purple-50 text-purple-600 border-purple-200',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((c, i) => {
        const Icon = c.icon;
        const hasGrowth = c.growth !== undefined && c.growth !== null && !isNaN(c.growth);
        const isPositive = (c.growth ?? 0) >= 0;

        return (
          <div
            key={i}
            className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  {c.title}
                </span>
                <div className={`p-2.5 rounded-xl border ${c.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>

              <div className="text-2xl font-black text-slate-900 tracking-tight">{c.value}</div>
            </div>

            <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-[11px]">
              <span className="text-slate-400 truncate max-w-[170px]" title={c.subtext}>
                {c.subtext}
              </span>

              {hasGrowth && (
                <span
                  className={`inline-flex items-center font-bold px-1.5 py-0.5 rounded-md ${
                    isPositive ? 'text-emerald-700 bg-emerald-50' : 'text-rose-700 bg-rose-50'
                  }`}
                >
                  {isPositive ? (
                    <ArrowUpRight className="w-3 h-3 mr-0.5" />
                  ) : (
                    <ArrowDownRight className="w-3 h-3 mr-0.5" />
                  )}
                  {Math.abs(c.growth ?? 0)}%
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
