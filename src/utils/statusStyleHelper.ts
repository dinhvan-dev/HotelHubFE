import type { RoleType } from '../constants/roles';
import type { RoomStatusType } from '../features/property/constants/roomStatus';
import type { BookingStatusType } from '../features/booking/constants/bookingStatus';
import type { PaymentStatusType } from '../features/billing/constants/billingConstants';
import type { TaskStatusType, TaskPriorityType } from '../features/housekeeping/constants/housekeepingConstants';
import type { GuestStatusType } from '../features/guest/constants/guestConstants';

/**
 * Tầng Presentation: Quản lý style CSS và màu sắc hiển thị của các trạng thái
 * Tách biệt hoàn toàn khỏi tầng Domain Constants
 */

export function getRoleBadgeClass(role?: RoleType | string): string {
  switch (role) {
    case 'ADMIN':
      return 'bg-purple-100 text-purple-800 border-purple-200';
    case 'MANAGER':
      return 'bg-indigo-100 text-indigo-800 border-indigo-200';
    case 'RECEPTIONIST':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'HOUSEKEEPER':
      return 'bg-teal-100 text-teal-800 border-teal-200';
    case 'ACCOUNTANT':
      return 'bg-amber-100 text-amber-800 border-amber-200';
    case 'GUEST':
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
}

export function getRoomStatusBadgeClass(status?: RoomStatusType | string): string {
  switch (status) {
    case 'VACANT_CLEAN':
      return 'bg-emerald-100 text-emerald-800 border-emerald-300';
    case 'VACANT_DIRTY':
      return 'bg-amber-100 text-amber-800 border-amber-300';
    case 'CLEANING':
      return 'bg-blue-100 text-blue-800 border-blue-300';
    case 'OCCUPIED':
      return 'bg-rose-100 text-rose-800 border-rose-300';
    case 'MAINTENANCE':
    case 'OUT_OF_SERVICE':
    default:
      return 'bg-slate-200 text-slate-800 border-slate-300';
  }
}

export function getBookingStatusBadgeClass(status?: BookingStatusType | string): string {
  switch (status) {
    case 'PENDING':
      return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'CONFIRMED':
      return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'CHECKED_IN':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'CHECKED_OUT':
      return 'bg-slate-100 text-slate-700 border-slate-200';
    case 'CANCELLED':
      return 'bg-rose-50 text-rose-700 border-rose-200';
    case 'NO_SHOW':
      return 'bg-purple-50 text-purple-700 border-purple-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
}

export function getPaymentStatusBadgeClass(status?: PaymentStatusType | string): string {
  switch (status) {
    case 'PENDING':
      return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'COMPLETED':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'FAILED':
      return 'bg-rose-50 text-rose-700 border-rose-200';
    case 'REFUNDED':
      return 'bg-purple-50 text-purple-700 border-purple-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
}

export function getTaskStatusBadgeClass(status?: TaskStatusType | string): string {
  switch (status) {
    case 'PENDING':
      return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'IN_PROGRESS':
      return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'COMPLETED':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'CANCELLED':
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
}

export function getTaskPriorityBadgeClass(priority?: TaskPriorityType | string): string {
  switch (priority) {
    case 'LOW':
      return 'bg-slate-100 text-slate-600 border-slate-200';
    case 'NORMAL':
      return 'bg-blue-50 text-blue-600 border-blue-200';
    case 'HIGH':
      return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'URGENT':
      return 'bg-rose-50 text-rose-700 border-rose-200 font-bold animate-pulse';
    default:
      return 'bg-slate-100 text-slate-600 border-slate-200';
  }
}

export function getGuestStatusBadgeClass(status?: GuestStatusType | string): string {
  switch (status) {
    case 'ACTIVE':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'BLACKLISTED':
      return 'bg-rose-50 text-rose-700 border-rose-200 font-bold';
    case 'INACTIVE':
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
}
