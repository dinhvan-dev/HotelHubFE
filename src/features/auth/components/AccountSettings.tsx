import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { http } from '../../../services';
import { useAuthStore } from '../../../stores/useAuthStore';
import type { UserResponse } from '../types/auth.types';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';

export function AccountSettings({ fullName, phoneNumber }: { fullName: string; phoneNumber: string }) {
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

  return <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6">
    <h2 className="text-lg font-semibold">Cài đặt tài khoản</h2>
    {feedback && <p role={feedback.error ? 'alert' : 'status'} className={`rounded-xl p-3 text-sm ${feedback.error ? 'bg-rose-50 text-rose-800' : 'bg-emerald-50 text-emerald-800'}`}>{feedback.message}</p>}
    <form onSubmit={event => void save(event, 'profile')} className="space-y-4">
      <fieldset disabled={busy !== null} className="space-y-4">
        <legend className="font-medium mb-3">Cập nhật thông tin liên hệ</legend>
        <Input id="profile-name" name="fullName" label="Họ và tên" defaultValue={fullName} required autoComplete="name" />
        <Input id="profile-phone" name="phoneNumber" label="Số điện thoại" type="tel" defaultValue={phoneNumber} required autoComplete="tel" />
        <Button type="submit" isLoading={busy === 'profile'}>Lưu thông tin</Button>
      </fieldset>
    </form>
    <form onSubmit={event => void save(event, 'password')} className="border-t border-slate-100 pt-6 space-y-4">
      <fieldset disabled={busy !== null} className="space-y-4">
        <legend className="font-medium mb-3">Đổi mật khẩu</legend>
        <Input id="old-password" name="oldPassword" label="Mật khẩu hiện tại" type="password" required autoComplete="current-password" />
        <Input id="new-password" name="newPassword" label="Mật khẩu mới" type="password" required minLength={6} autoComplete="new-password" />
        <Input id="confirm-password" name="confirmPassword" label="Nhập lại mật khẩu mới" type="password" required minLength={6} autoComplete="new-password" />
        <Button type="submit" variant="secondary" isLoading={busy === 'password'}>Đổi mật khẩu</Button>
      </fieldset>
    </form>
  </section>;
}
