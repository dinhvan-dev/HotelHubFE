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
  roomNumber: string | null;
  floor: number | null;
  zoneId?: string | null;
  zoneName?: string | null;
  lodgingKind?: LodgingKind | null;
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
  completionNotes?: string;
  bookingId?: string;
  minibarItems?: Record<string, number> | null;
  minibarPostedAt?: ISODateTimeString | null;
  inspectionPassed?: boolean | null;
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

export interface MinibarProduct {
  code: string;
  name: string;
  unitPrice: number;
  parStock: number;
}

export interface CompleteTaskRequest {
  notes?: string;
  minibarItems?: Record<string, number>;
  inspectionPassed?: boolean;
}

export interface AssignTaskRequest {
  assignedStaffId: string;
}

export interface RoomCleaningSummaryResponse {
  totalRooms: number;
  vacantCleanRooms: number;
  vacantDirtyRooms: number;
  cleaningRooms: number;
  inProgressTasks: number;
  pendingTasks: number;
  completedTasksToday: number;
}
import type { LodgingKind } from '../../property/types/room.types';
