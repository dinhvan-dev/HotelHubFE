import { useQuery } from '@tanstack/react-query';
import { housekeepingApi } from '../services/housekeepingApi';
import type { HousekeepingTaskResponse } from '../types/housekeeping.types';

export function useHousekeepingTasks(userId: string | undefined, poll: boolean) {
  return useQuery({
    queryKey: ['housekeepingTasks', userId],
    enabled: Boolean(userId),
    queryFn: async ({ signal }) => {
      const result = await housekeepingApi.getTasks(undefined, { signal });
      if (!result.success) throw new Error(result.message);
      return result;
    },
    refetchInterval: poll ? 10_000 : false,
    refetchOnWindowFocus: poll ? 'always' : false,
  });
}

export function getPendingCheckoutTasks(tasks: HousekeepingTaskResponse[], userId?: string) {
  return tasks.filter(task =>
    !!task.roomNumber &&
    task.taskType === 'CHECKOUT_CLEAN' &&
    (task.taskStatus || task.status) === 'PENDING' &&
    (!task.assignedStaffId || task.assignedStaffId === userId)
  );
}
