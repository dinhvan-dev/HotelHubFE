import { usePermission } from '../../../hooks/usePermission';
import React, { useState } from 'react';
import type { GuestResponse } from '../types/guest.types';
import { formatDate } from '../../../utils/formatDate';
import {
  Users,
  ShieldAlert,
  CheckCircle,
  Crown,
  Eye,
  EyeOff,
  Edit2,
  UserCheck,
} from 'lucide-react';

interface GuestTableProps {
  guests: GuestResponse[];
  onViewDetail: (guest: GuestResponse) => void;
  onEditGuest: (guest: GuestResponse) => void;
  onToggleBlacklist: (guest: GuestResponse) => void;
}

export const GuestTable: React.FC<GuestTableProps> = ({
  guests,
  onViewDetail,
  onEditGuest,
  onToggleBlacklist,
}) => {
  const { can } = usePermission();
  // Trạng thái mở mặt nạ PII (che giấu CCCD / SĐT bảo vệ dữ liệu cá nhân)
  const [unmaskedRows, setUnmaskedRows] = useState<Record<string, boolean>>({});

  const toggleMask = (id: string) => {
    setUnmaskedRows((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const maskIdNumber = (idNum: string, isUnmasked: boolean) => {
    if (isUnmasked || !idNum || idNum.length < 6) return idNum;
    return `${idNum.slice(0, 6)}******`;
  };

  const maskPhone = (phone: string, isUnmasked: boolean) => {
    if (isUnmasked || !phone || phone.length < 7) return phone;
    return `${phone.slice(0, 4)}***${phone.slice(-3)}`;
  };

  // Xác định phân hạng khách hàng
  const getLoyaltyBadge = (guest: GuestResponse) => {
    const bookings = guest.totalBookings || 0;
    if (guest.vip || bookings >= 10) {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-black px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 shadow-xs">
          <Crown className="w-3.5 h-3.5 text-amber-600 fill-amber-500" /> VIP PLATINUM
        </span>
      );
    }
    if (bookings >= 5) {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
          GOLD ({bookings} lượt)
        </span>
      );
    }
    if (bookings >= 3) {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
          SILVER ({bookings} lượt)
        </span>
      );
    }
    return (
      <span className="text-[11px] text-slate-400 font-medium">
        {bookings > 0 ? `${bookings} lượt` : 'Khách mới'}
      </span>
    );
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50/80 text-slate-700 font-bold border-b border-slate-200 text-xs uppercase tracking-wider">
            <tr>
              <th className="p-3.5">Họ Và Tên</th>
              <th className="p-3.5">Số Điện Thoại</th>
              <th className="p-3.5">Định Danh (CCCD/Passport)</th>
              <th className="p-3.5">Hạng Thành Viên</th>
              <th className="p-3.5">Trạng Thái</th>
              <th className="p-3.5">Ngày Tham Gia</th>
              <th className="p-3.5 text-right">Thao Tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {guests.map((g) => {
              const isUnmasked = Boolean(unmaskedRows[g.id]);
              const rawPhone = g.phoneNumber || g.phone || '';

              return (
                <tr key={g.id} className="hover:bg-slate-50/80 transition-colors">
                  {/* Họ tên & VIP Icon */}
                  <td className="p-3.5">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-xs shrink-0">
                        {g.fullName.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <span className="font-bold text-slate-900 block">{g.fullName}</span>
                        {g.email && <span className="text-[11px] text-slate-400">{g.email}</span>}
                      </div>
                    </div>
                  </td>

                  {/* Số điện thoại (Masking) */}
                  <td className="p-3.5 text-slate-700">
                    <span className="font-mono text-xs font-semibold">
                      {maskPhone(rawPhone, isUnmasked)}
                    </span>
                  </td>

                  {/* CCCD / Passport (Masking kèm nút mở mặt nạ) */}
                  <td className="p-3.5 text-slate-700">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold">
                        <span className="font-bold text-slate-400 mr-1 text-[11px]">
                          [{g.idType === 'CITIZEN_ID' ? 'CCCD' : g.idType}]
                        </span>
                        {maskIdNumber(g.idNumber, isUnmasked)}
                      </span>

                      <button
                        type="button"
                        onClick={() => toggleMask(g.id)}
                        className="p-1 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                        title={isUnmasked ? 'Che giấu thông tin' : 'Hiển thị đầy đủ số'}
                      >
                        {isUnmasked ? (
                          <EyeOff className="w-3.5 h-3.5" />
                        ) : (
                          <Eye className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </td>

                  {/* Phân hạng Loyalty */}
                  <td className="p-3.5">{getLoyaltyBadge(g)}</td>

                  {/* Trạng thái Blacklist */}
                  <td className="p-3.5">
                    {g.isBlacklisted ? (
                      <span
                        className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-200"
                        title={g.blacklistReason || 'Danh sách đen'}
                      >
                        <ShieldAlert className="w-3.5 h-3.5" /> Blacklisted
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-600" /> Hợp lệ
                      </span>
                    )}
                  </td>

                  {/* Ngày tạo */}
                  <td className="p-3.5 text-slate-500 text-xs">
                    {formatDate(g.createdAt)}
                  </td>

                  {/* Cột thao tác */}
                  <td className="p-3.5 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onViewDetail(g)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                        title="Xem chi tiết hồ sơ & lịch sử"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onEditGuest(g)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                        title="Chỉnh sửa thông tin"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        hidden={!can('manageBlacklist')}
                        onClick={() => onToggleBlacklist(g)}
                        className={`p-1.5 rounded-lg transition-colors ${
                          g.isBlacklisted
                            ? 'text-emerald-600 hover:bg-emerald-50'
                            : 'text-rose-500 hover:bg-rose-50'
                        }`}
                        title={
                          g.isBlacklisted
                            ? 'Gỡ khỏi danh sách đen'
                            : 'Đưa vào danh sách đen (Blacklist)'
                        }
                      >
                        {g.isBlacklisted ? (
                          <UserCheck className="w-4 h-4" />
                        ) : (
                          <ShieldAlert className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}

            {guests.length === 0 && (
              <tr>
                <td colSpan={7} className="p-12 text-center text-slate-400">
                  <Users className="w-10 h-10 mx-auto mb-2 opacity-40 text-slate-400" />
                  <p className="font-bold text-slate-700 text-sm">
                    Không tìm thấy hồ sơ khách hàng phù hợp
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Hãy thử thay đổi từ khóa tìm kiếm hoặc bấm Thêm Khách Hàng mới
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
