import React, { useState } from 'react';
import { getLoginErrorMessage } from '../utils/loginError';
import { normalizeRoles } from '../../../constants/roles';
import { getLoginDestination } from '../../../routes/routeHelpers';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate, useLocation, useSearchParams, Link } from 'react-router-dom';
import { User, Lock, CheckCircle2 } from 'lucide-react';
import { useAuthStore } from '../../../stores/useAuthStore';
import { authApi } from '../services/authApi';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';

export const LoginForm: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const setAuth = useAuthStore((state) => state.setAuth);

  const isJustRegistered = Boolean((location.state as { registered?: boolean })?.registered);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    setError('');
    setIsLoading(true);

    try {
      const res = await authApi.login({ username: username.trim(), password });
      if (res.success && res.data) {
        const { accessToken, refreshToken, userId, role, roles, fullName, phoneNumber } = res.data;
        const assignedRoles = normalizeRoles([...(roles || []), role]);
        if (!assignedRoles.length) throw new Error('Không nhận diện được vai trò tài khoản.');
        queryClient.clear();

        setAuth(
          {
            id: userId,
            username: res.data.username,
            fullName,
            email: res.data.email,
            phoneNumber,
            role: assignedRoles[0],
            roles: assignedRoles,
          },
          accessToken,
          refreshToken
        );

        // Bảo vệ an ninh: Lọc đường dẫn an toàn chống Open Redirect
        const redirectParam = searchParams.get('redirect');
        const stateFrom = (location.state as { from?: { pathname: string; search?: string } })?.from;
        const rawTarget = redirectParam || (stateFrom ? stateFrom.pathname + (stateFrom.search || '') : null);

        const destination = getLoginDestination(assignedRoles, rawTarget);

        navigate(destination, { replace: true });
      } else {
        setError(res.message || 'Đăng nhập không thành công');
      }
    } catch (err: unknown) {
      setError(getLoginErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="text-center mb-6">
        <h1 className="text-3xl font-medium text-slate-800">Đăng nhập</h1>
        <p className="text-sm text-slate-500 mt-2">Đăng nhập vào tài khoản HotelHub của bạn.</p>
      </div>

      {isJustRegistered && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Đăng ký tài khoản thành công! Vui lòng đăng nhập để tiếp tục.</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium">
          {error}
        </div>
      )}

      <Input
        label="Tên đăng nhập"
        leftIcon={<User className="w-4 h-4" />}
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        placeholder="Nhập username của bạn"
        required
      />

      <Input
        label="Mật khẩu"
        type="password"
        leftIcon={<Lock className="w-4 h-4" />}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Nhập mật khẩu"
        required
      />

      <Button type="submit" variant="primary" className="w-full mt-2" isLoading={isLoading}>
        Đăng Nhập
      </Button>

      <div className="text-center text-xs text-slate-500 mt-4">
        Chưa có tài khoản?{' '}
        <Link to="/register" className="text-blue-600 font-semibold hover:underline">
          Đăng ký ngay
        </Link>
      </div>
    </form>
  );
};
