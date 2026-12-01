import React from 'react';
import { useCountdown } from '../../../hooks/useCountdown';
import { Clock, AlertTriangle, RotateCcw, ShieldAlert } from 'lucide-react';
import { Button } from '../../../components/ui/Button';

interface BookingCountdownProps {
  expiresAtMs: number;
  onExpire?: () => void;
  onResetSearch?: () => void;
}

export const BookingCountdown: React.FC<BookingCountdownProps> = ({
  expiresAtMs,
  onExpire,
  onResetSearch,
}) => {
  const { formatted, isExpired, isWarning, progressPercent } = useCountdown(expiresAtMs, {
    totalDurationSeconds: 300,
    warningThresholdSeconds: 60,
    onExpire,
  });

  if (isExpired) {
    return (
      <div className="p-4 bg-rose-50 border border-rose-300 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 text-rose-800 text-sm shadow-xs animate-fadeIn">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-rose-100 flex items-center justify-center shrink-0 text-rose-600">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <p className="font-bold">Thời gian giữ phòng tạm thời đã hết hạn!</p>
            <p className="text-xs text-rose-600 mt-0.5">
              Để tránh xung đột phòng với khách khác, phòng đã được giải phóng tự động.
            </p>
          </div>
        </div>

        {onResetSearch && (
          <Button
            variant="danger"
            size="sm"
            className="shrink-0 w-full sm:w-auto font-semibold"
            onClick={onResetSearch}
          >
            <RotateCcw className="w-4 h-4 mr-1.5" /> Chọn lại phòng
          </Button>
        )}
      </div>
    );
  }

  return (
    <div
      className={`p-3.5 rounded-2xl border transition-all duration-300 shadow-xs ${
        isWarning
          ? 'bg-rose-50/90 border-rose-300 text-rose-900 animate-pulse'
          : 'bg-amber-50/90 border-amber-300 text-amber-900'
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div
            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
              isWarning ? 'bg-rose-100 text-rose-600' : 'bg-amber-100 text-amber-700'
            }`}
          >
            {isWarning ? <AlertTriangle className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
          </div>
          <div>
            <span className="font-bold text-xs sm:text-sm block">
              {isWarning ? 'Sắp hết hạn giữ phòng tạm thời!' : 'Thời gian giữ phòng tự động:'}
            </span>
            <span className="text-[11px] opacity-80 hidden sm:inline">
              Vui lòng hoàn tất thanh toán trước khi hết giờ.
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`font-mono font-extrabold text-base sm:text-lg px-3 py-1 rounded-xl shadow-xs border ${
              isWarning
                ? 'bg-rose-600 text-white border-rose-700'
                : 'bg-white text-amber-800 border-amber-200'
            }`}
          >
            {formatted}
          </span>
        </div>
      </div>

      {/* Thanh tiến trình thời gian giữ phòng */}
      <div className="w-full h-1.5 bg-black/5 rounded-full overflow-hidden mt-3">
        <div
          className={`h-full transition-all duration-1000 ${
            isWarning ? 'bg-rose-500' : 'bg-amber-500'
          }`}
          style={{ width: `${Math.max(0, Math.min(100, progressPercent))}%` }}
        />
      </div>
    </div>
  );
};
