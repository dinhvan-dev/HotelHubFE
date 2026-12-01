import React, { useState } from 'react';
import type { DailyReportItem } from '../types/report.types';
import { formatCurrency } from '../../../utils/formatCurrency';
import { BarChart3, Calendar } from 'lucide-react';

interface OccupancyChartProps {
  data: DailyReportItem[];
}

export const OccupancyChart: React.FC<OccupancyChartProps> = ({ data }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (!data || data.length === 0) {
    return (
      <div className="bg-white p-10 rounded-3xl border border-slate-200 text-center shadow-xs">
        <BarChart3 className="w-10 h-10 text-slate-300 mx-auto mb-2" />
        <h4 className="font-bold text-slate-700 text-sm">Chưa có dữ liệu thống kê chuỗi ngày</h4>
        <p className="text-xs text-slate-400 mt-1">
          Dữ liệu doanh thu và công suất phòng sẽ được cập nhật tự động khi có giao dịch.
        </p>
      </div>
    );
  }

  // Tìm giá trị max để scale chiều cao cột
  const maxRevenue = Math.max(...data.map((d) => d.revenue), 10000000);

  // Kích thước SVG
  const svgWidth = 700;
  const svgHeight = 220;
  const paddingBottom = 30;
  const paddingTop = 20;
  const plotHeight = svgHeight - paddingBottom - paddingTop;
  const barWidth = Math.max(16, Math.min(48, Math.floor(svgWidth / (data.length * 2.2))));
  const stepX = svgWidth / data.length;

  // Tọa độ các điểm đường biểu diễn Occupancy Rate (0 -> 100%)
  const linePoints = data.map((item, idx) => {
    const x = idx * stepX + stepX / 2;
    const y = paddingTop + plotHeight - (item.occupancyRate / 100) * plotHeight;
    return { x, y, ...item };
  });

  const polylineStr = linePoints.map((p) => `${p.x},${p.y}`).join(' ');

  const activeItem = hoveredIdx !== null ? data[hoveredIdx] : null;

  return (
    <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-4">
      {/* Header Biểu đồ & Chú thích */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div>
          <h3 className="font-black text-base text-slate-800 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-600" />
            <span>Biểu Đồ Doanh Thu & Công Suất Lấp Đầy</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Tương quan giữa Doanh thu phòng (Cột) và Tỷ lệ lấp đầy phòng (Đường)
          </p>
        </div>

        {/* Chú giải màu sắc */}
        <div className="flex items-center gap-4 text-xs font-semibold text-slate-600">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-md bg-blue-600" />
            <span>Doanh thu (VND)</span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span>Công suất (%)</span>
          </div>
        </div>
      </div>

      {/* Tooltip khi hover */}
      <div className="h-9 flex items-center justify-between px-3 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-700">
        {activeItem ? (
          <>
            <span className="font-bold flex items-center gap-1 text-slate-900">
              <Calendar className="w-3.5 h-3.5 text-blue-600" />
              Ngày {activeItem.date}:
            </span>
            <div className="flex items-center gap-3">
              <span>
                Doanh thu: <strong className="text-blue-700 font-bold">{formatCurrency(activeItem.revenue)}</strong>
              </span>
              <span>
                Công suất: <strong className="text-emerald-700 font-bold">{activeItem.occupancyRate}%</strong>
              </span>
            </div>
          </>
        ) : (
          <span className="text-slate-400 text-[11px] italic">
            Rê chuột vào từng cột mốc ngày để xem chi tiết doanh thu và công suất phòng.
          </span>
        )}
      </div>

      {/* Vùng vẽ biểu đồ SVG tự co giãn */}
      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full h-56 sm:h-64 select-none overflow-visible"
        >
          {/* Lưới ngang (Grid lines) */}
          {[0, 25, 50, 75, 100].map((percent) => {
            const y = paddingTop + plotHeight - (percent / 100) * plotHeight;
            return (
              <g key={percent}>
                <line
                  x1={0}
                  y1={y}
                  x2={svgWidth}
                  y2={y}
                  stroke="#f1f5f9"
                  strokeWidth={1}
                  strokeDasharray="4 4"
                />
                <text
                  x={svgWidth - 4}
                  y={y - 3}
                  textAnchor="end"
                  fontSize={9}
                  fill="#94a3b8"
                  fontWeight="600"
                >
                  {percent}%
                </text>
              </g>
            );
          })}

          {/* Vẽ các cột Doanh thu */}
          {data.map((item, idx) => {
            const barHeight = Math.max(4, (item.revenue / maxRevenue) * plotHeight);
            const x = idx * stepX + (stepX - barWidth) / 2;
            const y = paddingTop + plotHeight - barHeight;
            const isHovered = hoveredIdx === idx;

            return (
              <g
                key={idx}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="cursor-pointer transition-opacity"
              >
                {/* Cột Bar */}
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barHeight}
                  rx={6}
                  fill={isHovered ? '#1d4ed8' : '#3b82f6'}
                  className="transition-colors duration-200"
                />

                {/* Nhãn ngày phía dưới */}
                <text
                  x={x + barWidth / 2}
                  y={svgHeight - 8}
                  textAnchor="middle"
                  fontSize={10}
                  fontWeight={isHovered ? 'bold' : 'normal'}
                  fill={isHovered ? '#1e293b' : '#64748b'}
                >
                  {item.date}
                </text>
              </g>
            );
          })}

          {/* Đường biểu diễn Occupancy Line */}
          <polyline
            fill="none"
            stroke="#10b981"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polylineStr}
          />

          {/* Các điểm tròn trên đường Occupancy */}
          {linePoints.map((p, idx) => {
            const isHovered = hoveredIdx === idx;
            return (
              <circle
                key={idx}
                cx={p.x}
                cy={p.y}
                r={isHovered ? 6 : 4}
                fill="#ffffff"
                stroke="#10b981"
                strokeWidth={isHovered ? 3 : 2}
                className="transition-all duration-200"
              />
            );
          })}
        </svg>
      </div>
    </div>
  );
};
