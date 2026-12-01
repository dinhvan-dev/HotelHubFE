import React, { useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import type { ExtraChargePayload } from '../types/frontoffice.types';
import { formatCurrency } from '../../../utils/formatCurrency';
import { PlusCircle } from 'lucide-react';

interface ExtraChargesFormProps {
  bookingCode: string;
  onSubmit: (payload: ExtraChargePayload) => Promise<void>;
  onCancel?: () => void;
}

export const ExtraChargesForm: React.FC<ExtraChargesFormProps> = ({
  bookingCode,
  onSubmit,
  onCancel,
}) => {
  const [chargeType, setChargeType] = useState<ExtraChargePayload['chargeType']>('MINIBAR');
  const [description, setDescription] = useState('');
  const [unitPrice, setUnitPrice] = useState<number>(30000);
  const [quantity, setQuantity] = useState<number>(1);
  const [isLoading, setIsLoading] = useState(false);

  const totalAmount = (Number(unitPrice) || 0) * (Number(quantity) || 1);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await onSubmit({
        bookingCode,
        chargeType,
        description: description.trim(),
        unitPrice: Number(unitPrice),
        quantity: Number(quantity),
        amount: totalAmount,
      });
      setDescription('');
      setUnitPrice(30000);
      setQuantity(1);
    } finally {
      setIsLoading(false);
    }
  };

  const chargeTypeOptions = [
    { value: 'MINIBAR', label: 'Minibar (Bánh, nước ngọt, bia trong tủ lạnh)' },
    { value: 'LAUNDRY', label: 'Giặt ủi quần áo (Laundry)' },
    { value: 'ROOM_SERVICE', label: 'Dịch vụ ăn uống tại phòng (Room Service)' },
    { value: 'DAMAGE', label: 'Bồi thường tài sản hỏng hóc' },
    { value: 'OTHER', label: 'Phụ thu khác (Trả phòng muộn, thêm người...)' },
  ];

  return (
    <form onSubmit={handleSubmit} className="p-4 bg-slate-50/80 rounded-2xl border border-slate-200 space-y-3.5">
      <div className="flex items-center justify-between border-b border-slate-200 pb-2">
        <h4 className="font-bold text-sm text-slate-800 flex items-center gap-1.5">
          <PlusCircle className="w-4 h-4 text-blue-600" />
          <span>Thêm Phụ Thu Dịch Vụ Vào Đơn: {bookingCode}</span>
        </h4>
        <span className="text-xs font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
          {formatCurrency(totalAmount)}
        </span>
      </div>

      <Select
        label="Loại dịch vụ phát sinh"
        options={chargeTypeOptions}
        value={chargeType}
        onChange={(e) => setChargeType(e.target.value as ExtraChargePayload['chargeType'])}
        required
      />

      <Input
        label="Mô tả chi tiết đồ dùng / dịch vụ"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Ví dụ: 02 lon bia Tiger, 01 gói snack khoai tây..."
        required
      />

      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Đơn giá (VNĐ)"
          type="number"
          min={0}
          step={5000}
          value={unitPrice}
          onChange={(e) => setUnitPrice(Math.max(0, Number(e.target.value)))}
          required
        />

        <Input
          label="Số lượng"
          type="number"
          min={1}
          max={99}
          value={quantity}
          onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
          required
        />
      </div>

      <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
        {onCancel && (
          <Button type="button" variant="outline" size="sm" onClick={onCancel} disabled={isLoading}>
            Hủy bỏ
          </Button>
        )}
        <Button type="submit" variant="primary" size="sm" isLoading={isLoading}>
          Ghi nhận vào hóa đơn
        </Button>
      </div>
    </form>
  );
};
