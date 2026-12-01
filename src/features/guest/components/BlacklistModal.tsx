import { usePermission } from '../../../hooks/usePermission';
import React, { useState } from 'react';
import { Modal } from '../../../components/ui/Modal';
import { Button } from '../../../components/ui/Button';
import { guestApi } from '../services/guestApi';
import type { GuestResponse } from '../types/guest.types';
import { ShieldAlert, UserCheck, AlertTriangle } from 'lucide-react';

interface BlacklistModalProps {
  isOpen: boolean;
  onClose: () => void;
  guest: GuestResponse | null;
  onSuccess: () => void;
}

export const BlacklistModal: React.FC<BlacklistModalProps> = ({
  isOpen,
  onClose,
  guest,
  onSuccess,
}) => {
  const { can } = usePermission();
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!guest) return null;

  const isCurrentlyBlacklisted = Boolean(guest.isBlacklisted);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isCurrentlyBlacklisted) {
      if (!reason.trim()) {
        setError('Vui lòng nhập lý do cụ thể để đưa khách hàng vào danh sách đen.');
        return;
      }
      if (reason.trim().length < 10) {
        setError('Lý do giải trình cần tối thiểu 10 ký tự.');
        return;
      }
    }

    setIsSubmitting(true);
    setError('');
    try {
      const res = await guestApi.toggleBlacklist(
        guest.id,
        reason.trim(),
        !isCurrentlyBlacklisted
      );

      if (res.success) {
        onSuccess();
        onClose();
      } else {
        setError(res.message || 'Thao tác không thành công. Vui lòng thử lại!');
      }
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || 'Lỗi hệ thống khi cập nhật trạng thái danh sách đen.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!can('manageBlacklist')) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        isCurrentlyBlacklisted
          ? `Gỡ Khỏi Danh Sách Đen: ${guest.fullName}`
          : `Đưa Vào Danh Sách Đen (Blacklist): ${guest.fullName}`
      }
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {isCurrentlyBlacklisted ? (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-start gap-3 text-emerald-900 text-xs">
            <UserCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold">Xác nhận phục hồi trạng thái khách hàng:</p>
              <p className="text-emerald-800">
                Khách hàng <strong>{guest.fullName}</strong> sẽ được gỡ khỏi danh sách đen và có thể đặt phòng, nhận phòng bình thường tại khách sạn.
              </p>
            </div>
          </div>
        ) : (
          <div className="p-4 bg-rose-50 border border-rose-300 rounded-2xl flex items-start gap-3 text-rose-900 text-xs">
            <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold">Cảnh báo hành động nghiêm trọng:</p>
              <p className="text-rose-800">
                Khi đưa vào danh sách đen, khách hàng <strong>{guest.fullName}</strong> sẽ bị chặn khi đặt phòng hoặc nhận phòng tại quầy cho đến khi được Ban Giám đốc phê duyệt.
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {!isCurrentlyBlacklisted && (
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Lý do đưa vào danh sách đen <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={3}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-rose-500 bg-slate-50 focus:bg-white transition-colors"
              placeholder="VD: Khách làm hỏng TV phòng 402, cố tình quỵt tiền và có thái độ gây rối..."
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                if (error) setError('');
              }}
              required
            />
          </div>
        )}

        <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100">
          <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Hủy bỏ
          </Button>

          <Button
            type="submit"
            variant={isCurrentlyBlacklisted ? 'primary' : 'danger'}
            isLoading={isSubmitting}
            className="font-bold"
          >
            {isCurrentlyBlacklisted ? 'Xác Nhận Gỡ Bỏ' : 'Xác Nhận Khóa Blacklist'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
