import React from 'react';
import { Search, UserPlus, Crown, ShieldAlert } from 'lucide-react';
import { Button } from '../../../components/ui/Button';

interface GuestFilterBarProps {
  keyword: string;
  onKeywordChange: (val: string) => void;
  selectedFilter: 'ALL' | 'ACTIVE' | 'VIP' | 'BLACKLISTED';
  onFilterChange: (filter: 'ALL' | 'ACTIVE' | 'VIP' | 'BLACKLISTED') => void;
  onAddNewGuest: () => void;
}

export const GuestFilterBar: React.FC<GuestFilterBarProps> = ({
  keyword,
  onKeywordChange,
  selectedFilter,
  onFilterChange,
  onAddNewGuest,
}) => {
  return (
    <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between">
      {/* 1. Tìm kiếm theo tên, SĐT, CCCD */}
      <div className="relative w-full md:w-96">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
        <input
          type="text"
          placeholder="Tìm theo họ tên, số điện thoại hoặc CCCD..."
          className="w-full pl-9 pr-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors"
          value={keyword}
          onChange={(e) => onKeywordChange(e.target.value)}
        />
      </div>

      {/* 2. Bộ lọc trạng thái & Nút Thêm khách hàng mới */}
      <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-end">
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-bold text-slate-600">
          <button
            type="button"
            onClick={() => onFilterChange('ALL')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              selectedFilter === 'ALL'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'hover:text-slate-900'
            }`}
          >
            Tất cả
          </button>

          <button
            type="button"
            onClick={() => onFilterChange('ACTIVE')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              selectedFilter === 'ACTIVE'
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'hover:text-slate-900'
            }`}
          >
            Hợp lệ
          </button>

          <button
            type="button"
            onClick={() => onFilterChange('VIP')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1 transition-all ${
              selectedFilter === 'VIP'
                ? 'bg-white text-amber-700 shadow-xs'
                : 'hover:text-slate-900'
            }`}
          >
            <Crown className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            <span>VIP</span>
          </button>

          <button
            type="button"
            onClick={() => onFilterChange('BLACKLISTED')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1 transition-all ${
              selectedFilter === 'BLACKLISTED'
                ? 'bg-white text-rose-700 shadow-xs'
                : 'hover:text-slate-900'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
            <span>Blacklist</span>
          </button>
        </div>

        <Button variant="primary" size="sm" onClick={onAddNewGuest} className="font-bold">
          <UserPlus className="w-4 h-4 mr-1.5" /> Thêm Khách Hàng
        </Button>
      </div>
    </div>
  );
};
