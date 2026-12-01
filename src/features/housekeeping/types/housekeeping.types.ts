import type {
  TaskStatusType,
  TaskPriorityType,
  TaskTypeValue,
} from '../constants/housekeepingConstants';
import type { BaseEntity, ISODateTimeString } from '../../../types/api.types';

export interface HousekeepingTaskResponse extends Partial<BaseEntity> {
  taskId?: string;
  id?: string;
  roomId?: string;
  roomNumber: string;
  floor: number;
  roomTypeName?: string;
  taskType?: TaskTypeValue;
  taskStatus?: TaskStatusType;
  status?: TaskStatusType;
  taskPriority?: TaskPriorityType;
  priority?: TaskPriorityType;
  assignedStaffId?: string;
  assignedStaffName?: string;
  assignedToName?: string;
  notes?: string;
  minibarUsedItems?: string;
  startTime?: ISODateTimeString;
  completedTime?: ISODateTimeString;
}

export interface CreateTaskRequest {
  roomId: string;
  taskType?: TaskTypeValue;
  taskPriority?: TaskPriorityType;
  assignedStaffId?: string;
  notes?: string;
}

export interface MinibarConsumptionItem {
  id: string;
  name: string;
  unitPrice: number;
  parStock: number;
  remaining: number;
  consumed: number;
  amount: number;
}

export interface CompleteTaskRequest {
  notes?: string;
  minibarUsedItems?: string;
  minibarTotalAmount?: number;
  items?: MinibarConsumptionItem[];
}

export interface AssignTaskRequest {
  staffId: string;
}

export interface RoomCleaningSummaryResponse {
  totalRooms: number;
  cleanRooms: number;
  dirtyRooms: number;
  inProgressTasks: number;
  pendingTasks: number;
}
