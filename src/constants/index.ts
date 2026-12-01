// 1. Core Global System Constants
export * from './appConstants';
export * from './roles';
export * from './roomMasterData';
export * from './roomView';

// 2. Re-exports from Feature Domains (for backwards compatibility and centralized DX)
export * from '../features/property/constants/roomStatus';
export * from '../features/booking/constants/bookingStatus';
export * from '../features/billing/constants/billingConstants';
export * from '../features/housekeeping/constants/housekeepingConstants';
export * from '../features/guest/constants/guestConstants';
