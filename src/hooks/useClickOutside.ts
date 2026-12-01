import { useEffect, useRef, type RefObject } from 'react';

type AnyRef = RefObject<HTMLElement | null>;

/**
 * Hook phát hiện thao tác Click hoặc Chạm (Touch) ra ngoài một hoặc nhiều phần tử.
 * Sử dụng để tự động đóng Dropdown menu phòng, Popover bộ lọc tầng, hoặc DatePicker.
 */
export function useClickOutside(
  targetRef: AnyRef | AnyRef[],
  handler: (event: MouseEvent | TouchEvent) => void,
  enabled: boolean = true
): void {
  const handlerRef = useRef(handler);
  useEffect(() => {
    handlerRef.current = handler;
  }, [handler]);

  useEffect(() => {
    if (!enabled) return;

    const listener = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (!target) return;

      // Bỏ qua nếu click vào các phần tử đánh dấu bỏ qua (ví dụ: nút toggle hoặc portal datepicker)
      if (target instanceof Element && target.closest('[data-ignore-click-outside]')) {
        return;
      }

      const refs = Array.isArray(targetRef) ? targetRef : [targetRef];

      // Nếu click nằm bên trong bất kỳ ref nào trong danh sách -> Không kích hoạt đóng
      const isInside = refs.some((ref) => {
        return ref.current && ref.current.contains(target);
      });

      if (!isInside) {
        handlerRef.current(event);
      }
    };

    // Lắng nghe cả chuột (PC Desktop) và cảm ứng chạm (Tablet/Mobile)
    document.addEventListener('mousedown', listener);
    document.addEventListener('touchstart', listener, { passive: true });

    return () => {
      document.removeEventListener('mousedown', listener);
      document.removeEventListener('touchstart', listener);
    };
  }, [targetRef, enabled]);
}
