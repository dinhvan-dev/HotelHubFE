import { useEffect } from 'react';

/**
 * Hook tự động đồng bộ tiêu đề tab trình duyệt (document.title).
 * Giúp người dùng nhận diện nhanh tab đang làm việc và phục hồi title khi unmount.
 */
export function useDocumentTitle(title: string) {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = title ? `${title} | HotelHub PMS` : 'HotelHub PMS - Quản Trị Khách Sạn';

    return () => {
      document.title = previousTitle;
    };
  }, [title]);
}
