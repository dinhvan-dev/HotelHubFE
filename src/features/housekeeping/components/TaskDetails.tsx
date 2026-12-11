import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { housekeepingApi } from '../services/housekeepingApi';
import { Button } from '../../../components/ui/Button';
import { Modal } from '../../../components/ui/Modal';
import { Select } from '../../../components/ui/Select';
import { TASK_STATUS_LABELS } from '../constants/housekeepingConstants';
import { usePermission } from '../../../hooks/usePermission';
import { getErrorMessage } from '../../../utils/errorHandler';
import { lodgingKindLabel } from '../../property/constants/lodging';
import { formatRoomFloor } from '../../../constants/roomView';

export function TaskDetails({ id }: { id: string }) {
  const [open, setOpen] = useState(false);
  const [employee, setEmployee] = useState('');
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { isReceptionist } = usePermission();
  const client = useQueryClient();
  const query = useQuery({
    queryKey: ['taskDetails', id],
    enabled: open && !!id,
    queryFn: async () => (await housekeepingApi.getTaskById(id)).data,
  });
  const task = query.data;
  const isActive = task?.taskStatus === 'PENDING' || task?.taskStatus === 'IN_PROGRESS';
  const staff = useQuery({
    queryKey: ['cleaningStaff'],
    enabled: open && isReceptionist && isActive && Boolean(task?.roomNumber),
    queryFn: async () => (await housekeepingApi.getStaff()).data,
  });

  async function update(action: 'assign' | 'cancel') {
    setBusy(true);
    setError('');
    try {
      const result = action === 'assign'
        ? await housekeepingApi.assignTask(id, { assignedStaffId: employee })
        : await housekeepingApi.cancelTask(id);
      if (!result.success) throw new Error(result.message);
      client.setQueryData(['taskDetails', id], result.data);
      await Promise.all([
        client.invalidateQueries({ queryKey: ['housekeepingTasks'] }),
        client.invalidateQueries({ queryKey: ['cleaningSummary'] }),
        client.invalidateQueries({ queryKey: ['minibarChecks'] }),
      ]);
      setConfirmCancel(false);
      setEmployee('');
    } catch (failure) {
      setError(getErrorMessage(failure, 'Không thể cập nhật công việc.'));
    } finally {
      setBusy(false);
    }
  }

  function openTask() {
    setEmployee('');
    setError('');
    setConfirmCancel(false);
    setOpen(true);
  }

  return <>
    <Button size="sm" variant="ghost" disabled={!id} onClick={openTask}>Chi tiết công việc</Button>
    <Modal isOpen={open} onClose={() => { if (!busy) setOpen(false); }} title="Chi tiết công việc">
      {query.isPending && <p>Đang tải công việc…</p>}
      {query.isError && <p role="alert">Không tải được công việc. <button onClick={() => void query.refetch()}>Thử lại</button></p>}
      {task && <dl className="space-y-3">
        <div><dt>Phòng/căn</dt><dd className="font-semibold">{task.roomNumber
          ? `${lodgingKindLabel(task.lodgingKind)} ${task.roomNumber}`
          : 'Phòng không còn trong danh mục'}</dd></div>
        {task.zoneName && <div><dt>Phân khu</dt><dd>{task.zoneName}</dd></div>}
        {task.floor != null && <div><dt>Tầng</dt><dd>{formatRoomFloor(task.floor)}</dd></div>}
        <div><dt>Trạng thái</dt><dd>{task.taskStatus ? TASK_STATUS_LABELS[task.taskStatus] : 'Chưa có'}</dd></div>
        <div><dt>Nhân viên phụ trách</dt><dd>{task.assignedStaffName || 'Chưa phân công'}</dd></div>
        {task.notes && <div><dt>Ghi chú giao việc</dt><dd>{task.notes}</dd></div>}
        {task.completionNotes && <div><dt>Kết quả thực hiện</dt><dd>{task.completionNotes}</dd></div>}
        {task.inspectionPassed != null && <div><dt>Kiểm tra vệ sinh</dt><dd>{task.inspectionPassed ? 'Đạt' : 'Cần dọn lại'}</dd></div>}
      </dl>}
      {isReceptionist && isActive && <div className="mt-4 space-y-3 border-t border-slate-200 pt-4">
        {task?.roomNumber && <form className="flex flex-wrap items-end gap-2" onSubmit={event => {
          event.preventDefault();
          if (employee && !busy) void update('assign');
        }}>
          <div className="min-w-44 flex-1">
            <Select id="assigned-employee" label="Nhân viên phụ trách" value={employee}
              onChange={event => setEmployee(event.target.value)} disabled={busy || staff.isPending || staff.isError}
              options={[{ value: '', label: 'Chọn nhân viên' }, ...(staff.data || []).map(person => ({ value: person.id, label: person.fullName }))]} />
          </div>
          <Button type="submit" disabled={!employee || busy}>{task.assignedStaffId ? 'Giao lại' : 'Giao việc'}</Button>
        </form>}
        {staff.isError && <p role="alert">Không tải được nhân viên. <button onClick={() => void staff.refetch()}>Thử lại</button></p>}
        {confirmCancel ? <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm">Xác nhận hủy công việc này?</span>
          <Button variant="danger" isLoading={busy} onClick={() => void update('cancel')}>Xác nhận hủy</Button>
          <Button variant="outline" disabled={busy} onClick={() => setConfirmCancel(false)}>Quay lại</Button>
        </div> : <Button variant="outline" disabled={busy} onClick={() => setConfirmCancel(true)}>Hủy công việc</Button>}
        {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
      </div>}
    </Modal>
  </>;
}
