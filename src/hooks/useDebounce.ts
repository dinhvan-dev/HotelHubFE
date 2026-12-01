import { useState, useEffect, useRef, useCallback, useMemo } from 'react';

/**
 * Hook Debounce một Giá Trị (Value)
 * Sử dụng khi muốn hoãn việc tính toán hoặc trigger effect khi một state thay đổi liên tục.
 */
export function useDebounce<T>(value: T, delayMs: number = 300): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delayMs);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delayMs]);

  return debouncedValue;
}

export interface DebouncedFunction<T extends (...args: unknown[]) => unknown> {
  (...args: Parameters<T>): void;
  cancel: () => void;
  flush: () => void;
}

/**
 * Hook Debounce một Hàm Xử Lý (Callback Function)
 * Sử dụng kỹ thuật useRef Callback Pattern để triệt tiêu 100% lỗi Stale Closures,
 * giữ tham chiếu hàm ổn định (Stable reference identity) qua các lần render.
 */
export function useDebouncedCallback<T extends (...args: unknown[]) => unknown>(
  callback: T,
  delayMs: number = 300
): DebouncedFunction<T> {
  // Luôn lưu callback mới nhất vào ref để triệt tiêu Stale Closures
  const callbackRef = useRef<T>(callback);
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const argsRef = useRef<Parameters<T> | null>(null);

  const cancel = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    argsRef.current = null;
  }, []);

  const flush = useCallback(() => {
    if (timerRef.current && argsRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
      callbackRef.current(...argsRef.current);
      argsRef.current = null;
    }
  }, []);

  // Cleanup khi component unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const debouncedFn = useMemo(() => {
    const fn = (...args: Parameters<T>) => {
      argsRef.current = args;
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        if (argsRef.current) {
          callbackRef.current(...argsRef.current);
          argsRef.current = null;
        }
      }, delayMs);
    };

    fn.cancel = cancel;
    fn.flush = flush;

    return fn as DebouncedFunction<T>;
  }, [delayMs, cancel, flush]);

  return debouncedFn;
}
