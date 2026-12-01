import React from 'react';
import { cn } from '../../utils/classNames';
import {
  getRoomStatusBadgeClass,
  getBookingStatusBadgeClass,
  getPaymentStatusBadgeClass,
  getTaskStatusBadgeClass,
  getGuestStatusBadgeClass,
  getRoleBadgeClass,
} from '../../utils/statusStyleHelper';
import { ROOM_STATUS_LABELS } from '../../features/property/constants/roomStatus';
import { BOOKING_STATUS_LABELS } from '../../features/booking/constants/bookingStatus';
import { PAYMENT_STATUS_LABELS } from '../../features/billing/constants/billingConstants';
import { TASK_STATUS_LABELS } from '../../features/housekeeping/constants/housekeepingConstants';
import { ROLE_LABELS } from '../../constants/roles';

export type StatusDomain = 'room' | 'booking' | 'payment' | 'housekeeping' | 'guest' | 'role';

export interface StatusBadgeProps {
  status: string;
  domain?: StatusDomain;
  label?: string;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  domain,
  label: customLabel,
  className = '',
}) => {
  // 1. Tự động phát hiện Domain nếu không được truyền vào
  let resolvedDomain = domain;
  if (!resolvedDomain) {
    if (status in ROOM_STATUS_LABELS) resolvedDomain = 'room';
    else if (status in BOOKING_STATUS_LABELS) resolvedDomain = 'booking';
    else if (status in PAYMENT_STATUS_LABELS) resolvedDomain = 'payment';
    else if (status in TASK_STATUS_LABELS) resolvedDomain = 'housekeeping';
    else if (status in ROLE_LABELS) resolvedDomain = 'role';
    else resolvedDomain = 'room'; // Default fallback
  }

  // 2. Lấy class CSS tương ứng từ statusStyleHelper
  let badgeStyleClass = '';
  let defaultLabel = status;

  switch (resolvedDomain) {
    case 'room':
      badgeStyleClass = getRoomStatusBadgeClass(status);
      defaultLabel = (ROOM_STATUS_LABELS as Record<string, string>)[status] || status;
      break;
    case 'booking':
      badgeStyleClass = getBookingStatusBadgeClass(status);
      defaultLabel = (BOOKING_STATUS_LABELS as Record<string, string>)[status] || status;
      break;
    case 'payment':
      badgeStyleClass = getPaymentStatusBadgeClass(status);
      defaultLabel = (PAYMENT_STATUS_LABELS as Record<string, string>)[status] || status;
      break;
    case 'housekeeping':
      badgeStyleClass = getTaskStatusBadgeClass(status);
      defaultLabel = (TASK_STATUS_LABELS as Record<string, string>)[status] || status;
      break;
    case 'guest':
      badgeStyleClass = getGuestStatusBadgeClass(status);
      defaultLabel = status === 'BLACKLISTED' ? 'Danh sách đen' : 'Hoạt động';
      break;
    case 'role':
      badgeStyleClass = getRoleBadgeClass(status);
      defaultLabel = (ROLE_LABELS as Record<string, string>)[status] || status;
      break;
  }

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border select-none transition-colors tracking-wide',
        badgeStyleClass,
        className
      )}
    >
      {customLabel || defaultLabel}
    </span>
  );
};
