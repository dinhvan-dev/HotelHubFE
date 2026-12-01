import { create } from 'zustand';

export type ThemeMode = 'light' | 'dark' | 'system';

interface UIStoreState {
  // Sidebar State
  isSidebarCollapsed: boolean;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;

  // Session Warning Modal State (Hiển thị khi đa tab đăng xuất hoặc hết hạn token)
  isSessionExpiredDialogOpen: boolean;
  openSessionExpiredDialog: () => void;
  closeSessionExpiredDialog: () => void;

  // Theme State
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
}

export const useUIStore = create<UIStoreState>((set) => ({
  isSidebarCollapsed: false,
  toggleSidebar: () => set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed })),
  setSidebarCollapsed: (isSidebarCollapsed) => set({ isSidebarCollapsed }),

  isSessionExpiredDialogOpen: false,
  openSessionExpiredDialog: () => set({ isSessionExpiredDialogOpen: true }),
  closeSessionExpiredDialog: () => set({ isSessionExpiredDialogOpen: false }),

  theme: 'light',
  setTheme: (theme) => set({ theme }),
}));

// =========================================================================
// PURE SELECTORS
// =========================================================================
export const selectIsSidebarCollapsed = (state: UIStoreState): boolean => state.isSidebarCollapsed;
export const selectIsSessionExpiredDialogOpen = (state: UIStoreState): boolean =>
  state.isSessionExpiredDialogOpen;
export const selectTheme = (state: UIStoreState): ThemeMode => state.theme;
