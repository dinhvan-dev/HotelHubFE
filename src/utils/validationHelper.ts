/**
 * Danh sách mã tỉnh/thành phố hợp lệ trên CCCD 12 số của Bộ Công An (001 - 096)
 */
const VALID_PROVINCE_CODES = new Set([
  '001', '002', '004', '006', '008', '010', '011', '012', '014', '015', '017', '019', '020', '022', '024',
  '025', '026', '027', '030', '031', '033', '034', '035', '036', '037', '038', '040', '042', '044', '045',
  '046', '048', '049', '051', '052', '054', '056', '058', '060', '062', '064', '066', '067', '068', '070',
  '072', '074', '075', '077', '079', '080', '082', '083', '084', '086', '087', '089', '091', '092', '093',
  '094', '095', '096'
]);

/**
 * Kiểm tra tính hợp lệ của Căn cước công dân (CCCD) Việt Nam 12 chữ số
 * Theo quy chuẩn cấu trúc của Cục Cảnh sát QLHC về TTXH:
 * - 3 số đầu: Mã tỉnh/thành phố khai sinh hợp lệ (001 - 096)
 * - Số thứ 4: Mã thế kỷ và giới tính (0 đến 9)
 * - 2 số tiếp: 2 số cuối năm sinh (00 đến 99)
 * - 6 số cuối: Dãy số ngẫu nhiên
 */
export function isValidCitizenId(idNumber: string): boolean {
  if (!idNumber) return false;
  const cleaned = idNumber.trim();

  // 1. Phải đúng 12 chữ số
  if (!/^\d{12}$/.test(cleaned)) {
    return false;
  }

  // 2. Không được là dãy số lặp (VD: 000000000000, 111111111111...)
  if (/^(\d)\1{11}$/.test(cleaned)) {
    return false;
  }

  // 3. Kiểm tra mã tỉnh thành (3 ký tự đầu)
  const provinceCode = cleaned.slice(0, 3);
  if (!VALID_PROVINCE_CODES.has(provinceCode)) {
    return false;
  }

  return true;
}

/**
 * Kiểm tra số điện thoại di động Việt Nam hợp lệ
 * Chấp nhận: 10 chữ số bắt đầu bằng 03, 05, 07, 08, 09 hoặc dạng quốc tế +84
 */
export function isValidPhone(phone: string): boolean {
  if (!phone) return false;
  const cleaned = phone.replace(/[\s.-]/g, '');
  const vietnamesePhoneRegex = /^(0|\+84)(3[2-9]|5[2689]|7[06-9]|8[1-9]|9[0-9])[0-9]{7}$/;
  return vietnamesePhoneRegex.test(cleaned);
}

// Alias tương thích
export const isValidVietnamesePhone = isValidPhone;

/**
 * Kiểm tra số Hộ chiếu (Passport) hợp lệ (1 ký tự chữ cái hoa + 7 hoặc 8 số)
 */
export function isValidPassport(passport: string): boolean {
  if (!passport) return false;
  const cleaned = passport.trim().toUpperCase();
  const passportRegex = /^[A-Z][0-9]{7,8}$/;
  return passportRegex.test(cleaned);
}

/**
 * Kiểm tra định dạng địa chỉ Email
 */
export function isValidEmail(email: string): boolean {
  if (!email) return false;
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email.trim());
}

/**
 * Chuẩn hóa số điện thoại về định dạng 10 số (chuyển +84 thành 0)
 */
export function sanitizePhone(phone: string): string {
  if (!phone) return '';
  let cleaned = phone.replace(/[\s.-]/g, '');
  if (cleaned.startsWith('+84')) {
    cleaned = '0' + cleaned.slice(3);
  }
  return cleaned;
}
