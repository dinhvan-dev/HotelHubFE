import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Plus,
  Search,
  RefreshCw,
  KeyRound,
  Lock,
  Unlock,
  Trash2,
} from 'lucide-react';
import { http } from '../../services';
import type { UserResponse } from '../../features/auth/types/auth.types';
import type { PageResponse } from '../../types/api.types';
import { ROLE_LABELS, type RoleType } from '../../constants/roles';
import { useAuthStore, selectCurrentUser } from '../../stores';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Modal } from '../../components/ui/Modal';
import {
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
} from '../../components/ui/Table';

const STAFF_ROLES: RoleType[] = [
  'ADMIN',
  'MANAGER',
  'RECEPTIONIST',
  'HOUSEKEEPER',
  'ACCOUNTANT',
];

interface AdminStaffTabProps {
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
}

export const AdminStaffTab: React.FC<AdminStaffTabProps> = ({ onNotice, onError }) => {
  const client = useQueryClient();
  const currentUser = useAuthStore(selectCurrentUser);

  const [staffRoleFilter, setStaffRoleFilter] = useState<RoleType | 'ALL'>('ALL');
  const [staffStatusFilter, setStaffStatusFilter] = useState('ALL');
  const [staffSearch, setStaffSearch] = useState('');
  const [staffMode, setStaffMode] = useState<'create' | 'edit' | 'roles' | 'status' | 'delete' | null>(null);
  const [selectedStaff, setSelectedStaff] = useState<UserResponse | null>(null);
  const [chosenRoles, setChosenRoles] = useState<RoleType[]>(['RECEPTIONIST']);
  const [lookupUsername, setLookupUsername] = useState('');
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const {
    data: staffListRes,
    isLoading: staffLoading,
    refetch: refetchStaff,
    isRefetching: staffRefetching,
  } = useQuery({
    queryKey: ['adminStaffList', staffRoleFilter, staffStatusFilter],
    queryFn: async () => {
      const params = {
        role: staffRoleFilter === 'ALL' ? undefined : staffRoleFilter,
        status: staffStatusFilter === 'ALL' ? undefined : staffStatusFilter,
        size: 100,
      };
      const first = await http.get<PageResponse<UserResponse>>('/api/users/staff/all', {
        params: { ...params, page: 0 },
      });
      if (!first.success) throw new Error(first.message);
      const people = [...first.data.items];
      for (let page = 1; page < first.data.totalPages; page++) {
        const next = await http.get<PageResponse<UserResponse>>('/api/users/staff/all', {
          params: { ...params, page },
        });
        if (!next.success) throw new Error(next.message);
        people.push(...next.data.items);
      }
      return people;
    },
  });

  const staffList = staffListRes || [];
  const filteredStaff = staffList.filter((p) => {
    const q = staffSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      p.fullName.toLowerCase().includes(q) ||
      p.username.toLowerCase().includes(q) ||
      p.email.toLowerCase().includes(q)
    );
  });

  const openStaffEditor = (
    staff: UserResponse,
    mode: 'edit' | 'roles' | 'status' | 'delete'
  ) => {
    setSelectedStaff(staff);
    setChosenRoles(staff.roles || []);
    setFormError('');
    setStaffMode(mode);
  };

  const handleLookupAccount = async () => {
    if (!lookupUsername.trim()) return;
    setIsLookingUp(true);
    setFormError('');
    try {
      const res = await http.get<UserResponse>(
        `/api/users/${encodeURIComponent(lookupUsername.trim())}`
      );
      if (!res.success || !res.data) throw new Error(res.message || 'Không tìm thấy tài khoản');
      setSelectedStaff(res.data);
      setStaffMode('status');
      onNotice(`Đã tìm thấy tài khoản: ${res.data.fullName} (${res.data.username})`);
    } catch {
      onError(`Không tìm thấy tài khoản "${lookupUsername.trim()}" hoặc không thể kết nối máy chủ.`);
    } finally {
      setIsLookingUp(false);
    }
  };

  const handleStaffSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (selectedStaff?.username === currentUser?.username && ['roles', 'status', 'delete'].includes(staffMode || '')) {
      setFormError('Không thể tự đổi quyền, khóa hoặc xóa tài khoản đang sử dụng.');
      return;
    }

    if ((staffMode === 'create' || staffMode === 'roles') && chosenRoles.length === 0) {
      setFormError('Vui lòng chọn ít nhất một vai trò cho nhân sự.');
      return;
    }

    setIsSubmitting(true);
    setFormError('');

    try {
      const form = new FormData(e.currentTarget);
      const username = selectedStaff?.username || '';

      if (staffMode === 'create') {
        const payload = {
          username: String(form.get('username')).trim(),
          fullName: String(form.get('fullName')).trim(),
          email: String(form.get('email')).trim(),
          password: form.get('password'),
          phoneNumber: String(form.get('phoneNumber')).trim(),
          roles: chosenRoles,
        };
        const res = await http.post<UserResponse>('/api/users/staff', payload);
        if (!res.success) throw new Error(res.message || 'Không thể tạo nhân viên mới.');
        onNotice(`Đã tạo tài khoản nhân viên "${payload.fullName}" thành công!`);
      } else if (staffMode === 'edit') {
        const res = await http.put<UserResponse>(`/api/users/${encodeURIComponent(username)}/profile`, {
          fullName: String(form.get('fullName')).trim(),
          phoneNumber: String(form.get('phoneNumber')).trim(),
        });
        if (!res.success) throw new Error(res.message);
        if (selectedStaff?.id === currentUser?.id) {
          useAuthStore.getState().updateUser({
            fullName: String(form.get('fullName')).trim(),
            phoneNumber: String(form.get('phoneNumber')).trim(),
          });
        }
        onNotice('Đã cập nhật hồ sơ nhân viên.');
      } else if (staffMode === 'roles') {
        const res = await http.put<UserResponse>(
          `/api/users/${encodeURIComponent(username)}/roles`,
          { roles: chosenRoles }
        );
        if (!res.success) throw new Error(res.message || 'Không thể cập nhật vai trò.');
        onNotice(`Đã cập nhật phân quyền cho tài khoản "${username}" thành công!`);
      } else if (staffMode === 'status') {
        const nextStatus = selectedStaff?.status === 'ACTIVE' ? 'LOCKED' : 'ACTIVE';
        const res = await http.patch<void>(
          `/api/users/${encodeURIComponent(username)}/status`,
          undefined,
          { params: { status: nextStatus } }
        );
        if (!res.success) throw new Error(res.message || 'Không thể đổi trạng thái tài khoản.');
        onNotice(
          `Đã ${nextStatus === 'ACTIVE' ? 'mở khóa' : 'khóa'} tài khoản "${username}" thành công!`
        );
      } else if (staffMode === 'delete' && selectedStaff) {
        const res = await http.delete<void>(`/api/users/${encodeURIComponent(selectedStaff.id)}`);
        if (!res.success) throw new Error(res.message || 'Không thể xóa tài khoản này.');
        onNotice(`Đã xóa mềm tài khoản "${selectedStaff.username}" khỏi hệ thống.`);
      }

      setStaffMode(null);
      setSelectedStaff(null);
      await client.invalidateQueries({ queryKey: ['adminStaffList'] });
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Thao tác không thành công. Vui lòng thử lại.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Thanh công cụ tìm kiếm và lọc */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto flex-1">
          <Button
            variant="primary"
            onClick={() => {
              setSelectedStaff(null);
              setChosenRoles(['RECEPTIONIST']);
              setFormError('');
              setStaffMode('create');
            }}
            className="font-black text-xs shadow-sm shadow-blue-500/20 h-10 px-4"
          >
            <Plus className="w-4 h-4 mr-1.5" /> Thêm Nhân Viên Mới
          </Button>

          {/* Tra cứu tài khoản chính xác */}
          <div className="flex items-center gap-2 flex-1 sm:max-w-xs">
            <Input
              placeholder="Tra cứu username..."
              value={lookupUsername}
              onChange={(e) => setLookupUsername(e.target.value)}
              className="text-xs h-10"
            />
            <Button
              variant="secondary"
              size="sm"
              onClick={handleLookupAccount}
              isLoading={isLookingUp}
              className="font-bold text-xs h-10 shrink-0"
            >
              <Search className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          <div className="w-full sm:w-44">
            <Select
              value={staffRoleFilter}
              onChange={(e) => setStaffRoleFilter(e.target.value as RoleType | 'ALL')}
              options={[
                { value: 'ALL', label: 'Tất cả vai trò' },
                ...STAFF_ROLES.map((r) => ({ value: r, label: ROLE_LABELS[r] })),
              ]}
              className="text-xs h-10 font-bold"
            />
          </div>

          <div className="w-full sm:w-60">
            <Select
              id="admin-staff-status"
              label="Trạng thái tài khoản"
              value={staffStatusFilter}
              onChange={(event) => setStaffStatusFilter(event.target.value)}
              options={[
                { value: 'ALL', label: 'Tất cả trạng thái' },
                { value: 'ACTIVE', label: 'Hoạt động' },
                { value: 'LOCKED', label: 'Đã khóa' },
                { value: 'INACTIVE', label: 'Ngừng hoạt động' },
              ]}
            />
          </div>

          <div className="w-full sm:w-48">
            <Input
              placeholder="Tìm theo tên hoặc email..."
              value={staffSearch}
              onChange={(e) => setStaffSearch(e.target.value)}
              className="text-xs h-10"
            />
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => refetchStaff()}
            isLoading={staffRefetching}
            className="h-10 px-3 font-bold"
            title="Làm mới danh sách nhân viên"
          >
            <RefreshCw className={`w-4 h-4 ${staffRefetching ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      {/* Bảng danh sách nhân viên */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
        {staffLoading ? (
          <div className="p-12 text-center text-slate-400 text-sm">
            Đang tải danh sách nhân sự từ hệ thống...
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nhân viên</TableHead>
                <TableHead>Tài khoản</TableHead>
                <TableHead>Vai trò truy cập</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredStaff.map((person) => {
                const isSelf = person.username === currentUser?.username;
                return (
                  <TableRow key={person.id} className="hover:bg-slate-50/80 transition-colors">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 font-black flex items-center justify-center text-xs">
                          {person.fullName[0].toUpperCase()}
                        </div>
                        <div>
                          <p className="font-extrabold text-slate-900 text-sm">
                            {person.fullName}
                            {isSelf && (
                              <span className="ml-2 text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                                Tài khoản của bạn
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-slate-400 font-medium">{person.email}</p>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      <span className="font-mono text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md">
                        {person.username}
                      </span>
                    </TableCell>

                    <TableCell>
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {(person.roles || []).map((r) => (
                          <span
                            key={r}
                            className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md ${
                              r === 'ADMIN'
                                ? 'bg-purple-100 text-purple-800 border border-purple-200'
                                : r === 'MANAGER'
                                ? 'bg-blue-100 text-blue-800 border border-blue-200'
                                : r === 'RECEPTIONIST'
                                ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                : r === 'HOUSEKEEPER'
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {ROLE_LABELS[r] || r}
                          </span>
                        ))}
                      </div>
                    </TableCell>

                    <TableCell>
                      {person.status === 'ACTIVE' ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          Đang hoạt động
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-200">
                          <Lock className="w-3 h-3 text-rose-600" />
                          {person.status === 'LOCKED' ? 'Đã bị khóa' : 'Ngừng hoạt động'}
                        </span>
                      )}
                    </TableCell>

                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button size="sm" variant="outline" onClick={() => openStaffEditor(person, 'edit')}>
                          Sửa hồ sơ
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={isSelf}
                          onClick={() => openStaffEditor(person, 'roles')}
                          className="font-bold text-xs h-8"
                          title="Thay đổi vai trò truy cập"
                        >
                          <KeyRound className="w-3.5 h-3.5 mr-1 text-blue-600" />
                          Đổi quyền
                        </Button>

                        <Button
                          size="sm"
                          variant={person.status === 'ACTIVE' ? 'secondary' : 'primary'}
                          disabled={isSelf}
                          onClick={() => openStaffEditor(person, 'status')}
                          className="font-bold text-xs h-8"
                          title={person.status === 'ACTIVE' ? 'Khóa tài khoản' : 'Mở khóa tài khoản'}
                        >
                          {person.status === 'ACTIVE' ? (
                            <Lock className="w-3.5 h-3.5 mr-1 text-amber-600" />
                          ) : (
                            <Unlock className="w-3.5 h-3.5 mr-1 text-emerald-300" />
                          )}
                          {person.status === 'ACTIVE' ? 'Khóa' : 'Mở'}
                        </Button>

                        <Button
                          size="sm"
                          variant="danger"
                          disabled={isSelf}
                          onClick={() => openStaffEditor(person, 'delete')}
                          className="font-bold text-xs h-8 px-2"
                          title="Xóa tài khoản"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}

              {filteredStaff.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-10 text-slate-400 text-sm">
                    Không tìm thấy tài khoản nhân viên nào phù hợp.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </div>

      {/* MODAL QUẢN TRỊ NHÂN VIÊN */}
      <Modal
        isOpen={staffMode !== null}
        onClose={() => {
          if (!isSubmitting) setStaffMode(null);
        }}
        title={
          staffMode === 'edit'
            ? 'Sửa hồ sơ nhân viên'
            : staffMode === 'create'
            ? 'Thêm Nhân Viên Mới Vào Hệ Thống'
            : staffMode === 'roles'
            ? 'Phân Quyền Truy Cập (Multi-Role RBAC)'
            : staffMode === 'status'
            ? 'Xác Nhận Khóa / Mở Khóa Tài Khoản'
            : 'Xác nhận xóa mềm tài khoản'
        }
        maxWidth="md"
      >
        {staffMode && (
          <form onSubmit={handleStaffSubmit} className="space-y-4">
            {selectedStaff && (
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 font-semibold">
                Tài khoản: <strong>{selectedStaff.fullName}</strong> (@{selectedStaff.username}) · {selectedStaff.email}
              </div>
            )}

            {staffMode === 'edit' && selectedStaff && (
              <>
                <Input name="fullName" label="Họ và tên" defaultValue={selectedStaff.fullName} required />
                <Input name="phoneNumber" label="Số điện thoại" type="tel" defaultValue={selectedStaff.phoneNumber} required />
              </>
            )}

            {staffMode === 'create' && (
              <>
                <Input name="fullName" label="Họ và tên nhân viên" placeholder="VD: Nguyễn Văn An" required />
                <Input
                  name="username"
                  label="Tên đăng nhập (Username)"
                  placeholder="VD: letan_an"
                  minLength={3}
                  maxLength={50}
                  required
                  autoComplete="off"
                />
                <Input name="email" label="Địa chỉ Email" type="email" placeholder="an.nguyen@resort.example" required />
                <Input name="phoneNumber" label="Số điện thoại" type="tel" placeholder="0901234567" />
                <Input
                  name="password"
                  label="Mật khẩu khởi tạo"
                  type="password"
                  placeholder="Tối thiểu 6 ký tự"
                  minLength={6}
                  required
                  autoComplete="new-password"
                />
              </>
            )}

            {(staffMode === 'create' || staffMode === 'roles') && (
              <fieldset className="space-y-2 pt-2">
                <legend className="text-xs font-bold text-slate-700 uppercase">
                  Chọn các vai trò phân quyền:
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {STAFF_ROLES.map((r) => (
                    <label
                      key={r}
                      className="flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 hover:bg-slate-50 cursor-pointer select-none"
                    >
                      <input
                        type="checkbox"
                        checked={chosenRoles.includes(r)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setChosenRoles((prev) => [...prev, r]);
                          } else {
                            setChosenRoles((prev) => prev.filter((item) => item !== r));
                          }
                        }}
                        className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4"
                      />
                      <span>{ROLE_LABELS[r]}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            {staffMode === 'status' && selectedStaff && (
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-900 space-y-2 font-medium">
                <p>
                  Trạng thái hiện tại:{' '}
                  <strong>{selectedStaff.status === 'ACTIVE' ? 'ĐANG HOẠT ĐỘNG' : 'ĐÃ BỊ KHÓA'}</strong>
                </p>
                <p>
                  {selectedStaff.status === 'ACTIVE'
                    ? 'Bạn có chắc chắn muốn KHÓA tài khoản này? Người này sẽ không thể đăng nhập vào hệ thống PMS nữa.'
                    : 'Bạn có muốn MỞ KHÓA lại cho tài khoản này để nhân viên tiếp tục ca làm việc?'}
                </p>
              </div>
            )}

            {staffMode === 'delete' && selectedStaff && (
              <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-900 space-y-2 font-medium">
                <p className="font-bold text-rose-800">
                  ⚠️ CẢNH BÁO: Hành động này KHÔNG THỂ HOÀN TÁC!
                </p>
                <p>
                  Bạn đang chuẩn bị xóa mềm tài khoản của{' '}
                  <strong>{selectedStaff.fullName} (@{selectedStaff.username})</strong> khỏi cơ sở dữ liệu.
                </p>
              </div>
            )}

            {formError && <p className="text-xs font-bold text-rose-700 bg-rose-50 p-3 rounded-xl">{formError}</p>}

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
              <Button
                type="button"
                variant="secondary"
                disabled={isSubmitting}
                onClick={() => setStaffMode(null)}
              >
                Hủy bỏ
              </Button>
              <Button
                type="submit"
                variant={staffMode === 'delete' ? 'danger' : 'primary'}
                isLoading={isSubmitting}
              >
                {staffMode === 'edit'
                  ? 'Lưu hồ sơ'
                  : staffMode === 'create'
                  ? 'Thêm Nhân Viên'
                  : staffMode === 'roles'
                  ? 'Lưu Quyền Truy Cập'
                  : staffMode === 'status'
                  ? selectedStaff?.status === 'ACTIVE'
                    ? 'Xác Nhận Khóa'
                    : 'Xác Nhận Mở Khóa'
                  : 'Xóa tài khoản'}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
