import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { housekeepingApi } from '../services/housekeepingApi';
import { propertyApi } from '../../property/services/propertyApi';
import { http } from '../../../services';
import type { UserResponse } from '../../auth/types/auth.types';
import { Modal } from '../../../components/ui/Modal';
import { Button } from '../../../components/ui/Button';
import { Select } from '../../../components/ui/Select';
import { Input } from '../../../components/ui/Input';
import { TASK_TYPE_OPTIONS, TASK_PRIORITY_OPTIONS } from '../constants/housekeepingConstants';
import type { CreateTaskRequest } from '../types/housekeeping.types';

export function CreateCleaningTask() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const client = useQueryClient();
  const rooms = useQuery({ queryKey: ['taskRooms'], enabled: open, queryFn: async () => {
    const res = await propertyApi.getFloorPlan();
    if (!res.success) throw new Error(res.message);
    return res.data.flatMap(floor => floor.rooms);
  }});
  const staff = useQuery({ queryKey: ['cleaningStaff'], enabled: open, queryFn: async () => {
    const res = await http.get<UserResponse[]>('/api/users/staff', { params: { role: 'HOUSEKEEPER' } });
    if (!res.success) throw new Error(res.message);
    return res.data;
  }});
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (busy) return;
    const form = new FormData(event.currentTarget);
    setBusy(true); setError('');
    try {
      const res = await housekeepingApi.createTask({ roomId: String(form.get('roomId')), taskType: form.get('taskType') as CreateTaskRequest['taskType'], taskPriority: form.get('taskPriority') as CreateTaskRequest['taskPriority'], assignedStaffId: String(form.get('staffId') || '') || undefined, notes: String(form.get('notes') || '') });
      if (!res.success) throw new Error(res.message);
      setOpen(false); setNotice('Đã tạo công việc dọn phòng.');
      await client.invalidateQueries({ queryKey: ['housekeepingTasks'] });
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'Không tạo được công việc.'); }
    finally { setBusy(false); }
  }
  return <div className="space-y-3"><Button onClick={() => { setError(''); setOpen(true); }}>Tạo & giao công việc</Button>{notice && <p role="status" className="text-emerald-800">{notice}</p>}
    <Modal isOpen={open} onClose={() => { if (!busy) setOpen(false); }} title="Giao công việc buồng phòng">
      {rooms.isPending || staff.isPending ? <p>Đang tải phòng và nhân viên…</p> : rooms.isError || staff.isError ? <div role="alert">Không tải được dữ liệu. <Button onClick={() => { void rooms.refetch(); void staff.refetch(); }}>Thử lại</Button></div> : <form onSubmit={submit} className="space-y-4"><fieldset disabled={busy} className="space-y-4">
        <Select id="task-room" name="roomId" label="Phòng" required options={[{ value: '', label: 'Chọn phòng' }, ...(rooms.data || []).map(room => ({ value: room.id, label: `Phòng ${room.roomNumber} · Tầng ${room.floor}` }))]} />
        <Select id="task-type" name="taskType" label="Loại công việc" options={TASK_TYPE_OPTIONS} required />
        <Select id="task-priority" name="taskPriority" label="Ưu tiên" options={TASK_PRIORITY_OPTIONS} defaultValue="NORMAL" required />
        <Select id="task-staff" name="staffId" label="Nhân viên phụ trách" options={[{ value: '', label: 'Chưa phân công' }, ...(staff.data || []).map(person => ({ value: person.id, label: person.fullName }))]} />
        <Input id="task-notes" name="notes" label="Ghi chú" maxLength={500} />
        {error && <p role="alert" className="text-rose-700">{error}</p>}<Button type="submit" isLoading={busy}>Tạo công việc</Button>
      </fieldset></form>}
    </Modal>
  </div>;
}
