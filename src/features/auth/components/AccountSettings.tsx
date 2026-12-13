import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { http } from '../../../services';
import { useAuthStore } from '../../../stores/useAuthStore';
import type { UserResponse } from '../types/auth.types';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';

import { ChevronRight, LockKeyhole, UserRound, UserRoundPen } from 'lucide-react';
import { Modal } from '../../../components/ui/Modal';

const actions = [
  { id: 'details', title: 'Thông tin cá nhân', description: 'Xem hồ sơ và liên hệ', icon: UserRound },
  { id: 'profile', title: 'Cập nhật thông tin', description: 'Sửa họ tên và số điện thoại', icon: UserRoundPen },
  { id: 'password', title: 'Đổi mật khẩu', description: 'Bảo mật tài khoản', icon: LockKeyhole },
] as const;

type AccountAction = typeof actions[number];
type AccountProps = {
  user: Pick<UserResponse, 'fullName' | 'username' | 'email' | 'phoneNumber'>;
  loading: boolean;
};

export function AccountSettings({ user, loading }: AccountProps) {
  const [active, setActive] = useState<AccountAction | null>(null);
  const details = [
    ['Họ và tên', user.fullName],
    ['Tên tài khoản', user.username],
    ['Email', user.email],
    ['Số điện thoại', user.phoneNumber],
  ];
  const client = useQueryClient();
  const updateUser = useAuthStore(state => state.updateUser);
  const [busy, setBusy] = useState<'profile' | 'password' | null>(null);
  const [feedback, setFeedback] = useState<{ error: boolean; message: string } | null>(null);

  async function save(event: React.FormEvent<HTMLFormElement>, kind: 'profile' | 'password') {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    const payload: Record<string, string> = {};
    values.forEach((value, key) => { payload[key] = String(value); });
    if (kind === 'password' && payload.newPassword !== payload.confirmPassword) {
      setFeedback({ error: true, message: 'Mật khẩu nhập lại chưa khớp.' });
      return;
    }
    setBusy(kind); setFeedback(null);
    try {
      if (kind === 'profile') {
        const fullName = String(payload.fullName).trim();
        const phoneNumber = String(payload.phoneNumber).trim();
        if (!fullName || !phoneNumber) throw new Error('Vui lòng nhập họ tên và số điện thoại.');
        const result = await http.put<UserResponse>('/api/users/me', { fullName, phoneNumber });
        if (!result.success) throw new Error(result.message);
        updateUser({ fullName, phoneNumber });
        await client.invalidateQueries({ queryKey: ['myProfile'] });
      } else {
        const result = await http.put<void>('/api/users/me/change-password', payload);
        if (!result.success) throw new Error(result.message);
        form.reset();
      }
      setFeedback({ error: false, message: kind === 'profile' ? 'Đã cập nhật hồ sơ.' : 'Đã đổi mật khẩu.' });
    } catch (error) {
      setFeedback({ error: true, message: error instanceof Error ? error.message : 'Không thể lưu thay đổi. Vui lòng thử lại.' });
    } finally { setBusy(null); }
  }

  function open(action: AccountAction) {
    setFeedback(null);
    setActive(action);
  }

  function close() {
    if (!busy) setActive(null);
  }

  return (
    <section aria-label="Quản lý tài khoản" className="grid md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-stone-200 rounded-lg border border-stone-200 bg-white">
      {actions.map(({ id, title, description, icon: Icon }, index) => (
        <button
          type="button"
          key={id}
          aria-haspopup="dialog"
          onClick={() => open(actions[index])}
          className="group flex items-center gap-3 text-left px-4 py-4 lg:p-6 transition-colors hover:bg-stone-50 focus-visible:outline-2 focus-visible:outline-brand-600"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[var(--accent-soft)] text-brand-700">
            <Icon size={20} aria-hidden="true" />
          </span>
          <span className="flex-1">
            <span className="block text-sm font-semibold text-stone-900">{title}</span>
            <span className="mt-1 block text-xs text-stone-600">{description}</span>
          </span>
          <ChevronRight size={17} aria-hidden="true" className="shrink-0 text-stone-400 group-hover:text-brand-700" />
        </button>
      ))}

      <Modal isOpen={!!active} title={active?.title} onClose={close} closeOnBackdrop={active?.id === 'details'}>
        {active && (loading && active.id !== 'password' ? (
          <p role="status">Đang tải hồ sơ…</p>
        ) : active.id === 'details' ? (
          <>
            <dl className="divide-y divide-stone-100">
              {details.map(([label, value]) => (
                <div key={label} className="grid gap-1 py-3 first:pt-0 sm:grid-cols-[8rem_1fr] text-sm">
                  <dt className="text-stone-500">{label}</dt>
                  <dd className="font-medium text-stone-900 wrap-anywhere">{value || 'Chưa cập nhật'}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-5 flex justify-end">
              <Button type="button" onClick={() => open(actions[1])}>Cập nhật thông tin</Button>
            </div>
          </>
        ) : (
          <form onSubmit={event => void save(event, active.id === 'profile' ? 'profile' : 'password')}>
            <fieldset disabled={!!busy} className="space-y-4">
              {active.id === 'profile' ? (
                <>
                  <Input id="profile-name" name="fullName" label="Họ và tên" defaultValue={user.fullName} required autoComplete="name" />
                  <Input id="profile-phone" name="phoneNumber" label="Số điện thoại" type="tel" defaultValue={user.phoneNumber || ''} required autoComplete="tel" />
                </>
              ) : (
                <>
                  <Input id="old-password" name="oldPassword" label="Mật khẩu hiện tại" type="password" required autoComplete="current-password" />
                  <Input id="new-password" name="newPassword" label="Mật khẩu mới" type="password" required minLength={6} autoComplete="new-password" />
                  <Input id="confirm-password" name="confirmPassword" label="Nhập lại mật khẩu mới" type="password" required minLength={6} autoComplete="new-password" />
                </>
              )}
              {feedback && (
                <p role={feedback.error ? 'alert' : 'status'} className={`rounded-lg p-3 text-sm ${feedback.error ? 'bg-rose-50 text-rose-800' : 'bg-emerald-50 text-emerald-800'}`}>
                  {feedback.message}
                </p>
              )}
              <div className="flex flex-wrap justify-end gap-2 pt-2">
                <Button type="button" variant="ghost" onClick={close}>{feedback && !feedback.error ? 'Đóng' : 'Hủy'}</Button>
                <Button type="submit" isLoading={!!busy}>{active.id === 'profile' ? 'Lưu thông tin' : 'Đổi mật khẩu'}</Button>
              </div>
            </fieldset>
          </form>
        ))}
      </Modal>
    </section>
  );
}
