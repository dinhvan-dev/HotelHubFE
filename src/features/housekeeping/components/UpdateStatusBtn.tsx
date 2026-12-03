import React from 'react';
import { Button } from '../../../components/ui/Button';
import { Play, CheckCheck } from 'lucide-react';
import { TASK_STATUS_LABELS, type TaskStatusType, type TaskTypeValue } from '../constants/housekeepingConstants';

interface UpdateStatusBtnProps {
  currentStatus: TaskStatusType;
  taskType?: TaskTypeValue;
  readOnlyReason?: string;
  canClaim: boolean;
  onStart: () => void;
  onComplete: () => void;
  isLoading?: boolean;
}

export const UpdateStatusBtn: React.FC<UpdateStatusBtnProps> = ({
  currentStatus,
  taskType,
  readOnlyReason,
  canClaim,
  onStart,
  onComplete,
  isLoading,
}) => {
  if (readOnlyReason || currentStatus === 'COMPLETED' || currentStatus === 'CANCELLED') {
    return <div className="text-xs font-medium text-slate-600">
      <span>{TASK_STATUS_LABELS[currentStatus]}</span>
      {readOnlyReason && (currentStatus === 'PENDING' || currentStatus === 'IN_PROGRESS') &&
        <span className="block">{readOnlyReason}</span>}
    </div>;
  }

  if (currentStatus === 'PENDING') {
    return (
      <Button
        size="lg"
        variant="primary"
        onClick={onStart}
        isLoading={isLoading}
        className="w-full sm:w-auto min-h-[44px] px-5 font-black text-sm shadow-md justify-center bg-blue-600 hover:bg-blue-700 active:scale-95 transition-all"
      >
        <Play className="w-4 h-4 mr-1.5 fill-current" /> {canClaim ? 'Nhận việc' : 'Bắt đầu'}
      </Button>
    );
  }

  return (
      <Button
        size="lg"
        variant="primary"
        className="w-full sm:w-auto min-h-[44px] px-5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 font-black text-sm shadow-md justify-center text-white transition-all"
        onClick={onComplete}
        isLoading={isLoading}
      >
        <CheckCheck className="w-4 h-4 mr-1.5" /> {taskType === 'MINIBAR_CHECK' ? 'Ghi kết quả minibar'
          : taskType === 'INSPECTION' ? 'Ghi kết quả kiểm tra' : 'Xác nhận dọn xong'}
      </Button>
  );
};
