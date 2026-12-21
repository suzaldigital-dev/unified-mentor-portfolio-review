import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import { Avatar, Icon, PageLoader, cx } from './ui.jsx';
import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Portfolio from './pages/Portfolio.jsx';
import PublicPortfolio from './pages/PublicPortfolio.jsx';
import Mentors from './pages/Mentors.jsx';
import Requests from './pages/Requests.jsx';
import Feedback from './pages/Feedback.jsx';
import Admin from './pages/Admin.jsx';

const ROLE_LABEL = { designer: 'Designer', mentor: 'Mentor', admin: 'Admin' };

function navLinksFor(user) {
  if (!user) {
    return [
      { to: '/', label: 'Home', end: true },
      { to: '/mentors', label: 'Browse mentors' },
    ];
  }
  if (user.role === 'admin') {
    return [{ to: '/admin', label: 'Admin panel' }, { to: '/mentors', label: 'Mentor directory' }];
  }
  if (user.role === 'mentor') {
    return [
      { to: '/dashboard', label: 'Dashboard' },
      { to: '/requests', label: 'Review requests' },
      { to: '/feedback', label: 'Feedback' },
      { to: '/mentors', label: 'Mentor directory' },
    ];
  }
  return [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/portfolio', label: 'My portfolio' },
    { to: '/mentors', label: 'Find mentors' },
    { to: '/requests', label: 'Requests' },
    { to: '/feedback', label: 'Feedback' },
  ];
}

function Navbar() {
  const { user, loading, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef(null);
  const links = navLinksFor(user);

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link to={user?.role === 'admin' ? '/admin' : user ? '/dashboard' : '/'} className="brand" aria-label="Unified Mentor home">
          <span className="brand-mark">
            <Icon name="logo" size={34} />
          </span>
          <span className="brand-text">
            <strong>Unified Mentor</strong>
            <small>Portfolio Review &amp; Mentorship</small>
          </span>
        </Link>

        <nav className={cx('main-nav', mobileOpen && 'open')} aria-label="Primary">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => cx('nav-link', isActive && 'active')}>
              {l.label}
            </NavLink>
          ))}
          {!loading && !user && (
            <div className="mobile-auth">
              <Link to="/login" className="btn btn-ghost btn-sm">
                Sign in
              </Link>
              <Link to="/login?mode=register" className="btn btn-primary btn-sm">
                Join free
              </Link>
            </div>
          )}
        </nav>

        <div className="header-actions">
          {loading ? (
            <span className="header-skel" aria-hidden="true" />
          ) : user ? (
            <div className="user-menu" ref={menuRef}>
              <button
                type="button"
                className="user-trigger"
                onClick={() => setMenuOpen((v) => !v)}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                aria-label={`Account menu for ${user.name}`}
              >
                <Avatar name={user.name} size={36} />
                <span className="user-trigger-text">
                  <strong>{user.name.split(' ')[0]}</strong>
                  <small>{ROLE_LABEL[user.role]}</small>
                </span>
                <Icon name="chevronDown" size={15} />
              </button>
              {menuOpen && (
                <div className="user-dropdown" role="menu">
                  <div className="user-dropdown-head">
                    <strong>{user.name}</strong>
                    <span>{user.email}</span>
                    <span className="role-pill">{ROLE_LABEL[user.role]}</span>
                  </div>
                  {user.role === 'designer' && (
                    <Link to={`/portfolio/u/${user.id}`} className="dropdown-item" role="menuitem">
                      <Icon name="external" size={16} /> View public portfolio
                    </Link>
                  )}
                  <button type="button" className="dropdown-item danger" onClick={handleLogout} role="menuitem">
                    <Icon name="logout" size={16} /> Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm hide-sm">
                Sign in
              </Link>
              <Link to="/login?mode=register" className="btn btn-primary btn-sm hide-sm">
                Join free
              </Link>
            </>
          )}
          <button
            type="button"
            className="icon-btn hamburger"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            <Icon name={mobileOpen ? 'x' : 'menu'} size={22} />
          </button>
        </div>
      </div>
    </header>
  );
}

function Footer() {
  const { user } = useAuth();
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <span className="brand-mark small">
            <Icon name="logo" size={26} />
          </span>
          <div>
            <strong>Unified Mentor</strong>
            <p>Portfolio Review &amp; Creative Mentorship Platform — internship project build.</p>
          </div>
        </div>
        <div className="footer-links">
          <Link to="/mentors">Mentors</Link>
          <Link to="/login">Sign in</Link>
          {user && <Link to="/dashboard">Dashboard</Link>}
        </div>
        <p className="footer-copy">© {new Date().getFullYear()} Unified Mentor · Built for aspiring designers, architects &amp; creatives.</p>
      </div>
    </footer>
  );
}

function Protected({ roles, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <PageLoader label="Checking your session…" />;
  if (!user) {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?next=${next}`} replace />;
  }
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return children;
}

export default function App() {
  const location = useLocation();
  const isLogin = location.pathname === '/login';

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }, [location.pathname]);

  return (
    <div className="app-shell">
      <Navbar />
      <main className={cx('app-main', isLogin && 'login-main')}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/portfolio/u/:userId" element={<PublicPortfolio />} />
          <Route path="/mentors" element={<Mentors />} />
          <Route
            path="/dashboard"
            element={
              <Protected>
                <Dashboard />
              </Protected>
            }
          />
          <Route
            path="/portfolio"
            element={
              <Protected roles={['designer']}>
                <Portfolio />
              </Protected>
            }
          />
          <Route
            path="/requests"
            element={
              <Protected roles={['designer', 'mentor']}>
                <Requests />
              </Protected>
            }
          />
          <Route
            path="/feedback"
            element={
              <Protected roles={['designer', 'mentor']}>
                <Feedback />
              </Protected>
            }
          />
          <Route
            path="/admin"
            element={
              <Protected roles={['admin']}>
                <Admin />
              </Protected>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {!isLogin && <Footer />}
    </div>
  );
}
