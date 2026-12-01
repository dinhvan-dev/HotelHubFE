import type { RoomTypeResponse } from '../features/property/types/room.types';

/**
 * Thư viện hình ảnh độ phân giải cao chuẩn Resort 5 sao cho từng hạng phòng.
 * Đảm bảo tính nhất quán (Single Source of Truth) giữa Trang chủ, Danh mục phòng và Đặt phòng.
 */
export const DEFAULT_ROOM_IMAGES: Record<string, string> = {
  STD: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=700&q=80',
  SUP: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=700&q=80',
  DLX: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=700&q=80',
  SUT: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=700&q=80',
};

/**
 * Danh mục hạng phòng tiêu chuẩn resort 5 sao dùng làm dữ liệu fallback và hiển thị.
 */
export const FALLBACK_ROOM_TYPES: RoomTypeResponse[] = [
  {
    id: '1',
    code: 'STD',
    name: 'Standard Nature Room',
    basePrice: 500000,
    maxOccupancy: 2,
    sizeM2: 26,
    imageUrl: DEFAULT_ROOM_IMAGES.STD,
    description: 'Phòng tiêu chuẩn ấm cúng giữa khu vườn nhiệt đới xanh mát, đầy đủ tiện nghi thiết yếu cho kỳ nghỉ thư thái.',
    active: true,
    amenities: ['Wi-Fi tốc độ cao', 'Điều hòa 2 chiều', 'Smart TV 4K', 'Bình nước nóng'],
  },
  {
    id: '2',
    code: 'SUP',
    name: 'Superior Garden & City View',
    basePrice: 850000,
    maxOccupancy: 2,
    sizeM2: 34,
    imageUrl: DEFAULT_ROOM_IMAGES.SUP,
    description: 'Phòng cao cấp hướng tầm nhìn vườn sinh thái và phố biển thoáng đãng, giường King size êm ái cùng minibar miễn phí.',
    active: true,
    amenities: ['View vườn & biển', 'Giường King Size', 'Minibar miễn phí nước', 'Bồn tắm đứng'],
  },
  {
    id: '3',
    code: 'DLX',
    name: 'Deluxe Ocean View Balcony',
    basePrice: 1500000,
    maxOccupancy: 3,
    sizeM2: 48,
    imageUrl: DEFAULT_ROOM_IMAGES.DLX,
    description: 'Không gian nghỉ dưỡng sang trọng có ban công riêng nhìn thẳng ra biển bãi Dài, bồn tắm nằm cao cấp và bữa sáng buffet.',
    active: true,
    amenities: ['Ban công hướng biển', 'Bồn tắm nằm cao cấp', 'Bữa sáng buffet', 'Smart TV 4K'],
  },
  {
    id: '4',
    code: 'SUT',
    name: 'Executive Presidential Ocean Suite',
    basePrice: 2800000,
    maxOccupancy: 4,
    sizeM2: 88,
    imageUrl: DEFAULT_ROOM_IMAGES.SUT,
    description: 'Căn hộ Suite hoàng gia đẳng cấp thượng lưu với phòng khách riêng biệt, quầy bar cá nhân và đặc quyền phục vụ 24/7.',
    active: true,
    amenities: ['Phòng khách riêng', 'Quầy bar mini', 'Check-in tại phòng', 'Dịch vụ quản gia 24/7'],
  },
];
