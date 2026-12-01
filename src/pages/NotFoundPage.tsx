import { ArrowLeft } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDocumentTitle } from '../hooks';

export function NotFoundPage() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const isWorkspace = pathname.startsWith('/dashboard');
  useDocumentTitle('Không tìm thấy trang');

  return (
    <main className="not-found">
      <div>
        <p className="section-kicker">Lỗi 404</p>
        <h1>Không tìm thấy trang</h1>
        <p>Địa chỉ này có thể đã được chuyển hoặc không còn tồn tại.</p>
        <div className="not-found__actions">
          <button className="ds-button ds-button--outline" type="button" onClick={() => navigate(-1)}><ArrowLeft size={18} aria-hidden="true" /> Quay lại</button>
          <Link className="ds-button ds-button--primary" to={isWorkspace ? '/dashboard' : '/'}>{isWorkspace ? 'Về bàn làm việc' : 'Về trang chủ'}</Link>
        </div>
      </div>
    </main>
  );
}
