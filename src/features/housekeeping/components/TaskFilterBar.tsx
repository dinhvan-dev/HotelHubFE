import React from 'react';
import { Search, Filter, Layers, Flame } from 'lucide-react';
import { ResortZoneFilter } from '../../property/components/ResortZoneFilter';

interface TaskFilterBarProps {
  zoneId: string;
  onZoneChange: (zoneId: string) => void;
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
  zoneId,
  onZoneChange,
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
    <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
      <div className="w-full sm:w-56">
        <ResortZoneFilter value={zoneId} onChange={onZoneChange} />
      </div>
      {/* 1. Tìm kiếm theo số phòng */}
      <div className="relative w-full sm:w-44 sm:flex-1">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
        <input
          type="text"
          aria-label="Tìm mã phòng hoặc căn"
          placeholder="Mã phòng/căn"
          className="w-full pl-9 pr-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors"
          value={keyword}
          onChange={(e) => onKeywordChange(e.target.value)}
        />
      </div>

      {/* 2. Bộ lọc kết hợp: Tầng, Trạng thái, Ưu tiên */}
      <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
        {/* Lọc theo Tầng */}
        {availableFloors.length > 0 && <div className="flex items-center gap-1.5 flex-1 sm:flex-initial">
          <Layers className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            aria-label="Tầng"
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
        </div>}

        {/* Lọc theo Trạng thái */}
        <div className="flex items-center gap-1.5 flex-1 sm:flex-initial">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            aria-label="Trạng thái công việc"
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
            aria-label="Độ ưu tiên"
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
