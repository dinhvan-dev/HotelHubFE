import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { http } from '../services';
import type { UserResponse } from '../features/auth/types/auth.types';
import { ROLE_LABELS, type RoleType } from '../constants/roles';
import { Select } from '../components/ui/Select';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { useDocumentTitle } from '../hooks';
import {
  Users,
  UserPlus,
  Mail,
  Phone,
  CheckCircle2,
  AlertCircle,
  Shield,
  Briefcase,
} from 'lucide-react';

const OPERATIONAL_ROLES: RoleType[] = ['RECEPTIONIST', 'HOUSEKEEPER', 'ACCOUNTANT'];
const options = OPERATIONAL_ROLES.map((value) => ({ value, label: ROLE_LABELS[value] }));

export function StaffManagementPage() {
  useDocumentTitle('Đội ngũ vận hành');
  const [role, setRole] = useState<RoleType>('RECEPTIONIST');
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const client = useQueryClient();

  const staff = useQuery({
    queryKey: ['operationalStaff', role],
    queryFn: async () => {
      const res = await http.get<UserResponse[]>('/api/users/staff', { params: { role } });
      if (!res.success) throw new Error(res.message);
      return res.data;
    },
  });

  async function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const assignedRole = String(form.get('role')) as RoleType;
    if (!OPERATIONAL_ROLES.includes(assignedRole)) return;
    setBusy(true);
    setError('');
    try {
      const res = await http.post<UserResponse>('/api/users/staff', {
        fullName: String(form.get('fullName')).trim(),
        username: String(form.get('username')).trim(),
        email: String(form.get('email')).trim(),
        password: form.get('password'),
        phoneNumber: String(form.get('phoneNumber')).trim(),
        roles: [assignedRole],
      });
      if (!res.success) throw new Error(res.message);
      setRole(assignedRole);
      setOpen(false);
      setNotice('Đã tạo tài khoản nhân viên mới thành công.');
      await client.invalidateQueries({ queryKey: ['operationalStaff'] });
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Không tạo được nhân viên.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* 1. Header Trang */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 mb-2">
            <Briefcase className="w-3.5 h-3.5 text-blue-600" />
            Nhân Sự & Phân Quyền
          </div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">Đội Ngũ Vận Hành</h1>
          <p className="text-sm text-slate-500 mt-1">
            Quản lý tài khoản đang hoạt động của bộ phận Lễ tân, Buồng phòng và Kế toán.
          </p>
        </div>

        <Button
          variant="primary"
          onClick={() => {
            setError('');
            setOpen(true);
          }}
          className="font-bold shadow-xs"
        >
          <UserPlus className="w-4 h-4 mr-1.5" /> Thêm Nhân Viên Mới
        </Button>
      </div>

      {/* Thông báo thành công */}
      {notice && (
        <div
          role="status"
          className="rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 p-4 flex items-center justify-between text-sm animate-fadeIn"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{notice}</span>
          </div>
          <button
            onClick={() => setNotice('')}
            className="text-xs text-emerald-700 font-semibold hover:underline"
          >
            Đóng
          </button>
        </div>
      )}

      {/* 2. Bộ lọc Vai trò / Bộ phận */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 bg-slate-100 rounded-2xl w-fit">
        {OPERATIONAL_ROLES.map((r) => {
          const isActive = role === r;
          return (
            <button
              key={r}
              onClick={() => setRole(r)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                isActive
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <Shield className={`w-3.5 h-3.5 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
              {ROLE_LABELS[r]}
            </button>
          );
        })}
      </div>

      {/* 3. Danh sách Nhân viên theo bộ phận (4 trạng thái) */}
      {staff.isPending ? (
        <div className="py-12 flex justify-center bg-white rounded-2xl border border-slate-200">
          <LoadingSpinner size="lg" text="Đang tải danh sách nhân viên..." />
        </div>
      ) : staff.isError ? (
        <div
          role="alert"
          className="p-8 bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl text-center space-y-3"
        >
          <AlertCircle className="w-8 h-8 text-rose-600 mx-auto" />
          <p className="text-sm font-medium">Không tải được danh sách nhân viên bộ phận {ROLE_LABELS[role]}.</p>
          <Button size="sm" variant="secondary" onClick={() => staff.refetch()}>
            Thử lại
          </Button>
        </div>
      ) : !staff.data?.length ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 space-y-2">
          <Users className="w-10 h-10 mx-auto text-slate-300" />
          <p className="font-semibold text-slate-600 text-sm">Chưa có nhân viên trong bộ phận này</p>
          <p className="text-xs text-slate-400">
            Bấm vào nút &quot;Thêm Nhân Viên Mới&quot; phía trên để cấp tài khoản cho nhân sự mới.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {staff.data.map((person) => (
            <article
              key={person.id}
              className="rounded-2xl bg-white border border-slate-200/80 p-5 space-y-3 shadow-xs hover:border-blue-300 transition-all flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-slate-800 text-base">{person.fullName}</h3>
                    <p className="text-xs font-mono font-medium text-slate-500">@{person.username}</p>
                  </div>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Đang hoạt động
                  </span>
                </div>

                <div className="pt-2 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{person.email || '—'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{person.phoneNumber || 'Chưa cập nhật SĐT'}</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                <span>Vai trò: <strong className="text-slate-700 font-semibold">{ROLE_LABELS[role]}</strong></span>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* 4. Modal tạo tài khoản nhân viên */}
      <Modal
        isOpen={open}
        onClose={() => {
          if (!busy) setOpen(false);
        }}
        title="Tạo Tài Khoản Nhân Viên Mới"
      >
        <form onSubmit={create} className="space-y-4">
          <fieldset disabled={busy} className="space-y-4">
            <Input id="staff-name" name="fullName" label="Họ và tên nhân viên" placeholder="Nguyễn Văn A" required />
            <Input
              id="staff-username"
              name="username"
              label="Tên đăng nhập"
              placeholder="reception_a"
              minLength={3}
              maxLength={50}
              required
            />
            <Input
              id="staff-email"
              name="email"
              label="Địa chỉ Email"
              type="email"
              placeholder="nhanvien@resort.example"
              required
            />
            <Input id="staff-phone" name="phoneNumber" label="Số điện thoại" type="tel" placeholder="0901234567" />
            <Input
              id="staff-password"
              name="password"
              label="Mật khẩu ban đầu"
              type="password"
              minLength={6}
              maxLength={50}
              autoComplete="new-password"
              placeholder="Tối thiểu 6 ký tự"
              required
            />
            <Select
              id="staff-role"
              name="role"
              label="Bộ phận phân công"
              options={options}
              defaultValue={role}
              required
            />

            {error && (
              <div role="alert" className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <Button type="button" variant="secondary" onClick={() => setOpen(false)} disabled={busy}>
                Hủy
              </Button>
              <Button type="submit" variant="primary" isLoading={busy} className="font-bold">
                Tạo Tài Khoản
              </Button>
            </div>
          </fieldset>
        </form>
      </Modal>
    </div>
  );
}
