import React, { useState, useMemo } from 'react';
import { CreateCleaningTask } from '../features/housekeeping/components/CreateCleaningTask';
import { usePermission } from '../hooks/usePermission';
import { useQuery } from '@tanstack/react-query';
import { housekeepingApi } from '../features/housekeeping/services/housekeepingApi';
import { getPendingCheckoutTasks, useHousekeepingTasks } from '../features/housekeeping/hooks/useHousekeepingTasks';
import { TaskListByFloor } from '../features/housekeeping/components/TaskListByFloor';
import { TaskDetails } from '../features/housekeeping/components/TaskDetails';
import { MinibarChecklist } from '../features/housekeeping/components/MinibarChecklist';
import { CompleteCleaningForm } from '../features/housekeeping/components/CompleteCleaningForm';
import { TASK_STATUS_LABELS, TASK_TYPE_LABELS } from '../features/housekeeping/constants/housekeepingConstants';
import type { CompleteTaskRequest, HousekeepingTaskResponse } from '../features/housekeeping/types/housekeeping.types';
import { getErrorMessage } from '../utils/errorHandler';
import { HousekeepingMetrics } from '../features/housekeeping/components/HousekeepingMetrics';
import { TaskFilterBar } from '../features/housekeeping/components/TaskFilterBar';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { useDocumentTitle } from '../hooks';
import { useAuthStore } from '../stores/useAuthStore';
import {
  RefreshCw,
  CheckCircle2,
  Flame,
  BarChart3,
  Layers,
  Sparkles,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Brush,
} from 'lucide-react';

type TaskAction = 'start' | 'complete';

