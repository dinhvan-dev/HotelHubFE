import { useState } from 'react';
import { Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../../../components/ui/Button';
import { Modal } from '../../../components/ui/Modal';
import { getPendingCheckoutTasks, useHousekeepingTasks } from '../hooks/useHousekeepingTasks';
import { lodgingKindLabel } from '../../property/constants/lodging';

export function HousekeepingNotifications({ userId }: { userId: string }) {
  const [open, setOpen] = useState(false);
  const query = useHousekeepingTasks(userId, true);
  const pending = getPendingCheckoutTasks(query.data?.data ?? [], userId);
  const count = pending.length;
  const label = count ? `Thông báo buồng phòng, ${count} phòng trả chờ dọn` : 'Thông báo buồng phòng';

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={label}
        aria-haspopup="dialog"
        title={label}
        className="relative grid size-11 shrink-0 place-items-center rounded-xl text-slate-600 hover:bg-slate-100"
      >
        <Bell className="size-5" aria-hidden="true" />
        {count > 0 && <span
          aria-hidden="true"
          className="absolute right-0.5 top-0.5 min-w-4 rounded-full bg-amber-700 px-1 text-center text-[10px] font-semibold leading-4 text-white"
        >{count}</span>}
      </button>
      <span className="sr-only" role="status">{count > 0 ? `Có ${count} phòng trả chờ dọn` : ''}</span>

      <Modal isOpen={open} onClose={() => setOpen(false)} title="Phòng trả chờ dọn" maxWidth="sm">
        {query.isPending && <p className="text-sm text-slate-600">Đang tải công việc…</p>}
        {query.isError && <div role="alert" className="flex items-center justify-between gap-2 text-sm">
          <p>Không cập nhật được công việc.</p>
          <Button size="sm" variant="outline" onClick={() => void query.refetch()}>Thử lại</Button>
        </div>}
        {query.isSuccess && count === 0 && <p className="text-sm text-slate-600">Chưa có phòng trả nào chờ bạn dọn.</p>}
        {count > 0 && <>
          <ul className="max-h-72 divide-y divide-slate-100 overflow-y-auto">
            {pending.map(task => (
              <li key={task.taskId || task.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                <span className="font-semibold">
                  {lodgingKindLabel(task.lodgingKind)} {task.roomNumber}
                  {task.zoneName && ` · ${task.zoneName}`}{task.floor != null && ` · Tầng ${task.floor}`}
                </span>
                <span className="text-slate-600">{task.assignedStaffId ? 'Đã giao cho bạn' : 'Chờ nhận việc'}</span>
              </li>
            ))}
          </ul>
          <Link to="/dashboard/housekeeping" onClick={() => setOpen(false)}
            className="mt-3 inline-flex min-h-11 items-center rounded-lg bg-slate-100 px-3 text-sm font-semibold text-slate-800 hover:bg-slate-200">
            Mở danh sách buồng phòng
          </Link>
        </>}
      </Modal>
    </>
  );
}
