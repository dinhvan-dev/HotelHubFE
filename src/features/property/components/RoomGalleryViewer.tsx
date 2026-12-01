import React, { useState } from 'react';
import { BedDouble, ChevronLeft, ChevronRight } from 'lucide-react';
import { resolveMediaUrl } from '../../../utils/mediaUrl';

interface RoomGalleryViewerProps {
  images: string[];
  alt: string;
  badgeText?: string;
  heightClass?: string;
}

export const RoomGalleryViewer: React.FC<RoomGalleryViewerProps> = ({
  images,
  alt,
  badgeText,
  heightClass = 'h-60 sm:h-72',
}) => {
  const resolvedList = images
    .map((url) => resolveMediaUrl(url))
    .filter((url): url is string => Boolean(url));

  const [activeIndex, setActiveIndex] = useState(0);
  const [brokenUrls, setBrokenUrls] = useState<Set<string>>(() => new Set());

  const safeIndex = resolvedList.length > 0 ? Math.min(activeIndex, resolvedList.length - 1) : 0;
  const activeUrl = resolvedList[safeIndex];

  const handleStep = (delta: number) => {
    if (resolvedList.length <= 1) return;
    setActiveIndex((safeIndex + delta + resolvedList.length) % resolvedList.length);
  };

  if (resolvedList.length === 0) {
    return (
      <div
        className={`w-full ${heightClass} rounded-2xl bg-slate-100 border border-slate-200 flex flex-col items-center justify-center gap-2 text-slate-400`}
        role="img"
        aria-label={`Chưa có ảnh cho ${alt}`}
      >
        <BedDouble className="w-10 h-10 stroke-[1.5]" />
        <span className="text-xs font-medium">Chưa có hình ảnh phòng</span>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      <div className={`relative w-full ${heightClass} rounded-2xl overflow-hidden bg-slate-900 border border-slate-200`}>
        {activeUrl && !brokenUrls.has(activeUrl) ? (
          <img
            src={activeUrl}
            alt={`${alt} (${safeIndex + 1}/${resolvedList.length})`}
            onError={() =>
              setBrokenUrls((prev) => {
                const next = new Set(prev);
                next.add(activeUrl);
                return next;
              })
            }
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="h-full w-full flex flex-col items-center justify-center text-slate-400 gap-2 bg-slate-100">
            <BedDouble className="w-10 h-10" />
            <span className="text-xs">Không tải được ảnh</span>
          </div>
        )}

        {badgeText && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-slate-950/75 backdrop-blur-xs text-white text-[11px] font-bold border border-white/15">
            {badgeText}
          </span>
        )}

        {resolvedList.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => handleStep(-1)}
              aria-label="Ảnh trước"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-slate-950/65 hover:bg-slate-950/85 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => handleStep(1)}
              aria-label="Ảnh tiếp theo"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-slate-950/65 hover:bg-slate-950/85 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
            <span className="absolute bottom-3 right-3 px-2.5 py-0.5 rounded-full bg-slate-950/75 text-white text-xs font-bold">
              {safeIndex + 1} / {resolvedList.length}
            </span>
          </>
        )}
      </div>

      {resolvedList.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {resolvedList.map((url, idx) => (
            <button
              key={`${url}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Xem ảnh ${idx + 1}`}
              className={`relative shrink-0 w-16 h-12 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                idx === safeIndex
                  ? 'border-blue-600 ring-2 ring-blue-500/30 opacity-100'
                  : 'border-transparent opacity-70 hover:opacity-100'
              }`}
            >
              <img src={url} alt={`${alt} thu nhỏ ${idx + 1}`} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
