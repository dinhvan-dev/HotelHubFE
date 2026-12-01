import { useEffect } from 'react';
import { Outlet, Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuthStore, selectIsAuthenticated } from '../stores';
import { tokenStorage } from '../services';
import { ResortHeroImage } from '../components/common/Hospitality';
import { HotelBrand } from './GuestLayout';

export function AuthLayout() {
  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated && tokenStorage.hasValidToken() && !searchParams.get('redirect')) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, searchParams, navigate]);

  return (
    <div className="auth-shell">
      <aside className="auth-hero">
        <ResortHeroImage />
        <HotelBrand />
        <h2>HotelHub Resort &amp; Spa</h2>
      </aside>
      <main className="auth-form-pane">
        <div>
          <Link to="/" className="text-link"><ArrowLeft size={18} aria-hidden="true" /> Về trang chủ</Link>
          <div className="auth-form-card"><Outlet /></div>
        </div>
      </main>
    </div>
  );
}
