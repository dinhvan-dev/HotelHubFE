const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/hotelhub').replace(/\/$/, '');

/**
 * Chuẩn hóa URL ảnh từ Backend (đường dẫn tương đối /hotelhub/uploads/... hoặc /uploads/...)
 * cũng như URL tuyệt đối (https://..., data:..., blob:...).
 */
export function resolveMediaUrl(url?: string | null): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;

  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed;
  }

  if (trimmed.startsWith('/hotelhub/')) {
    if (API_BASE_URL === '/hotelhub') {
      return trimmed;
    }
    return `${API_BASE_URL}${trimmed.slice('/hotelhub'.length)}`;
  }

  if (trimmed.startsWith('/uploads/')) {
    return `${API_BASE_URL}${trimmed}`;
  }

  return trimmed;
}

/**
 * Gom danh sách ảnh duy nhất theo thứ tự ưu tiên: ảnh đại diện -> thư viện ảnh -> ảnh dự phòng.
 */
export function collectUniqueImages(
  coverImageUrl?: string | null,
  galleryImages?: Array<string | null | undefined> | null,
  fallbackCover?: string | null
): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  const push = (raw?: string | null) => {
    const trimmed = raw?.trim();
    if (!trimmed || seen.has(trimmed)) return;
    seen.add(trimmed);
    result.push(trimmed);
  };

  push(coverImageUrl);
  if (galleryImages) {
    for (const img of galleryImages) {
      push(img);
    }
  }
  if (result.length === 0) {
    push(fallbackCover);
  }
  return result;
}
