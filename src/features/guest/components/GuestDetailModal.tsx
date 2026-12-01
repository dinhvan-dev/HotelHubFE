import { usePermission } from '../../../hooks/usePermission';
import { GuestHistory } from './GuestHistory';
import React from 'react';
import { Modal } from '../../../components/ui/Modal';
import { Button } from '../../../components/ui/Button';
import type { GuestResponse } from '../types/guest.types';
import { formatDate } from '../../../utils/formatDate';
import {
  User,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Crown,
  ShieldAlert,
  Sparkles,
  Globe,
} from 'lucide-react';

interface GuestDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  guest: GuestResponse | null;
  onEdit: (guest: GuestResponse) => void;
  onToggleBlacklist: (guest: GuestResponse) => void;
}

export const GuestDetailModal: React.FC<GuestDetailModalProps> = ({
  isOpen,
  onClose,
  guest,
  onEdit,
  onToggleBlacklist,
}) => {
  const { can } = usePermission();
  if (!guest) return null;

  const isVip = guest.vip || (guest.totalBookings || 0) >= 10;
  const rawPhone = guest.phoneNumber || guest.phone || 'Chưa cập nhật';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Hồ Sơ Khách Hàng: ${guest.fullName}`}
      maxWidth="lg"
    >
      <div className="space-y-6">
        <GuestHistory key={guest.id} guest={guest} onDeleted={onClose} />
        {/* 1. Header Tóm tắt định danh & Hạng thành viên */}
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white font-black text-lg flex items-center justify-center shrink-0 shadow-xs">
              {guest.fullName.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base text-slate-900">{guest.fullName}</h3>
                {isVip && (
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold text-xs flex items-center gap-1 border border-amber-300">
                    <Crown className="w-3.5 h-3.5 text-amber-600 fill-amber-500" /> VIP
                  </span>
                )}
              </div>
              <span className="text-xs text-slate-400">
                Thành viên từ: {formatDate(guest.createdAt)} • Tổng: {guest.totalBookings || 0} lần lưu trú
              </span>
            </div>
          </div>

          <div>
            {guest.isBlacklisted ? (
              <span className="px-3 py-1 rounded-full bg-rose-100 text-rose-800 font-bold text-xs flex items-center gap-1 border border-rose-300">
                <ShieldAlert className="w-3.5 h-3.5" /> DANH SÁCH ĐEN
              </span>
            ) : (
              <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center gap-1 border border-emerald-200">
                Khách hàng hợp lệ
              </span>
            )}
          </div>
        </div>

        {/* Cảnh báo Blacklist nếu có */}
        {guest.isBlacklisted && (
          <div className="p-4 bg-rose-50 border border-rose-300 rounded-2xl text-rose-900 text-xs space-y-1">
            <strong className="flex items-center gap-1.5 font-bold text-rose-800 text-sm">
              <ShieldAlert className="w-4 h-4 text-rose-600" /> Lý do đưa vào danh sách đen:
            </strong>
            <p className="pl-6 text-slate-700">
              {guest.blacklistReason || 'Không có lý do cụ thể được ghi nhận.'}
            </p>
          </div>
        )}

        {/* 2. Chi tiết Định danh & Thông tin cá nhân */}
        <div className="bg-white p-4 border border-slate-200 rounded-2xl space-y-3">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-blue-600" /> Thông Tin Nhân Thân & Pháp Lý
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
            <div>
              <span className="text-slate-400 block text-[11px]">Loại định danh:</span>
              <strong className="text-slate-800 font-semibold">
                {guest.idType === 'CITIZEN_ID' ? 'Căn cước công dân (CCCD)' : 'Hộ chiếu (Passport)'}
              </strong>
            </div>

            <div>
              <span className="text-slate-400 block text-[11px]">Số định danh (CCCD/Passport):</span>
              <strong className="font-mono text-blue-700 font-bold text-sm">
                {guest.idNumber}
              </strong>
            </div>

            <div>
              <span className="text-slate-400 block text-[11px]">Quốc tịch:</span>
              <span className="text-slate-800 font-medium flex items-center gap-1">
                <Globe className="w-3 h-3 text-slate-400" /> {guest.nationality || 'Việt Nam'}
              </span>
            </div>

            <div>
              <span className="text-slate-400 block text-[11px]">Số điện thoại:</span>
              <span className="text-slate-800 font-medium flex items-center gap-1">
                <Phone className="w-3 h-3 text-slate-400" /> {rawPhone}
              </span>
            </div>

            <div>
              <span className="text-slate-400 block text-[11px]">Email liên hệ:</span>
              <span className="text-slate-800 font-medium flex items-center gap-1">
                <Mail className="w-3 h-3 text-slate-400" /> {guest.email || 'Chưa cập nhật'}
              </span>
            </div>

            <div>
              <span className="text-slate-400 block text-[11px]">Ngày sinh:</span>
              <span className="text-slate-800 font-medium flex items-center gap-1">
                <Calendar className="w-3 h-3 text-slate-400" />
                {guest.dateOfBirth ? formatDate(guest.dateOfBirth) : 'Chưa cập nhật'}
              </span>
            </div>
          </div>

          {guest.address && (
            <div className="pt-2 border-t border-slate-100 text-xs text-slate-600 flex items-start gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
              <span>
                <strong>Địa chỉ thường trú:</strong> {guest.address}
              </span>
            </div>
          )}
        </div>

        {/* 3. Sở thích riêng & Lưu ý chăm sóc khách hàng (Preferences) */}
        <div className="bg-white p-4 border border-slate-200 rounded-2xl space-y-2">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Sở Thích & Yêu Cầu Chăm Sóc Riêng
          </h4>

          {guest.preferences ? (
            <p className="text-xs text-slate-700 bg-amber-50/70 border border-amber-200/60 p-3 rounded-xl font-medium">
              {guest.preferences}
            </p>
          ) : (
            <p className="text-xs text-slate-400 italic">
              Chưa có ghi chú về thói quen hay sở thích riêng của khách hàng này.
            </p>
          )}
        </div>

        {/* 4. Hành động */}
        <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100">
          <Button
            hidden={!can('manageBlacklist')}
            variant={guest.isBlacklisted ? 'primary' : 'danger'}
            size="sm"
            onClick={() => {
              onClose();
              onToggleBlacklist(guest);
            }}
          >
            {guest.isBlacklisted ? 'Gỡ khỏi Blacklist' : 'Đưa vào Danh Sách Đen'}
          </Button>

          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={onClose}>
              Đóng
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                onClose();
                onEdit(guest);
              }}
            >
              Chỉnh Sửa Hồ Sơ
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
