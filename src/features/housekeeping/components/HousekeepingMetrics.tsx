import React from 'react';
import type { HousekeepingTaskResponse } from '../types/housekeeping.types';
import { Sparkles, Clock, CheckCircle2, Flame, Layers } from 'lucide-react';

interface HousekeepingMetricsProps {
  tasks: HousekeepingTaskResponse[];
}

export const HousekeepingMetrics: React.FC<HousekeepingMetricsProps> = ({ tasks }) => {
  const total = tasks.filter(task => task.taskStatus !== 'CANCELLED').length;
  const pending = tasks.filter((t) => (t.taskStatus || t.status) === 'PENDING').length;
  const inProgress = tasks.filter((t) => (t.taskStatus || t.status) === 'IN_PROGRESS').length;
  const completed = tasks.filter((t) => (t.taskStatus || t.status) === 'COMPLETED').length;
  const urgent = tasks.filter(
    (t) => t.taskPriority === 'URGENT' && (t.taskStatus === 'PENDING' || t.taskStatus === 'IN_PROGRESS')
  ).length;

  const completionRate = total > 0 ? Math.round((completed / total) * 100) : null;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
      {/* 1. Tổng số phòng */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
        <div>
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Tổng Nhiệm Vụ
          </span>
          <span className="text-xl sm:text-2xl font-black text-slate-900 mt-0.5 block">
            {total}
          </span>
          <span className="text-[10px] text-slate-400">công việc trong danh sách</span>
        </div>
        <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
          <Layers className="w-5 h-5" />
        </div>
      </div>

      {/* 2. Phòng chờ dọn */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
        <div>
          <span className="text-[11px] font-bold text-amber-600 uppercase tracking-wider block">
            Chờ Dọn Dẹp
          </span>
          <span className="text-xl sm:text-2xl font-black text-amber-700 mt-0.5 block">
            {pending}
          </span>
          <span className="text-[10px] text-amber-600 font-medium">chưa bắt đầu</span>
        </div>
        <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
          <Clock className="w-5 h-5" />
        </div>
      </div>

      {/* 3. Đang dọn dẹp */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
        <div>
          <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider block">
            Đang Tiến Hành
          </span>
          <span className="text-xl sm:text-2xl font-black text-blue-700 mt-0.5 block">
            {inProgress}
          </span>
          <span className="text-[10px] text-blue-600 font-medium">đang làm vệ sinh</span>
        </div>
        <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
          <Sparkles className="w-5 h-5 animate-pulse" />
        </div>
      </div>

      {/* 4. Đã hoàn thành */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
        <div>
          <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider block">
            Đã Hoàn Tất
          </span>
          <span className="text-xl sm:text-2xl font-black text-emerald-700 mt-0.5 block">
            {completed}
          </span>
          {completionRate !== null && <span className="text-[10px] text-emerald-600 font-bold">Tỷ lệ: {completionRate}%</span>}
        </div>
        <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
          <CheckCircle2 className="w-5 h-5" />
        </div>
      </div>

      {/* 5. Khẩn cấp cần ưu tiên */}
      <div
        className={`p-4 rounded-2xl border shadow-xs flex items-center justify-between col-span-2 sm:col-span-1 ${
          urgent > 0
            ? 'bg-rose-50/90 border-rose-300 text-rose-900 animate-pulse'
            : 'bg-white border-slate-200/80'
        }`}
      >
        <div>
          <span
            className={`text-[11px] font-bold uppercase tracking-wider block ${
              urgent > 0 ? 'text-rose-700' : 'text-slate-400'
            }`}
          >
            Ưu Tiên Gấp
          </span>
          <span
            className={`text-xl sm:text-2xl font-black mt-0.5 block ${
              urgent > 0 ? 'text-rose-700' : 'text-slate-700'
            }`}
          >
            {urgent}
          </span>
          <span className="text-[10px] font-medium opacity-80">
            {urgent > 0 ? 'khách đang đợi sảnh' : 'không có phòng gấp'}
          </span>
        </div>
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
            urgent > 0 ? 'bg-rose-200/70 text-rose-700' : 'bg-slate-100 text-slate-400'
          }`}
        >
          <Flame className="w-5 h-5 fill-current" />
        </div>
      </div>
    </div>
  );
};
