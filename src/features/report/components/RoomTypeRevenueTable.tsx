import React from 'react';
import type { RevenueByRoomType } from '../types/report.types';
import { formatCurrency } from '../../../utils/formatCurrency';
import { BedDouble } from 'lucide-react';

interface RoomTypeRevenueTableProps {
  data: RevenueByRoomType[];
  totalHotelRevenue?: number;
}

export const RoomTypeRevenueTable: React.FC<RoomTypeRevenueTableProps> = ({
  data,
  totalHotelRevenue,
}) => {
  const calculatedTotal =
    totalHotelRevenue || data.reduce((sum, item) => sum + item.totalRevenue, 0) || 1;

  // Sắp xếp loại phòng theo doanh thu giảm dần
  const sortedData = [...data].sort((a, b) => b.totalRevenue - a.totalRevenue);

  return (
    <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div>
          <h3 className="font-black text-base text-slate-800 flex items-center gap-2">
            <BedDouble className="w-5 h-5 text-blue-600" />
            <span>Phân Bổ Doanh Thu Theo Hạng Phòng</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Tỷ trọng đóng góp doanh thu và số đêm phòng đã bán theo từng loại phòng
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200 uppercase tracking-wider text-[11px]">
            <tr>
              <th className="p-3">Hạng Phòng</th>
              <th className="p-3 text-center">Số Đêm Đã Bán</th>
              <th className="p-3 text-right">Tổng Doanh Thu</th>
              <th className="p-3 text-right w-44">Tỷ Trọng Doanh Thu</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sortedData.map((item) => {
              const sharePercent = Math.min(
                100,
                Math.round((item.totalRevenue / calculatedTotal) * 100)
              );

              return (
                <tr key={item.roomTypeId || item.roomTypeName} className="hover:bg-slate-50/60">
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      {item.roomTypeCode && (
                        <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                          {item.roomTypeCode}
                        </span>
                      )}
                      <strong className="text-slate-800 font-bold">{item.roomTypeName}</strong>
                    </div>
                  </td>

                  <td className="p-3 text-center font-bold text-slate-700">
                    {item.totalNightsSold} đêm
                  </td>

                  <td className="p-3 text-right font-black text-blue-700 text-sm">
                    {formatCurrency(item.totalRevenue)}
                  </td>

                  <td className="p-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <div className="w-24 bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-blue-600 h-full rounded-full transition-all duration-500"
                          style={{ width: `${sharePercent}%` }}
                        />
                      </div>
                      <span className="font-bold text-slate-700 w-8">{sharePercent}%</span>
                    </div>
                  </td>
                </tr>
              );
            })}

            {sortedData.length === 0 && (
              <tr>
                <td colSpan={4} className="p-8 text-center text-slate-400">
                  Chưa có số liệu phân bổ theo hạng phòng
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
