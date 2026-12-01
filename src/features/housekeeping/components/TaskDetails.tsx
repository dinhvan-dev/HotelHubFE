import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { housekeepingApi } from '../services/housekeepingApi';
import { Button } from '../../../components/ui/Button';
import { Modal } from '../../../components/ui/Modal';
import { TASK_STATUS_LABELS } from '../constants/housekeepingConstants';

export function TaskDetails({ id }: { id: string }) {
  const [open, setOpen] = useState(false);
  const query = useQuery({ queryKey: ['taskDetails', id], enabled: open && !!id, queryFn: async () => {
    const result = await housekeepingApi.getTaskById(id);
    if (!result.success) throw new Error(result.message);
    return result.data;
  }});
  return <><Button size="sm" variant="ghost" disabled={!id} onClick={() => setOpen(true)}>Chi tiết công việc</Button><Modal isOpen={open} onClose={() => setOpen(false)} title="Chi tiết công việc">
    {query.isPending ? <p>Đang tải công việc…</p> : query.isError ? <p role="alert">Không tải được công việc. <button onClick={() => query.refetch()}>Thử lại</button></p> : <dl className="space-y-3"><div><dt>Phòng</dt><dd className="font-semibold">{query.data?.roomNumber}</dd></div><div><dt>Trạng thái</dt><dd>{query.data?.taskStatus ? TASK_STATUS_LABELS[query.data.taskStatus] : 'Chưa có'}</dd></div><div><dt>Nhân viên phụ trách</dt><dd>{query.data?.assignedStaffName || 'Chưa phân công'}</dd></div><div><dt>Ghi chú</dt><dd>{query.data?.notes || 'Không có'}</dd></div></dl>}
  </Modal></>;
}
