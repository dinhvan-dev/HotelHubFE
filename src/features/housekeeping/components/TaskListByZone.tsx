import React, { useMemo, useState, useEffect } from 'react';
import { TaskDetails } from './TaskDetails';
import type { HousekeepingTaskResponse } from '../types/housekeeping.types';
import { UpdateStatusBtn } from './UpdateStatusBtn';
import { Sparkles, Clock, User, Flame, AlertTriangle, MapPin } from 'lucide-react';
import { formatDate } from '../../../utils/formatDate';
import { usePermission } from '../../../hooks/usePermission';
import { TASK_TYPE_LABELS } from '../constants/housekeepingConstants';
import { groupByResortZone } from '../../property/resortZoneGroups';
import { lodgingKindLabel } from '../../property/constants/lodging';
import { formatRoomFloor } from '../../../constants/roomView';

interface TaskListByZoneProps {
  tasks: HousekeepingTaskResponse[];
  onStartCleaning: (task: HousekeepingTaskResponse) => void;
  onCompleteCleaning: (task: HousekeepingTaskResponse) => void;
  isLoading?: boolean;
}

const PRIORITY_ORDER: Record<string, number> = {
  URGENT: 1,
  HIGH: 2,
  NORMAL: 3,
  LOW: 4,
};

export const TaskListByZone: React.FC<TaskListByZoneProps> = ({
  tasks,
  onStartCleaning,
  onCompleteCleaning,
  isLoading,
}) => {
  const { user, canCleanRooms } = usePermission();
  const groupedTasks = useMemo(() => {
    const groups = groupByResortZone(tasks);
    const statusScore = (status?: string) => (status === 'IN_PROGRESS' ? 1 : status === 'PENDING' ? 2 : 3);
    for (const { entries } of groups) {
      entries.sort((a, b) => {
        const priority = (PRIORITY_ORDER[a.taskPriority || 'NORMAL'] ?? 3)
          - (PRIORITY_ORDER[b.taskPriority || 'NORMAL'] ?? 3);
        return priority || statusScore(a.taskStatus || a.status) - statusScore(b.taskStatus || b.status);
      });
    }
    return groups;
  }, [tasks]);

  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);

  // Tính số phút dọn dẹp đã trôi qua
  const calculateElapsedMinutes = (startTimeStr?: string): number => {
    if (!startTimeStr) return 0;
    const start = new Date(startTimeStr).getTime();
    if (isNaN(start)) return 0;
    return Math.max(0, Math.floor((nowMs - start) / (1000 * 60)));
  };

  if (tasks.length === 0) {
    return (
      <div className="bg-white p-12 rounded-3xl text-center border border-slate-200/90 shadow-sm space-y-3">
        <Sparkles className="w-12 h-12 text-slate-300 mx-auto" />
        <h4 className="font-extrabold text-slate-700 text-lg">Không Có Công Việc Buồng Phòng Nào</h4>
        <p className="text-slate-400 text-sm max-w-sm mx-auto">
          Không có công việc gắn với phòng phù hợp với bộ lọc hiện tại.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {groupedTasks.map(({ zoneId, zoneName, entries }) => {
        const pending = entries.filter((t) => (t.taskStatus || t.status) === 'PENDING').length;
        const inProgress = entries.filter((t) => (t.taskStatus || t.status) === 'IN_PROGRESS').length;
        const completed = entries.filter((t) => (t.taskStatus || t.status) === 'COMPLETED').length;

        return (
          <section
            key={zoneId}
            aria-label={zoneName}
            className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden animate-fadeIn"
          >
            <div className="p-4 sm:p-5 bg-slate-50/90 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <MapPin className="size-5 text-blue-600" aria-hidden="true" />
                <div>
                  <h3 className="font-black text-slate-900 text-base sm:text-lg">
                    {zoneName}
                  </h3>
                  <span className="text-xs text-slate-500 font-medium">
                    {entries.length} công việc
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                {pending > 0 && (
                  <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                    Chờ làm {pending}
                  </span>
                )}
                {inProgress > 0 && (
                  <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                    Đang làm {inProgress}
                  </span>
                )}
                {completed > 0 && (
                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Đã xong {completed}
                  </span>
                )}
              </div>
            </div>

            <div className="divide-y divide-slate-100 p-3 sm:p-4 space-y-2">
              {entries.map((task) => {
                const id = task.taskId || task.id || '';
                const status = task.taskStatus || task.status || 'PENDING';
                const staffName = task.assignedStaffName || task.assignedToName;
                const active = status === 'PENDING' || status === 'IN_PROGRESS';
                const isUrgent = active && task.taskPriority === 'URGENT';
                const isHigh = active && task.taskPriority === 'HIGH';
                const assignedToSomeoneElse = task.assignedStaffId && task.assignedStaffId !== user?.id;
                const readOnlyReason = !id || !task.roomNumber ? 'Thiếu thông tin công việc'
                  : !canCleanRooms ? 'Chỉ theo dõi'
                    : assignedToSomeoneElse ? 'Đã giao cho nhân viên khác' : undefined;
                const elapsedMins = status === 'IN_PROGRESS' ? calculateElapsedMinutes(task.startTime) : 0;
                const isOverdue = elapsedMins > 45;

                return (
                  <div
                    key={id}
                    className={`p-4 rounded-2xl transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 border ${
                      isUrgent
                        ? 'bg-rose-50/70 border-rose-300 shadow-sm'
                        : status === 'IN_PROGRESS'
                        ? 'bg-blue-50/40 border-blue-200'
                        : 'bg-white hover:bg-slate-50/80 border-slate-100'
                    }`}
                  >
                    {/* Cột trái: Số phòng, Mã ưu tiên, Thông tin phòng */}
                    <div className="flex items-start gap-3.5 flex-1 min-w-0">
                      <div className="relative shrink-0">
                        <span
                          className={`w-14 h-14 rounded-2xl font-black text-lg flex items-center justify-center shadow-sm ${
                            isUrgent
                              ? 'bg-rose-600 text-white'
                              : status === 'IN_PROGRESS'
                              ? 'bg-blue-600 text-white animate-pulse'
                              : status === 'COMPLETED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-100 text-slate-800'
                          }`}
                        >
                          {task.roomNumber ?? '—'}
                        </span>

                        {isUrgent && (
                          <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-500 text-white flex items-center justify-center shadow-sm">
                            <Flame className="w-3 h-3 fill-current" />
                          </span>
                        )}
                      </div>

                      <div className="space-y-1.5 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="font-black text-slate-900 text-base">
                            {task.roomNumber ? `${lodgingKindLabel(task.lodgingKind)} ${task.roomNumber}` : 'Phòng không còn trong danh mục'}
                          </h4>
                          {task.floor != null && (
                            <span className="text-xs font-semibold text-slate-600">{formatRoomFloor(task.floor)}</span>
                          )}

                          {task.roomTypeName && (
                            <span className="text-xs text-slate-600 font-semibold bg-slate-100 px-2 py-0.5 rounded-md">
                              {task.roomTypeName}
                            </span>
                          )}

                          {isUrgent && (
                            <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-300 flex items-center gap-1 shadow-2xs">
                              <Flame className="w-3 h-3 fill-current" /> ƯU TIÊN GẤP (RUSH)
                            </span>
                          )}

                          {isHigh && (
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                              Ưu tiên cao
                            </span>
                          )}

                          {task.taskType && (
                            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                              {TASK_TYPE_LABELS[task.taskType]}
                            </span>
                          )}
                        </div>

                        {/* Thông tin thời gian và người phụ trách */}
                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            Giao: {formatDate(task.createdAt)}
                          </span>

                          {staffName && (
                            <span className="flex items-center gap-1 text-slate-700 font-bold">
                              <User className="w-3.5 h-3.5 text-blue-600" />
                              {staffName}
                            </span>
                          )}

                          {/* Bộ đếm thời gian dọn thực tế (SLA) */}
                          {status === 'IN_PROGRESS' && (
                            <span
                              className={`flex items-center gap-1 font-black ${
                                isOverdue
                                  ? 'text-rose-600 animate-pulse'
                                  : elapsedMins > 30
                                  ? 'text-amber-600'
                                  : 'text-blue-600'
                              }`}
                            >
                              {isOverdue && <AlertTriangle className="w-3.5 h-3.5" />}
                              Đã dọn: {elapsedMins} phút {isOverdue ? '(Quá SLA 45p!)' : ''}
                            </span>
                          )}
                        </div>

                        {/* Ghi chú hoặc chi tiết */}
                        {task.notes && (
                          <div className="text-xs text-amber-900 bg-amber-50/90 border border-amber-200/80 px-3 py-1.5 rounded-xl font-medium mt-1">
                            <strong>Ghi chú:</strong> {task.notes}
                          </div>
                        )}

                        {task.completionNotes && (
                          <div className="text-xs text-emerald-900 bg-emerald-50 border border-emerald-200/80 px-3 py-1.5 rounded-xl font-medium mt-1">
                            <strong>Kết quả:</strong> {task.completionNotes}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Cột phải / Nút thao tác (full width trên mobile) */}
                    <div className="shrink-0 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 flex items-center justify-end">
                      <UpdateStatusBtn
                        currentStatus={status}
                        taskType={task.taskType}
                        canClaim={canCleanRooms && !task.assignedStaffId}
                        readOnlyReason={readOnlyReason}
                        onStart={() => onStartCleaning(task)}
                        onComplete={() => onCompleteCleaning(task)}
                        isLoading={isLoading}
                      />
                      <TaskDetails id={id} />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
};
