import React from 'react';
import { RoomTypeDetails } from './RoomTypeDetails';
import type { RoomTypeResponse } from '../types/room.types';
import { formatCurrency } from '../../../utils/formatCurrency';
import { Users, Bed, Check, Star, Sparkles } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { DEFAULT_ROOM_IMAGES } from '../../../constants/roomMasterData';

interface RoomTypeListProps {
  roomTypes: RoomTypeResponse[];
  onSelect?: (roomType: RoomTypeResponse) => void;
  actionText?: string;
}

export const RoomTypeList: React.FC<RoomTypeListProps> = ({
  roomTypes,
  onSelect,
  actionText = 'Xem & Đặt phòng này',
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {roomTypes.map((rt) => {
        const fallback =
          (DEFAULT_ROOM_IMAGES && DEFAULT_ROOM_IMAGES[rt.code]) ||
          'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=700&q=80';
        const imageUrl = rt.imageUrl || fallback;

        return (
          <div
            key={rt.id}
            className="bg-white rounded-3xl shadow-sm hover:shadow-xl border border-slate-200/90 overflow-hidden flex flex-col transition-all duration-300 group"
          >
            {/* Hình ảnh phòng & Badge nghỉ dưỡng 5 sao */}
            <div className="h-56 bg-slate-100 relative overflow-hidden">
              <img
                src={imageUrl}
                alt={rt.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />

              {/* Huy hiệu hạng phòng */}
              <div className="absolute top-3.5 left-3.5 flex items-center gap-1.5">
                {rt.roomCategoryName ? (
                  <span className="px-3 py-1 bg-blue-600/95 backdrop-blur-md rounded-full text-white text-xs font-bold shadow-xs">
                    Hạng {rt.roomCategoryName}
                  </span>
                ) : (
                  <div className="px-3 py-1 bg-white/95 backdrop-blur-md rounded-full text-slate-900 text-xs font-bold flex items-center gap-1 shadow-xs">
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                    <span>{rt.code}</span>
                  </div>
                )}
              </div>

              {/* Ưu đãi đặc quyền */}
              <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-white text-xs">
                <span className="font-medium flex items-center gap-1 text-emerald-300">
                  <Sparkles className="w-3.5 h-3.5" /> Bao gồm ăn sáng
                </span>
                <span className="text-[11px] bg-blue-600/90 px-2 py-0.5 rounded-md font-semibold">
                  Hủy miễn phí 24h
                </span>
              </div>
            </div>

            {/* Nội dung chi tiết */}
            <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <h3 className="font-extrabold text-xl text-slate-900 group-hover:text-blue-600 transition-colors">
                  {rt.name}
                </h3>

                <p className="text-xs text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">
                  {rt.description || 'Không gian nghỉ dưỡng sang trọng, ban công thoáng đãng và đầy đủ tiện nghi tiêu chuẩn 5 sao.'}
                </p>

                {/* Tiêu chuẩn phòng */}
                <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600 my-4 py-3 border-y border-slate-100">
                  <span className="flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-blue-600" /> Tối đa {rt.maxOccupancy} người lớn
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Bed className="w-4 h-4 text-blue-600" /> {rt.bedConfiguration || 'Giường tiêu chuẩn'}
                  </span>
                </div>

                {/* Tiện ích nổi bật */}
                <div className="flex flex-wrap gap-1.5">
                  {(rt.amenities || ['Wi-Fi tốc độ cao', 'Điều hòa 2 chiều', 'TV 4K', 'Minibar miễn phí'])
                    .slice(0, 3)
                    .map((item, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200/80 text-slate-600 text-[11px] font-medium"
                      >
                        ✓ {item}
                      </span>
                    ))}
                </div>
              </div>

              {/* Giá & Nút đặt */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-slate-400 block font-medium">Giá trực tiếp từ</span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-xl font-black text-blue-600">
                      {formatCurrency(rt.basePrice)}
                    </span>
                    <span className="text-xs text-slate-500">/ đêm</span>
                  </div>
                </div>

                {onSelect && (
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => onSelect(rt)}
                    className="font-bold rounded-xl shadow-xs hover:shadow-md cursor-pointer"
                  >
                    <Check className="w-4 h-4 mr-1" /> {actionText}
                  </Button>
                )}
              </div>
              <RoomTypeDetails roomType={rt} />
            </div>
          </div>
        );
      })}
    </div>
  );
};
