import type { MoneyAmount } from '../types/api.types';

/**
 * Định dạng số tiền sang chuẩn tiền tệ Việt Nam Đồng (VND)
 * Ví dụ: 1500000 -> "1.500.000 ₫"
 */
export function formatCurrency(amount: MoneyAmount | null | undefined): string {
  if (amount == null || isNaN(amount)) return '0 ₫';
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

/**
 * Định dạng số tiền dạng rút gọn phục vụ hiển thị trên đồ thị, thẻ thống kê nhỏ
 * Ví dụ: 1500000 -> "1.5 tr", 500000 -> "500k"
 */
export function formatCompactCurrency(amount: MoneyAmount | null | undefined): string {
  if (amount == null || isNaN(amount)) return '0';
  if (amount >= 1_000_000_000) {
    return `${(amount / 1_000_000_000).toFixed(1).replace(/\.0$/, '')} tỷ`;
  }
  if (amount >= 1_000_000) {
    return `${(amount / 1_000_000).toFixed(1).replace(/\.0$/, '')} tr`;
  }
  if (amount >= 1_000) {
    return `${(amount / 1_000).toFixed(0)}k`;
  }
  return amount.toString();
}

/**
 * Chuyển đổi chuỗi tiền tệ người dùng nhập về dạng số nguyên VNĐ (MoneyAmount)
 * Ví dụ: "1.500.000" hoặc "1,500,000 đ" -> 1500000
 */
export function parseCurrency(input: string): MoneyAmount {
  if (!input) return 0;
  const cleaned = input.replace(/[^0-9-]/g, '');
  const parsed = parseInt(cleaned, 10);
  return isNaN(parsed) ? 0 : parsed;
}

/**
 * Chuyển đổi chuỗi tiền tệ hỗ trợ cả số lẻ thập phân (ví dụ tiền USD)
 * Ví dụ: "$150.50" -> 150.50
 */
export function parseDecimalCurrency(input: string): number {
  if (!input) return 0;
  const cleaned = input.replace(/[^0-9.-]/g, '');
  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? 0 : parsed;
}

/**
 * Ước tính số tiền cọc để hiển thị gợi ý trên giao diện (Estimate Deposit)
 * ⚠️ LƯU Ý NGHIỆP VỤ FINTECH: Đây chỉ là số tiền ước tính để hiển thị cho khách.
 * Số tiền cọc chính thức thanh toán qua VNPAY luôn do Backend Spring Boot phê duyệt và trả về.
 *
 * @param total Tổng tiền phòng
 * @param percentage Tỷ lệ đặt cọc (mặc định 30%)
 */
export function estimateDeposit(total: MoneyAmount, percentage: number = 0.3): MoneyAmount {
  if (!total || total <= 0) return 0;
  const raw = total * percentage;
  return Math.ceil(raw / 1000) * 1000;
}

/**
 * Alias cho estimateDeposit để tương thích ngược
 */
export const calculateDeposit = estimateDeposit;
