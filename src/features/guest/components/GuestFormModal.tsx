import React, { useState } from 'react';
import { Modal } from '../../../components/ui/Modal';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { guestApi } from '../services/guestApi';
import type { GuestResponse, GuestCreateRequest } from '../types/guest.types';
import {
  ID_TYPE_OPTIONS,
  GENDER_OPTIONS,
  type IdTypeValue,
  type GenderType,
} from '../constants/guestConstants';
import {
  isValidCitizenId,
  isValidPassport,
  isValidPhone,
  isValidEmail,
} from '../../../utils/validationHelper';
import { AlertCircle, ShieldCheck } from 'lucide-react';

interface GuestFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  guestToEdit?: GuestResponse | null;
  onSuccess: () => void;
}

export const GuestFormModal: React.FC<GuestFormModalProps> = ({
  isOpen,
  onClose,
  guestToEdit,
  onSuccess,
}) => {
  const isEditMode = Boolean(guestToEdit);

  const buildInitialFormData = (guest?: GuestResponse | null): GuestCreateRequest =>
    guest
      ? {
          fullName: guest.fullName || '',
          phoneNumber: guest.phoneNumber || guest.phone || '',
          idType: guest.idType || 'CITIZEN_ID',
          idNumber: guest.idNumber || '',
          email: guest.email || '',
          gender: guest.gender || 'MALE',
          nationality: guest.nationality || 'Việt Nam',
          address: guest.address || '',
          preferences: guest.preferences || '',
        }
      : {
          fullName: '',
          phoneNumber: '',
          idType: 'CITIZEN_ID',
          idNumber: '',
          email: '',
          gender: 'MALE',
          nationality: 'Việt Nam',
          address: '',
          preferences: '',
        };

  const syncKey = `${isOpen}-${guestToEdit?.id ?? 'new'}`;
  const [prevSyncKey, setPrevSyncKey] = useState(syncKey);
  const [formData, setFormData] = useState<GuestCreateRequest>(() =>
    buildInitialFormData(guestToEdit)
  );

  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (prevSyncKey !== syncKey) {
    setPrevSyncKey(syncKey);
    setFormData(buildInitialFormData(guestToEdit));
    setError('');
  }

  const handleChange = (field: keyof GuestCreateRequest, val: string) => {
    setFormData((prev) => ({ ...prev, [field]: val }));
    if (error) setError('');
  };

  const validate = (): string | null => {
    if (!formData.fullName.trim()) return 'Vui lòng nhập họ và tên khách hàng.';
    if (!formData.phoneNumber.trim()) return 'Vui lòng nhập số điện thoại.';
    if (!isValidPhone(formData.phoneNumber.trim())) {
      return 'Số điện thoại không hợp lệ (Ví dụ: 0988776655 hoặc +84988776655).';
    }

    if (!formData.idNumber.trim()) return 'Vui lòng nhập số CCCD hoặc Passport.';

    if (formData.idType === 'CITIZEN_ID' && !isValidCitizenId(formData.idNumber.trim())) {
      return 'Số CCCD không hợp lệ (Bắt buộc đủ 12 chữ số theo quy chuẩn quốc gia).';
    }

    if (formData.idType === 'PASSPORT' && !isValidPassport(formData.idNumber.trim())) {
      return 'Số hộ chiếu không hợp lệ (Bắt buộc từ 6 đến 12 ký tự chữ và số).';
    }

    if (formData.email && !isValidEmail(formData.email.trim())) {
      return 'Định dạng email không hợp lệ.';
    }

    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsSubmitting(true);
    setError('');
    try {
      if (isEditMode && guestToEdit?.id) {
        await guestApi.updateGuest(guestToEdit.id, formData);
      } else {
        await guestApi.createGuest(formData);
      }
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || 'Lỗi khi lưu hồ sơ khách hàng. Vui lòng thử lại!');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditMode ? `Chỉnh Sửa Hồ Sơ: ${guestToEdit?.fullName}` : 'Thêm Khách Hàng Mới'}
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* 1. Họ tên và Số điện thoại */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Họ và tên khách hàng"
            required
            placeholder="VD: Nguyễn Văn An"
            value={formData.fullName}
            onChange={(e) => handleChange('fullName', e.target.value)}
          />

          <Input
            label="Số điện thoại"
            required
            placeholder="VD: 0988776655 hoặc +84..."
            value={formData.phoneNumber}
            onChange={(e) => handleChange('phoneNumber', e.target.value)}
          />
        </div>

        {/* 2. Loại giấy tờ và Số CCCD/Passport */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Select
            label="Loại định danh pháp lý"
            options={ID_TYPE_OPTIONS}
            value={formData.idType}
            onChange={(e) => handleChange('idType', e.target.value as IdTypeValue)}
          />

          <Input
            label={
              formData.idType === 'CITIZEN_ID'
                ? 'Số CCCD (12 chữ số)'
                : 'Số Hộ Chiếu (Passport)'
            }
            required
            placeholder={
              formData.idType === 'CITIZEN_ID' ? '001099001234' : 'B1234567'
            }
            value={formData.idNumber}
            onChange={(e) => handleChange('idNumber', e.target.value.toUpperCase())}
          />
        </div>

        {/* 3. Email, Giới tính và Quốc tịch */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Input
            label="Email liên hệ"
            type="email"
            placeholder="guest@example.com"
            value={formData.email || ''}
            onChange={(e) => handleChange('email', e.target.value)}
          />

          <Select
            label="Giới tính"
            options={GENDER_OPTIONS}
            value={formData.gender || 'MALE'}
            onChange={(e) => handleChange('gender', e.target.value as GenderType)}
          />

          <Input
            label="Quốc tịch"
            placeholder="Việt Nam"
            value={formData.nationality || 'Việt Nam'}
            onChange={(e) => handleChange('nationality', e.target.value)}
          />
        </div>

        {/* 4. Địa chỉ thường trú */}
        <Input
          label="Địa chỉ thường trú (Theo CCCD)"
          placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố"
          value={formData.address || ''}
          onChange={(e) => handleChange('address', e.target.value)}
        />

        {/* 5. Sở thích riêng & Lưu ý phục vụ */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Sở thích / Yêu cầu chăm sóc riêng (CRM Note):
          </label>
          <textarea
            rows={2}
            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 focus:bg-white transition-colors"
            placeholder="VD: Khách thích phòng tầng cao, dị ứng phấn hoa, yêu cầu gối lông vũ..."
            value={formData.preferences || ''}
            onChange={(e) => handleChange('preferences', e.target.value)}
          />
        </div>

        {/* 6. Action buttons */}
        <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
          <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Hủy bỏ
          </Button>
          <Button type="submit" variant="primary" isLoading={isSubmitting} className="font-bold">
            <ShieldCheck className="w-4 h-4 mr-1.5" />
            {isEditMode ? 'Cập Nhật Hồ Sơ' : 'Lưu Hồ Sơ Khách'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
