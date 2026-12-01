import React from 'react';
import { Search, Filter, Layers, Flame } from 'lucide-react';

interface TaskFilterBarProps {
  keyword: string;
  onKeywordChange: (val: string) => void;
  selectedFloor: number | 'ALL';
  onFloorChange: (floor: number | 'ALL') => void;
  availableFloors: number[];
  selectedStatus: string;
  onStatusChange: (status: string) => void;
  selectedPriority: string;
  onPriorityChange: (priority: string) => void;
}

export const TaskFilterBar: React.FC<TaskFilterBarProps> = ({
  keyword,
  onKeywordChange,
  selectedFloor,
  onFloorChange,
  availableFloors,
  selectedStatus,
  onStatusChange,
  selectedPriority,
  onPriorityChange,
}) => {
  return (
    <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between">
      {/* 1. Tìm kiếm theo số phòng */}
      <div className="relative w-full md:w-64">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
        <input
          type="text"
          placeholder="Tìm theo số phòng (VD: 302)..."
          className="w-full pl-9 pr-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors"
          value={keyword}
          onChange={(e) => onKeywordChange(e.target.value)}
        />
      </div>

      {/* 2. Bộ lọc kết hợp: Tầng, Trạng thái, Ưu tiên */}
      <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
        {/* Lọc theo Tầng */}
        <div className="flex items-center gap-1.5 flex-1 sm:flex-initial">
          <Layers className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            className="w-full sm:w-32 px-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={selectedFloor}
            onChange={(e) =>
              onFloorChange(e.target.value === 'ALL' ? 'ALL' : Number(e.target.value))
            }
          >
            <option value="ALL">Tất cả tầng</option>
            {availableFloors.map((f) => (
              <option key={f} value={f}>
                Tầng {f}
              </option>
            ))}
          </select>
        </div>

        {/* Lọc theo Trạng thái */}
        <div className="flex items-center gap-1.5 flex-1 sm:flex-initial">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            className="w-full sm:w-36 px-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={selectedStatus}
            onChange={(e) => onStatusChange(e.target.value)}
          >
            <option value="ALL">Tất cả trạng thái</option>
            <option value="PENDING">Chờ thực hiện</option>
            <option value="IN_PROGRESS">Đang dọn dẹp</option>
            <option value="COMPLETED">Đã hoàn tất</option>
          </select>
        </div>

        {/* Lọc theo Ưu tiên */}
        <div className="flex items-center gap-1.5 flex-1 sm:flex-initial">
          <Flame className="w-4 h-4 text-rose-500 shrink-0" />
          <select
            className="w-full sm:w-36 px-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500"
            value={selectedPriority}
            onChange={(e) => onPriorityChange(e.target.value)}
          >
            <option value="ALL">Tất cả ưu tiên</option>
            <option value="URGENT">Khẩn cấp (Rush room)</option>
            <option value="HIGH">Ưu tiên cao</option>
            <option value="NORMAL">Bình thường</option>
          </select>
        </div>
      </div>
    </div>
  );
};