export const HousekeepingPage: React.FC = () => {
  useDocumentTitle('Công Việc Buồng Phòng & Minibar');

  const user = useAuthStore((s) => s.user);
  const { can, isHousekeeper } = usePermission();
  const canDispatch = can('createCleaningTask');
  const staffName = user?.fullName || user?.username || 'Nhân viên';

  const [taskDialog, setTaskDialog] = useState<{ action: TaskAction; task: HousekeepingTaskResponse } | null>(null);
  const activeTask = taskDialog?.task;
  const isStarting = taskDialog?.action === 'start';
  const isClaiming = isHousekeeper && !activeTask?.assignedStaffId;
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [actionError, setActionError] = useState('');
  const [showMetricsMobile, setShowMetricsMobile] = useState(false);

  // Bộ lọc
  const [keyword, setKeyword] = useState('');
  const [selectedFloor, setSelectedFloor] = useState<number | 'ALL'>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [selectedPriority, setSelectedPriority] = useState<string>('ALL');
  const [onlyMine, setOnlyMine] = useState(false);

  const {
    data: tasksRes,
    isLoading,
    isError,
    refetch,
  } = useHousekeepingTasks(user?.id, !isHousekeeper);

  const rawTasks = useMemo(() => tasksRes?.data || [], [tasksRes?.data]);
  const pendingCheckouts = isHousekeeper ? getPendingCheckoutTasks(rawTasks, user?.id) : [];
  const roomTasks = useMemo(() => rawTasks.filter(task => !!task.roomNumber), [rawTasks]);
  const unlinkedTasks = rawTasks.filter(task => !task.roomNumber &&
    (!onlyMine || (!!user?.id && task.assignedStaffId === user.id)));
  const cleaningSummary = useQuery({ queryKey: ['cleaningSummary'], queryFn: async () => {
    const result = await housekeepingApi.getCleaningSummary();
    if (!result.success) throw new Error(result.message);
    return result.data;
  }, refetchInterval: 15000 });

  // Thống kê nhanh
  const totalTasks = roomTasks.length;
  const completedTasks = useMemo(
    () => roomTasks.filter((t) => (t.taskStatus || t.status) === 'COMPLETED').length,
    [roomTasks]
  );
  const inProgressTasks = useMemo(
    () => roomTasks.filter((t) => (t.taskStatus || t.status) === 'IN_PROGRESS').length,
    [roomTasks]
  );
  const pendingTasks = useMemo(
    () => roomTasks.filter((t) => (t.taskStatus || t.status) === 'PENDING').length,
    [roomTasks]
  );

  // Danh sách phòng cần dọn gấp (URGENT) chưa hoàn thành
  const urgentTasks = useMemo(() => {
    return roomTasks.filter(
      (t) =>
        (t.taskPriority === 'URGENT' || t.priority === 'URGENT') &&
        (t.taskStatus === 'PENDING' || t.taskStatus === 'IN_PROGRESS')
    );
  }, [roomTasks]);

  // Lấy danh sách các tầng có sẵn từ dữ liệu
  const availableFloors = useMemo(() => {
    const set = new Set<number>();
    roomTasks.forEach((t) => {
      if (t.floor != null) set.add(t.floor);
    });
    return Array.from(set).sort((a, b) => a - b);
  }, [roomTasks]);

  // Áp dụng bộ lọc
  const filteredTasks = useMemo(() => {
    return roomTasks.filter((t) => {
      if (onlyMine && (!user?.id || t.assignedStaffId !== user.id)) return false;
      // 1. Tìm theo số phòng
      if (keyword.trim() && !t.roomNumber?.toLowerCase().includes(keyword.trim().toLowerCase())) {
        return false;
      }
      // 2. Lọc theo tầng
      if (selectedFloor !== 'ALL' && t.floor !== selectedFloor) {
        return false;
      }
      // 3. Lọc theo trạng thái
      const st = t.taskStatus || t.status || 'PENDING';
      if (selectedStatus !== 'ALL' && st !== selectedStatus) {
        return false;
      }
      // 4. Lọc theo mức độ ưu tiên
      const prio = t.taskPriority || 'NORMAL';
      if (selectedPriority !== 'ALL' && prio !== selectedPriority) {
        return false;
      }
      return true;
    });
  }, [roomTasks, keyword, selectedFloor, selectedStatus, selectedPriority, onlyMine, user]);

  function openTaskDialog(action: TaskAction, task: HousekeepingTaskResponse) {
    setTaskDialog({ action, task });
    setActionError('');
    setSuccessMsg('');
  }

  function showWaitingRooms() {
    setKeyword('');
    setSelectedFloor('ALL');
    setSelectedStatus('PENDING');
    setSelectedPriority('ALL');
    setOnlyMine(false);
  }

  async function refreshDashboard() {
    if (isRefreshing) return;
    setIsRefreshing(true);
    try {
      await Promise.all([
        refetch({ cancelRefetch: false }),
        cleaningSummary.refetch({ cancelRefetch: false }),
      ]);
    } finally {
      setIsRefreshing(false);
    }
  }

  const handleStart = async () => {
    const id = activeTask?.taskId || activeTask?.id;
    if (!activeTask || !id || isSubmitting) return;
    setIsSubmitting(true);
    setActionError('');
    try {
      const result = await housekeepingApi.startCleaning(id);
      if (!result.success) throw new Error(result.message);
      setSuccessMsg(isClaiming
        ? `Đã nhận và bắt đầu công việc phòng ${activeTask.roomNumber}.`
        : `Đã xác nhận bắt đầu công việc phòng ${activeTask.roomNumber}.`);
      setTaskDialog(null);
      await Promise.all([refetch(), cleaningSummary.refetch()]);
      setSelectedStatus(status => status === 'PENDING' ? 'IN_PROGRESS' : status);
    } catch (failure) {
      setActionError(getErrorMessage(failure, 'Không thể bắt đầu công việc.'));
      void refetch();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleComplete = async (request: CompleteTaskRequest) => {
    const id = activeTask?.taskId || activeTask?.id;
    if (!activeTask || !id || isSubmitting) return;
    setIsSubmitting(true);
    setActionError('');
    try {
      const result = await housekeepingApi.completeCleaning(id, request);
      if (!result.success) throw new Error(result.message);
      const room = activeTask.roomNumber;
      if (activeTask.taskType === 'MINIBAR_CHECK') {
        setSuccessMsg(`Đã gửi kết quả minibar phòng ${room} cho lễ tân.`);
      } else if (activeTask.taskType === 'INSPECTION') {
        setSuccessMsg(request.inspectionPassed ? `Phòng ${room} đã đạt kiểm tra vệ sinh.` : `Phòng ${room} cần dọn lại.`);
      } else {
        setSuccessMsg(`Đã xác nhận dọn xong phòng ${room}.`);
      }
      setTaskDialog(null);
      await Promise.all([refetch(), cleaningSummary.refetch()]);
      setSelectedStatus(status => status === 'IN_PROGRESS' ? 'COMPLETED' : status);
    } catch (failure) {
      setActionError(getErrorMessage(failure, 'Không thể hoàn tất công việc.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-5 pb-12">
      {/* 1. Lời chào thân thiện & Thống kê cá nhân (Mobile-First) */}
      <div className="bg-[var(--bg-dark)] rounded-lg p-5 sm:p-6 text-white relative overflow-hidden">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-blue-100 text-xs font-semibold backdrop-blur-xs">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" /> Ca làm việc buồng phòng
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Xin chào, {staffName}
            </h1>
            <p className="text-sm text-blue-100/90 font-medium">
              Hôm nay: <strong className="text-white font-black">{totalTasks}</strong> công việc ·{' '}
              <strong className="text-emerald-300 font-black">{completedTasks}</strong> đã hoàn tất ·{' '}
              <strong className="text-amber-300 font-black">{pendingTasks}</strong> chờ làm ·{' '}
              <strong className="text-cyan-300 font-black">{inProgressTasks}</strong> đang dọn
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setShowMetricsMobile((v) => !v)}
              className="md:hidden inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/15 hover:bg-white/20 active:scale-95 text-white text-xs font-bold transition-all backdrop-blur-xs border border-white/20"
            >
              <BarChart3 className="w-4 h-4" />
              {showMetricsMobile ? 'Ẩn chỉ số' : 'Xem chỉ số'}
              {showMetricsMobile ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>

            <Button
              variant="secondary"
              size="sm"
              onClick={() => void refreshDashboard()}
              disabled={isRefreshing}
              aria-busy={isRefreshing}
              leftIcon={<RefreshCw aria-hidden="true" className={`size-3.5${isRefreshing ? ' motion-safe:animate-spin' : ''}`} />}
              className="bg-white text-blue-900 hover:bg-blue-50 border-0 font-bold shadow-sm active:scale-95 transition-all text-xs h-10 px-4"
            >
              Làm mới
            </Button>
          </div>
        </div>

        {/* Decorative backdrop shapes */}
        <div className="absolute -right-8 -bottom-10 w-44 h-44 rounded-full bg-white/5 pointer-events-none blur-xl" />
      </div>

      {pendingCheckouts.length > 0 && (
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-950">
          <div className="min-w-0">
            <h2 className="font-semibold">{pendingCheckouts.length} phòng trả chờ dọn</h2>
            <p className="text-sm">Phòng {pendingCheckouts.map(task => task.roomNumber).join(', ')}</p>
          </div>
          <Button size="sm" variant="secondary" onClick={showWaitingRooms}>Xem việc chờ dọn</Button>
        </section>
      )}

      {/* Thông báo lỗi thao tác nếu có */}
      {actionError && !taskDialog && (
        <div role="alert" className="p-4 bg-rose-50 border border-rose-200 text-rose-800 text-sm font-semibold rounded-2xl animate-shake">
          {actionError}
        </div>
      )}

      {/* Thông báo thành công */}
      {successMsg && (
        <div role="status" className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-bold rounded-2xl flex items-center gap-2.5 animate-fadeIn shadow-xs">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Cảnh báo phòng dọn gấp (URGENT / RUSH) */}
      {urgentTasks.length > 0 && (
        <div className="p-4 sm:p-5 bg-rose-500/10 border-2 border-rose-500/30 rounded-2xl flex items-center gap-3.5 text-rose-950 shadow-xs">
          <div className="p-2.5 bg-rose-600 text-white rounded-xl shadow-xs shrink-0 animate-bounce">
            <Flame className="w-5 h-5 fill-current" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-black text-rose-950 flex items-center gap-2">
              Có {urgentTasks.length} công việc cần xử lý gấp
            </h4>
            <div className="flex flex-wrap gap-2 mt-2">
              {urgentTasks.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setKeyword(t.roomNumber ?? '')}
                  className="px-3 py-1 bg-rose-600 text-white text-xs font-black rounded-lg shadow-xs hover:bg-rose-700 active:scale-95 transition-all flex items-center gap-1"
                >
                  <Flame className="w-3 h-3 fill-current" /> Phòng {t.roomNumber}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. Thanh Tabs Trạng Thái Lớn Dễ Bấm Bằng Ngón Cái (Thumb-Friendly) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5" aria-label="Bộ lọc nhanh trạng thái">
        <button
          type="button"
          onClick={() => setSelectedStatus('PENDING')}
          className={`min-h-[52px] p-3 rounded-2xl border font-bold text-xs sm:text-sm flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 transition-all active:scale-98 ${
            selectedStatus === 'PENDING'
              ? 'bg-amber-600 text-white border-amber-600 shadow-md shadow-amber-600/20'
              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <span>⏳ Chờ làm</span>
          <span
            className={`px-2 py-0.5 rounded-full text-xs font-black ${
              selectedStatus === 'PENDING' ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-800'
            }`}
          >
            {pendingTasks}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSelectedStatus('IN_PROGRESS')}
          className={`min-h-[52px] p-3 rounded-2xl border font-bold text-xs sm:text-sm flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 transition-all active:scale-98 ${
            selectedStatus === 'IN_PROGRESS'
              ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-600/20'
              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <span className="flex items-center gap-1.5"><Brush className="w-4 h-4 text-blue-500" /> Đang dọn</span>
          <span
            className={`px-2 py-0.5 rounded-full text-xs font-black ${
              selectedStatus === 'IN_PROGRESS' ? 'bg-white/20 text-white' : 'bg-blue-100 text-blue-800'
            }`}
          >
            {inProgressTasks}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSelectedStatus('COMPLETED')}
          className={`min-h-[52px] p-3 rounded-2xl border font-bold text-xs sm:text-sm flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 transition-all active:scale-98 ${
            selectedStatus === 'COMPLETED'
              ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/20'
              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <span>✅ Đã xong</span>
          <span
            className={`px-2 py-0.5 rounded-full text-xs font-black ${
              selectedStatus === 'COMPLETED' ? 'bg-white/20 text-white' : 'bg-emerald-100 text-emerald-800'
            }`}
          >
            {completedTasks}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSelectedStatus('ALL')}
          className={`min-h-[52px] p-3 rounded-2xl border font-bold text-xs sm:text-sm flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 transition-all active:scale-98 ${
            selectedStatus === 'ALL'
              ? 'bg-slate-800 text-white border-slate-800 shadow-md shadow-slate-800/20'
              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <span className="flex items-center gap-1.5"><ClipboardList className="w-4 h-4 text-slate-400" /> Tất cả</span>
          <span
            className={`px-2 py-0.5 rounded-full text-xs font-black ${
              selectedStatus === 'ALL' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            {totalTasks}
          </span>
        </button>
      </div>

      {/* 3. Dải chọn Tầng cuộn ngang (Quick Floor Pills) */}
      {availableFloors.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-0.5 scrollbar-thin">
          <span className="text-xs font-bold text-slate-400 shrink-0 flex items-center gap-1 pl-1">
            <Layers className="w-3.5 h-3.5" /> Tầng:
          </span>
          <button
            type="button"
            onClick={() => setSelectedFloor('ALL')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all ${
              selectedFloor === 'ALL'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            Tất cả tầng
          </button>
          {availableFloors.map((fl) => {
            const countInFloor = roomTasks.filter((t) => t.floor === fl).length;
            return (
              <button
                key={fl}
                type="button"
                onClick={() => setSelectedFloor(fl)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all ${
                  selectedFloor === fl
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                Tầng {fl} ({countInFloor})
              </button>
            );
          })}
        </div>
      )}

      {/* 4. Thống Kê Năng Suất (Hiển thị desktop hoặc khi mở rộng trên mobile) */}
      <div className={`${showMetricsMobile ? 'block' : 'hidden md:block'} transition-all`}>
        <HousekeepingMetrics tasks={roomTasks} />
        {cleaningSummary.data && <p className="mt-3 text-sm text-slate-600">
          {cleaningSummary.data.vacantCleanRooms} phòng sạch · {cleaningSummary.data.vacantDirtyRooms} phòng chờ dọn · {cleaningSummary.data.cleaningRooms} phòng đang dọn · {cleaningSummary.data.completedTasksToday} lượt dọn hoặc kiểm tra vệ sinh hoàn tất hôm nay.
        </p>}
      </div>

      {/* 5. Thanh Tìm Kiếm Số Phòng */}
      {canDispatch && <CreateCleaningTask />}
      <TaskFilterBar
        keyword={keyword}
        onKeywordChange={setKeyword}
        selectedFloor={selectedFloor}
        onFloorChange={setSelectedFloor}
        availableFloors={availableFloors}
        selectedStatus={selectedStatus}
        onStatusChange={setSelectedStatus}
        selectedPriority={selectedPriority}
        onPriorityChange={setSelectedPriority}
      />
      <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 min-h-14">
        <input type="checkbox" checked={onlyMine} onChange={event => setOnlyMine(event.target.checked)} className="h-5 w-5 accent-blue-600" />
        <span className="text-sm font-semibold">Chỉ hiện công việc được giao cho tôi</span>
      </label>

      {/* 6. Danh Sách Nhiệm Vụ Gom Nhóm Theo Tầng */}
      {isLoading ? (
        <LoadingSpinner text="Đang tải danh sách công việc buồng phòng..." />
      ) : isError && !tasksRes ? (
        <div role="alert">Không tải được công việc. <Button disabled={isRefreshing} onClick={() => void refreshDashboard()}>Thử lại</Button></div>
      ) : (
        <>
          {isError && <p role="status" className="text-sm text-amber-800">Chưa cập nhật được công việc. Đang hiển thị dữ liệu lần tải gần nhất.</p>}
          <TaskListByFloor
            tasks={filteredTasks}
            isLoading={isSubmitting}
            onStartCleaning={task => openTaskDialog('start', task)}
            onCompleteCleaning={task => openTaskDialog('complete', task)}
          />
        </>
      )}

      {unlinkedTasks.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-4">
          <h3 className="font-semibold text-slate-800">
            Phiếu mất liên kết phòng ({unlinkedTasks.length})
          </h3>
          <p className="mt-2 text-sm text-slate-600">
            Các phiếu này không còn phòng để nhận việc hoặc xác nhận dọn xong.
            {canDispatch && ' Bạn có thể hủy phiếu trong phần chi tiết.'}
          </p>
          <ul className="mt-2 divide-y divide-slate-100">
            {unlinkedTasks.map(task => {
              const id = task.taskId || task.id || '';
              const status = task.taskStatus || task.status;
              return (
                <li key={id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                  <div>
                    <span className="font-medium">{task.taskType ? TASK_TYPE_LABELS[task.taskType] : 'Công việc buồng phòng'}</span>
                    {status && <span className="block text-xs text-slate-600">Trạng thái lưu trên phiếu · {TASK_STATUS_LABELS[status]}</span>}
                  </div>
                  <TaskDetails id={id} />
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {activeTask && (
        <Modal
          isOpen={true}
          onClose={() => {
            if (!isSubmitting) setTaskDialog(null);
          }}
          title={`${isStarting
            ? (isClaiming ? 'Xác nhận nhận việc' : 'Xác nhận bắt đầu')
            : activeTask.taskType === 'MINIBAR_CHECK' ? 'Kiểm minibar'
              : activeTask.taskType === 'INSPECTION' ? 'Kết quả kiểm tra vệ sinh'
                : 'Xác nhận dọn xong'} · Phòng ${activeTask.roomNumber}`}
          maxWidth="md"
        >
          {actionError && <p role="alert" className="text-rose-700 text-xs mb-3 font-semibold">{actionError}</p>}
          {isStarting ? <div className="space-y-4">
            <p className="text-sm text-slate-600">
              {activeTask.taskType ? TASK_TYPE_LABELS[activeTask.taskType] : 'Công việc buồng phòng'}.
              {isClaiming && ' Sau khi xác nhận, phiếu sẽ được giao cho bạn.'}
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" disabled={isSubmitting} onClick={() => setTaskDialog(null)}>Quay lại</Button>
              <Button isLoading={isSubmitting} onClick={() => void handleStart()}>
                {isClaiming ? 'Xác nhận nhận việc và bắt đầu' : 'Xác nhận bắt đầu'}
              </Button>
            </div>
          </div> : activeTask.taskType === 'MINIBAR_CHECK' ? <MinibarChecklist
            onConfirm={handleComplete}
            onCancel={() => setTaskDialog(null)}
            isLoading={isSubmitting}
          /> : <CompleteCleaningForm inspection={activeTask.taskType === 'INSPECTION'} busy={isSubmitting}
            onComplete={handleComplete} onCancel={() => setTaskDialog(null)} />}
        </Modal>
      )}
    </div>
  );
};
