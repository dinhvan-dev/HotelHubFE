import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore, selectIsSessionExpired } from '../../stores';
import { ShieldAlert, LogIn } from 'lucide-react';
import { Button } from '../ui/Button';

/**
 * Modal cảnh báo tập trung khi phiên làm việc bị ngắt do Refresh Token hết hạn
 * hoặc tài khoản đã đăng xuất từ một tab/thiết bị khác.
 */
export const SessionExpiredModal: React.FC = () => {
  const isExpired = useAuthStore(selectIsSessionExpired);
  const setSessionExpired = useAuthStore((state) => state.setSessionExpired);
  const navigate = useNavigate();

  if (!isExpired) return null;

  const handleRelogin = () => {
    setSessionExpired(false);
    navigate('/login', { replace: true });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200/90 shadow-2xl p-6 sm:p-7 text-center">
        <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center mx-auto mb-4 shadow-xs">
          <ShieldAlert className="w-7 h-7" />
        </div>

        <h3 className="text-xl font-black text-slate-800 tracking-tight mb-2">
          Phiên Làm Việc Đã Hết Hạn
        </h3>

        <p className="text-xs text-slate-500 leading-relaxed mb-6">
          Để đảm bảo an toàn bảo mật cho dữ liệu khách sạn, phiên đăng nhập của bạn đã kết thúc do hết hạn xác thực hoặc tài khoản vừa đăng xuất từ một cửa sổ khác.
        </p>

        <Button
          variant="primary"
          size="md"
          onClick={handleRelogin}
          className="w-full font-bold shadow-md shadow-blue-500/20"
        >
          <LogIn className="w-4 h-4 mr-1.5" />
          Đăng Nhập Lại
        </Button>
      </div>
    </div>
  );
};
