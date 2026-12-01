import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Tiện ích kết hợp class CSS linh hoạt và tự động giải quyết xung đột Tailwind CSS
 * Chuẩn công nghiệp được sử dụng trong hệ thống UI Component hiện đại
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
