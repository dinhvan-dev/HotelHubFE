import { useState, useEffect, useCallback, useRef } from 'react';

export interface CountdownResult {
  remainingSeconds: number;
  formattedTime: string; // "04:59"
  formatted: string; // Alias tương thích ngược cho formattedTime
  isExpired: boolean;
  isWarning: boolean; // Dưới 60 giây (vùng cảnh báo đỏ)
  progressPercent: number; // 0% -> 100%
  reset: () => void;
}

export interface UseCountdownOptions {
  totalDurationSeconds?: number;
  warningThresholdSeconds?: number;
  onExpire?: () => void;
}

/**
 * Hook đếm ngược thời gian cục bộ (Isolated Local Timer).
 * Tự động đồng bộ ngay khi chuyển tab quay lại (visibilitychange) và chống gọi lặp onExpire.
 */
export function useCountdown(
  targetTimestamp: number | null,
  optionsOrOnExpire?: UseCountdownOptions | (() => void)
): CountdownResult {
  const options: UseCountdownOptions =
    typeof optionsOrOnExpire === 'function'
      ? { onExpire: optionsOrOnExpire }
      : optionsOrOnExpire || {};

  const { totalDurationSeconds = 300, warningThresholdSeconds = 60, onExpire } = options;

  // Sử dụng ref cho onExpire để tránh phụ thuộc vào closure
  const onExpireRef = useRef(onExpire);
  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  // Cờ chống kích hoạt kép (Idempotent flag)
  const hasTriggeredExpireRef = useRef(false);

  const calculateRemaining = useCallback(() => {
    if (!targetTimestamp) return 0;
    const diff = Math.max(0, Math.floor((targetTimestamp - Date.now()) / 1000));
    return diff;
  }, [targetTimestamp]);

  const [prevTarget, setPrevTarget] = useState<number | null>(targetTimestamp);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(calculateRemaining);

  if (prevTarget !== targetTimestamp) {
    setPrevTarget(targetTimestamp);
    setRemainingSeconds(calculateRemaining());
  }

  useEffect(() => {
    if (!targetTimestamp) {
      hasTriggeredExpireRef.current = false;
      return;
    }

    // Reset cờ kích hoạt khi nhận targetTimestamp mới trong tương lai
    if (targetTimestamp > Date.now()) {
      hasTriggeredExpireRef.current = false;
    }

    const checkAndTriggerExpire = (remaining: number) => {
      setRemainingSeconds(remaining);
      if (remaining <= 0 && !hasTriggeredExpireRef.current) {
        hasTriggeredExpireRef.current = true;
        onExpireRef.current?.();
      }
    };

    const initial = calculateRemaining();
    if (initial <= 0) {
      if (!hasTriggeredExpireRef.current) {
        hasTriggeredExpireRef.current = true;
        onExpireRef.current?.();
      }
      return;
    }

    // 1. Timer chạy mỗi giây
    const timer = setInterval(() => {
      const remaining = calculateRemaining();
      checkAndTriggerExpire(remaining);

      if (remaining <= 0) {
        clearInterval(timer);
      }
    }, 1000);

    // 2. Tự động đồng bộ ngay khi lễ tân mở lại tab từ background (Chống browser throttling)
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        const freshRemaining = calculateRemaining();
        checkAndTriggerExpire(freshRemaining);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [targetTimestamp, calculateRemaining]);

  // Format sang chuỗi MM:SS (ví dụ: "04:30")
  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const isExpired = targetTimestamp !== null && remainingSeconds <= 0;
  const isWarning = targetTimestamp !== null && remainingSeconds > 0 && remainingSeconds <= warningThresholdSeconds;
  const progressPercent = Math.min(
    100,
    Math.max(0, ((totalDurationSeconds - remainingSeconds) / totalDurationSeconds) * 100)
  );

  const reset = useCallback(() => {
    hasTriggeredExpireRef.current = false;
    setRemainingSeconds(calculateRemaining());
  }, [calculateRemaining]);

  return {
    remainingSeconds,
    formattedTime,
    formatted: formattedTime, // Alias
    isExpired,
    isWarning,
    progressPercent,
    reset,
  };
}
