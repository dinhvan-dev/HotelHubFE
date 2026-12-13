import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, CalendarDays, Hotel, Menu, Search, UserRound, X } from 'lucide-react';
import { CheckInNotifications } from '../features/booking/components/CheckInNotifications';
import { BookingLookupModal } from '../features/booking/components/BookingLookupModal';
import { GuestAssistant } from '../features/assistant/GuestAssistant';
import { selectIsAuthenticated, useAuthStore } from '../stores';
import { resort } from '../constants/hospitality';

const navigation = [
  { label: 'Trang chủ', to: '/' },
  { label: 'Resort', to: '/resort' },
  { label: 'Hạng phòng', to: '/rooms' },
];

export function HotelBrand() {
  return (
    <Link to="/" className="hotel-brand" aria-label="Resort – Trang chủ">
      <Hotel size={29} strokeWidth={1.35} aria-hidden="true" />
      <span><strong>Resort</strong></span>
    </Link>
  );
}

export function GuestLayout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(() => window.scrollY > 24);
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const [lookupOpen, setLookupOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const userId = useAuthStore(state => state.user?.id);
  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  const logout = useAuthStore((state) => state.logout);
  const isStaff = useAuthStore((state) => {
    const roles = state.user?.roles || (state.user?.role ? [state.user.role] : []);
    return roles.some((role) => ['ADMIN', 'MANAGER', 'RECEPTIONIST', 'HOUSEKEEPER', 'ACCOUNTANT'].includes(role));
  });

  const overlay = pathname === '/' || pathname === '/resort';
  const transactional = pathname === '/booking' || pathname === '/payment/callback';
  const menuOpen = menuPath === pathname;
  const closeMenu = () => setMenuPath(null);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  const signOut = () => {
    closeMenu();
    logout();
    navigate('/');
  };

  return (
    <div className="guest-shell">
      <a href="#main-content" className="skip-link">Đến nội dung chính</a>
      <header
        className={`site-header${overlay ? ' site-header--over-hero' : ''}${overlay && !scrolled && !menuOpen ? ' site-header--clear' : ''}${transactional ? ' site-header--transactional' : ''}`}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && menuOpen) {
            closeMenu();
            toggleRef.current?.focus();
          }
        }}
      >
        <div className="site-header__inner">
          <HotelBrand />
          <nav className="site-nav" aria-label="Điều hướng chính">
            {navigation.map(({ to, label }) => <NavLink key={to} to={to} end>{label}</NavLink>)}
            <Link to="/#trai-nghiem">Trải nghiệm</Link>
          </nav>
          <div className="site-header__actions">
            {isAuthenticated && !isStaff && userId && <CheckInNotifications key={userId} userId={userId} />}
            <button className="icon-button lookup-button" type="button" onClick={() => setLookupOpen(true)} aria-label="Tra cứu đặt phòng" title="Tra cứu đặt phòng">
              <Search size={20} />
            </button>
            <Link className="header-account" to={isAuthenticated ? '/account' : '/login'}>
              <UserRound size={19} aria-hidden="true" /> {isAuthenticated ? 'Tài khoản' : 'Đăng nhập'}
            </Link>
            {!transactional && <Link to="/booking" className="ds-button ds-button--primary header-book">Đặt phòng</Link>}
            <button
              ref={toggleRef}
              className="icon-button header-menu"
              type="button"
              aria-label={menuOpen ? 'Đóng menu' : 'Mở menu'}
              aria-expanded={menuOpen}
              aria-controls="site-mobile-nav"
              onClick={() => setMenuPath(menuOpen ? null : pathname)}
            >{menuOpen ? <X size={24} /> : <Menu size={24} />}</button>
          </div>
        </div>
        {menuOpen && (
          <nav className="site-mobile-nav" id="site-mobile-nav" aria-label="Điều hướng dành cho điện thoại">
            {navigation.map(({ to, label }) => <NavLink key={to} to={to} end onClick={closeMenu}>{label}</NavLink>)}
            <Link to="/#trai-nghiem" onClick={closeMenu}>Trải nghiệm</Link>
            <Link to="/booking" onClick={closeMenu}>Đặt phòng</Link>
            {isAuthenticated ? <>
              <Link to="/account" onClick={closeMenu}>Tài khoản</Link>
              {isStaff && <Link to="/dashboard" onClick={closeMenu}>Bàn làm việc</Link>}
              <button type="button" onClick={signOut}>Đăng xuất</button>
            </> : <>
              <Link to="/login" onClick={closeMenu}>Đăng nhập</Link>
              <Link to="/register" onClick={closeMenu}>Đăng ký</Link>
            </>}
          </nav>
        )}
      </header>
      <main id="main-content" tabIndex={-1}>
        {isStaff && (
          <div className={`staff-preview${overlay ? ' staff-preview--hero' : ''}`}>
            <Link to="/dashboard">Về bàn làm việc Resort <ArrowUpRight size={16} aria-hidden="true" /></Link>
          </div>
        )}
        <Outlet />
      </main>
      <BookingLookupModal isOpen={lookupOpen} onClose={() => setLookupOpen(false)} />
      {!isStaff && <GuestAssistant hidden={transactional || lookupOpen} />}
      <footer className="site-footer">
        <div className="site-container">
          <div className="site-footer__brand"><HotelBrand /></div>
          <div className="site-footer__grid">
            <div><h2>Resort</h2><p>{resort.address}</p><a href={resort.map} target="_blank" rel="noreferrer">Xem bản đồ <ArrowUpRight size={15} aria-hidden="true" /></a></div>
            <div><h2>Khám phá</h2><Link to="/resort">Về resort</Link><Link to="/rooms">Hạng phòng</Link><Link to="/#trai-nghiem">Trải nghiệm</Link></div>
            <div><h2>Đặt phòng</h2><Link to="/booking"><CalendarDays size={17} /> Đặt phòng trực tuyến</Link><button type="button" onClick={() => setLookupOpen(true)}>Tra cứu đặt phòng</button><Link to="/account">Tài khoản của tôi</Link>{isAuthenticated ? <button type="button" onClick={signOut}>Đăng xuất</button> : <Link to="/register">Đăng ký tài khoản</Link>}</div>
            <div><h2>Liên hệ</h2><a href={resort.telephone}>{resort.phone}</a><a href={`mailto:${resort.email}`}>Gửi email cho Resort</a></div>
          </div>
          <p className="site-footer__legal">© {new Date().getFullYear()} Resort</p>
        </div>
      </footer>
    </div>
  );
}
