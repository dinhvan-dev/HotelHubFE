const PREFIX = 'hotelhub_';

interface StorageEnvelope<T> {
  value: T;
  expiresAt: number | null; // Timestamp ms khi hết hạn, null nếu vĩnh viễn
}

function getItem<T>(key: string, defaultValue: T | null = null): T | null {
  try {
    const fullKey = `${PREFIX}${key}`;
    const raw = localStorage.getItem(fullKey) ?? localStorage.getItem(key);
    if (raw === null) return defaultValue;

    const parsed = JSON.parse(raw) as StorageEnvelope<T> | T;

    // Kiểm tra nếu là cấu trúc bọc có TTL (StorageEnvelope)
    if (typeof parsed === 'object' && parsed !== null && 'value' in parsed && 'expiresAt' in parsed) {
      const envelope = parsed as StorageEnvelope<T>;
      if (envelope.expiresAt !== null && Date.now() > envelope.expiresAt) {
        // Đã quá hạn TTL -> Dọn dẹp bộ nhớ ngay lập tức
        localStorage.removeItem(fullKey);
        localStorage.removeItem(key);
        return defaultValue;
      }
      return envelope.value;
    }

    // Tương thích ngược với các giá trị cũ không bọc TTL
    return parsed as T;
  } catch {
    return defaultValue;
  }
}

function getString(key: string, defaultValue: string = ''): string {
  const val = getItem<string>(key, defaultValue);
  return typeof val === 'string' ? val : defaultValue;
}

function setItem<T>(key: string, value: T, ttlMs?: number): boolean {
  try {
    const envelope: StorageEnvelope<T> = {
      value,
      expiresAt: ttlMs ? Date.now() + ttlMs : null,
    };
    localStorage.setItem(`${PREFIX}${key}`, JSON.stringify(envelope));
    return true;
  } catch {
    return false;
  }
}

function removeItem(key: string): void {
  try {
    localStorage.removeItem(`${PREFIX}${key}`);
    localStorage.removeItem(key);
  } catch {
    // Ignore storage remove errors
  }
}

function clearAll(): void {
  try {
    localStorage.clear();
  } catch {
    // Ignore storage clear errors
  }
}

/**
 * Tiện ích truy xuất LocalStorage an toàn hỗ trợ Time-To-Live (TTL)
 * Tự động xóa dữ liệu quá hạn để chống tràn bộ nhớ và chống dữ liệu cũ (stale data)
 */
export const storage = {
  get: getItem,
  getString,
  set: setItem,
  remove: removeItem,
  clear: clearAll,
};
