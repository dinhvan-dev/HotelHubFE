import { toOptions, type SelectOption } from '../../../utils/optionsHelper';

export const TaskStatus = {
  PENDING: 'PENDING',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const;

export type TaskStatusType = (typeof TaskStatus)[keyof typeof TaskStatus];

export const TASK_STATUS_LABELS: Record<TaskStatusType, string> = {
  [TaskStatus.PENDING]: 'Chờ thực hiện',
  [TaskStatus.IN_PROGRESS]: 'Đang tiến hành dọn dẹp',
  [TaskStatus.COMPLETED]: 'Đã dọn xong hoàn tất',
  [TaskStatus.CANCELLED]: 'Đã hủy bỏ',
};

export const TASK_STATUS_OPTIONS: SelectOption<TaskStatusType>[] = toOptions(TASK_STATUS_LABELS);

export const TaskPriority = {
  LOW: 'LOW',
  NORMAL: 'NORMAL',
  HIGH: 'HIGH',
  URGENT: 'URGENT',
} as const;

export type TaskPriorityType = (typeof TaskPriority)[keyof typeof TaskPriority];

export const TASK_PRIORITY_LABELS: Record<TaskPriorityType, string> = {
  [TaskPriority.LOW]: 'Ưu tiên thấp',
  [TaskPriority.NORMAL]: 'Bình thường',
  [TaskPriority.HIGH]: 'Ưu tiên cao',
  [TaskPriority.URGENT]: 'Khẩn cấp (Rush room)',
};

export const TASK_PRIORITY_OPTIONS: SelectOption<TaskPriorityType>[] = toOptions(TASK_PRIORITY_LABELS);

export const TaskType = {
  CHECKOUT_CLEAN: 'CHECKOUT_CLEAN',
  STAYOVER_CLEAN: 'STAYOVER_CLEAN',
  DEEP_CLEAN: 'DEEP_CLEAN',
  INSPECTION: 'INSPECTION',
  MINIBAR_CHECK: 'MINIBAR_CHECK',
} as const;

export type TaskTypeValue = (typeof TaskType)[keyof typeof TaskType];

export const TASK_TYPE_LABELS: Record<TaskTypeValue, string> = {
  [TaskType.CHECKOUT_CLEAN]: 'Dọn sau trả phòng',
  [TaskType.STAYOVER_CLEAN]: 'Dọn hằng ngày khi khách đang ở',
  [TaskType.DEEP_CLEAN]: 'Tổng vệ sinh định kỳ',
  [TaskType.INSPECTION]: 'Kiểm tra chất lượng vệ sinh phòng',
  [TaskType.MINIBAR_CHECK]: 'Kiểm minibar trước khi trả phòng',
};

export const TASK_TYPE_OPTIONS: SelectOption<TaskTypeValue>[] = toOptions(TASK_TYPE_LABELS)
  .filter(option => option.value !== TaskType.MINIBAR_CHECK);
