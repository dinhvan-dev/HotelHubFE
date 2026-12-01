import { usePermission } from '../../../hooks/usePermission';
import React from 'react';
import { Button } from '../../../components/ui/Button';
import { Play, CheckCheck, CheckCircle2 } from 'lucide-react';
import type { TaskStatusType } from '../constants/housekeepingConstants';

interface UpdateStatusBtnProps {
  taskId: string;
  currentStatus: TaskStatusType | string;
  onStart: (taskId: string) => Promise<void> | void;
  onComplete: (taskId: string) => void;
  isLoading?: boolean;
}

export const UpdateStatusBtn: React.FC<UpdateStatusBtnProps> = ({
  taskId,
  currentStatus,
  onStart,
  onComplete,
  isLoading,
}) => {
  const { canCleanRooms } = usePermission();
  if (!canCleanRooms) return <span className="text-xs text-slate-500 font-medium">Chỉ theo dõi</span>;

  if (currentStatus === 'PENDING') {
    return (
      <Button
        size="lg"
        variant="primary"
        onClick={() => onStart(taskId)}
        isLoading={isLoading}
        className="w-full sm:w-auto min-h-[44px] px-5 font-black text-sm shadow-md justify-center bg-blue-600 hover:bg-blue-700 active:scale-95 transition-all"
      >
        <Play className="w-4 h-4 mr-1.5 fill-current" /> Bắt đầu dọn
      </Button>
    );
  }

  if (currentStatus === 'IN_PROGRESS') {
    return (
      <Button
        size="lg"
        variant="primary"
        className="w-full sm:w-auto min-h-[44px] px-5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 font-black text-sm shadow-md justify-center text-white transition-all"
        onClick={() => onComplete(taskId)}
        isLoading={isLoading}
      >
        <CheckCheck className="w-4 h-4 mr-1.5" /> Kiểm kê Minibar & Hoàn tất
      </Button>
    );
  }

  return (
    <span className="inline-flex items-center justify-center gap-1.5 text-xs font-black text-emerald-700 bg-emerald-50 px-3.5 py-2 rounded-xl border border-emerald-200">
      <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Sạch sẽ (VACANT_CLEAN)
    </span>
  );
};
