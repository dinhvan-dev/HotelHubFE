import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { propertyApi } from '../services/propertyApi';
import type { RoomTypeResponse } from '../types/room.types';
import { Button } from '../../../components/ui/Button';
import { Modal } from '../../../components/ui/Modal';
import { formatCurrency } from '../../../utils/formatCurrency';

export function RoomTypeDetails({ roomType }: { roomType: RoomTypeResponse }) {
  const [open, setOpen] = useState(false);
  const id = roomType.id || roomType.roomTypeId;
  const query = useQuery({ queryKey: ['roomTypeDetails', id || roomType.code], enabled: open, queryFn: async () => {
    const response = id ? await propertyApi.getRoomTypeById(id) : await propertyApi.getRoomTypeByCode(roomType.code);
    if (!response.success) throw new Error(response.message);
    return response.data;
  }});
  return <><Button type="button" variant="outline" className="my-3" onClick={() => setOpen(true)} aria-label={`Xem chi tiết ${roomType.name}`}>Xem chi tiết</Button><Modal isOpen={open} onClose={() => setOpen(false)} title={roomType.name}>
    {query.isPending ? <p role="status">Đang tải thông tin…</p> : query.isError ? <p role="alert">Không tải được chi tiết. <button onClick={() => query.refetch()}>Thử lại</button></p> : <div className="space-y-4 text-sm text-slate-700">
      {query.data?.roomCategoryName && <p><span className="text-slate-500">Hạng phòng:</span> <strong className="text-blue-700">{query.data.roomCategoryName}</strong></p>}
      <p>{query.data?.description || 'Chưa có mô tả.'}</p>
      <div className="grid grid-cols-2 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
        <p><strong>Sức chứa:</strong> {query.data?.maxOccupancy} khách</p>
        {query.data?.sizeM2 ? <p><strong>Diện tích:</strong> {query.data.sizeM2} m²</p> : null}
        {query.data?.bedConfiguration && <p><strong>Cấu hình giường:</strong> {query.data.bedConfiguration}</p>}
        <p><strong>Giá cơ bản:</strong> {formatCurrency(query.data?.basePrice || 0)} / đêm</p>
      </div>
      {query.data?.amenities && query.data.amenities.length > 0 && (
        <div>
          <p className="font-bold text-xs text-slate-600 mb-1.5">Tiện ích phòng:</p>
          <ul className="list-disc pl-5 text-xs space-y-1">{query.data.amenities.map(value => <li key={value}>{value}</li>)}</ul>
        </div>
      )}
    </div>}
  </Modal></>;
}
