import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Component lắng nghe sự kiện đổi URL Pathname để tự động cuộn màn hình
 * về đỉnh trang (0, 0), khắc phục triệt để lỗi giữ vị trí cuộn cũ trong SPA.
 */
export const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant',
    });
  }, [pathname]);

  return null;
};
