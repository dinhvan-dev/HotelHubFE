import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider, QueryCache, MutationCache } from '@tanstack/react-query';
import { AppRoutes } from './routes/AppRoutes';
import { ErrorBoundary, ScrollToTop, SessionExpiredModal } from './components/common';

/**
 * Cấu hình QueryClient chuẩn hóa cho nghiệp vụ Khách sạn (HotelHub PMS):
 * 1. Smart Retry: Không tự động retry đối với mã lỗi 4xx (401, 403, 404, 422).
 * 2. Cân bằng staleTime (30 giây) và gcTime (10 phút) để giải phóng RAM cho thiết bị buồng phòng.
 * 3. Bắt lỗi tập trung (Global Cache Error Logger).
 */
const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error) => {
      if (import.meta.env.DEV) {
        console.error('[React Query Global Query Error]:', error);
      }
    },
  }),
  mutationCache: new MutationCache({
    onError: (error) => {
      if (import.meta.env.DEV) {
        console.error('[React Query Global Mutation Error]:', error);
      }
    },
  }),
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 1000 * 30, // 30 seconds
      gcTime: 1000 * 60 * 10, // 10 minutes
      retry: (failureCount, error: unknown) => {
        const status = (error as { response?: { status?: number } })?.response?.status;
        // Tuyệt đối không retry các mã lỗi client/xác thực/quyền hạn
        if (status && status >= 400 && status < 500) {
          return false;
        }
        return failureCount < 2;
      },
    },
  },
});

export const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          {/* Tự động cuộn trang về đầu khi chuyển route */}
          <ScrollToTop />

          {/* Cảnh báo tập trung khi phiên đăng nhập hết hạn đa tab */}
          <SessionExpiredModal />

          {/* Cây định tuyến phân hệ ứng dụng */}
          <AppRoutes />
        </BrowserRouter>
      </QueryClientProvider>
    </ErrorBoundary>
  );
};

export default App;
