/**
 * Tạo hàm Debounce thuần túy (dùng ngoài React hooks hoặc trong event handlers)
 * Giúp trì hoãn thực thi hàm cho đến khi người dùng ngừng thao tác trong khoảng delayMs
 */
export function debounce<T extends (...args: unknown[]) => void>(
  func: T,
  delayMs: number = 300
): ((...args: Parameters<T>) => void) & { cancel: () => void } {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  const debounced = (...args: Parameters<T>) => {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
    }
    timeoutId = setTimeout(() => {
      func(...args);
      timeoutId = null;
    }, delayMs);
  };

  debounced.cancel = () => {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
  };

  return debounced;
}

/**
 * Tạo hàm Throttle giới hạn tần suất gọi hàm (tối đa 1 lần trong khoảng limitMs)
 * Phù hợp với sự kiện scroll, resize, realtime heartbeat
 */
export function throttle<T extends (...args: unknown[]) => void>(
  func: T,
  limitMs: number = 300
): ((...args: Parameters<T>) => void) {
  let inThrottle = false;

  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => {
        inThrottle = false;
      }, limitMs);
    }
  };
}
