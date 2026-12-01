import React from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, Home } from 'lucide-react';
import { useAuthStore, selectHasRole, selectCurrentUser, selectUserRoles } from '../stores';
import { Button } from '../components/ui/Button';
import { getDefaultRouteForRole } from './routeHelpers';
import { ROLE_LABELS, type RoleType } from '../constants/roles';

interface RoleBasedRouteProps {
  allowedRoles: RoleType[];
}

export const RoleBasedRoute: React.FC<RoleBasedRouteProps> = ({ allowedRoles }) => {
  const user = useAuthStore(selectCurrentUser);
  const userRoles = useAuthStore(selectUserRoles);
  const hasAccess = useAuthStore(selectHasRole(allowedRoles));
  const navigate = useNavigate();

  if (!user || !hasAccess) {
    const defaultRoute = getDefaultRouteForRole(userRoles);
    const userRoleLabels = userRoles.map((r) => ROLE_LABELS[r] || r).join(', ');
    const requiredRoleLabels = allowedRoles.map((r) => ROLE_LABELS[r] || r).join(' hoặc ');

    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center select-none animate-fadeIn">
        <div className="w-16 h-16 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mb-5 shadow-sm border border-rose-200">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <h2 className="text-2xl font-bold text-slate-800 tracking-tight mb-2">
          Không Có Quyền Truy Cập (403 Forbidden)
        </h2>

        <p className="text-sm text-slate-500 max-w-md mb-2">
          Trang nghiệp vụ này yêu cầu vai trò:{' '}
          <span className="font-semibold text-slate-700">{requiredRoleLabels}</span>.
        </p>

        <p className="text-xs text-slate-400 mb-8">
          Vai trò tài khoản của bạn hiện tại: <span className="font-medium text-blue-600">{userRoleLabels || 'Khách'}</span>.
        </p>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="md"
            leftIcon={<ArrowLeft className="w-4 h-4" />}
            onClick={() => navigate(-1)}
          >
            Quay lại
          </Button>

          <Button
            variant="primary"
            size="md"
            leftIcon={<Home className="w-4 h-4" />}
            onClick={() => navigate(defaultRoute, { replace: true })}
          >
            Về trang làm việc chính
          </Button>
        </div>
      </div>
    );
  }

  return <Outlet />;
};
