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

const ROLE_LABEL = { designer: 'Student', mentor: 'Mentor', admin: 'Admin' };
const PORTFOLIO_SOURCE = 'https://github.com/suzaldigital-dev/unified-mentor-portfolio-review';

function navLinksFor(user) {
  if (!user) {
    return [
      { to: '/', label: 'Home', end: true },
      { to: '/mentors', label: 'Browse mentors' },
    ];
  }
  if (user.role === 'admin') {
    return [
      { to: '/admin', label: 'Admin panel' },
      { to: '/requests', label: 'Review queue' },
      { to: '/feedback', label: 'Feedback' },
      { to: '/mentors', label: 'Mentors' },
    ];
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

function Navbar({ theme, onToggleTheme }) {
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
            <small>Portfolio atelier</small>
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
                Start free
              </Link>
            </div>
          )}
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="theme-toggle"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={17} />
          </button>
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
                Start free <Icon name="arrowRight" size={14} />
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
  const year = new Date().getFullYear();
  const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand-col">
            <Link to={user ? '/dashboard' : '/'} className="brand footer-brand-link" aria-label="Unified Mentor home">
              <span className="brand-mark">
                <Icon name="logo" size={34} />
              </span>
              <span className="brand-text">
                <strong>Unified Mentor</strong>
                <small>Portfolio atelier</small>
              </span>
            </Link>
            <p className="footer-tagline">
              A sharper, quieter way to put your work in front of people who know what they are looking at — and get notes you can actually use.
            </p>
            <div className="footer-credit">
              <span className="footer-credit-mark" aria-hidden="true">SG</span>
              <div>
                <span>Concept · Interface · Full-stack build</span>
                <strong>Suzal Grover</strong>
              </div>
              <a className="footer-credit-link" href={PORTFOLIO_SOURCE} target="_blank" rel="noreferrer noopener">
                View source <Icon name="external" size={12} />
              </a>
            </div>
          </div>

          <div className="footer-cols">
            <div className="footer-col">
              <span className="footer-col-title">Platform</span>
              <Link to="/mentors">Browse mentors</Link>
              <Link to={user ? '/dashboard' : '/login'}>Dashboard</Link>
              <Link to={user ? '/requests' : '/login?mode=register'}>Portfolio review</Link>
              <Link to="/login?mode=register">Join as a student</Link>
            </div>
            <div className="footer-col">
              <span className="footer-col-title">Disciplines</span>
              <span>UI/UX &amp; Product</span>
              <span>Architecture</span>
              <span>Brand &amp; Graphic</span>
              <span>Illustration &amp; Editorial</span>
            </div>
            <div className="footer-col">
              <span className="footer-col-title">The build</span>
              <span>React 18 · Vite</span>
              <span>Node.js · Express</span>
              <span>SQLite · JWT sessions</span>
              <span>Deployed on Vercel</span>
            </div>
          </div>
        </div>

        <div className="footer-wordmark" aria-hidden="true">
          <span className="wordmark-text">UNIFIED <span className="outline">MENTOR</span></span>
          <span>®</span>
        </div>

        <div className="footer-bottom">
          <span>© {year} Unified Mentor. Built for creative students and their mentors.</span>
          <span>Designed &amp; built by <strong>Suzal Grover</strong></span>
          <button type="button" className="footer-top-btn" onClick={scrollTop}>
            Back to top <Icon name="arrowUp" size={12} />
          </button>
        </div>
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
  const [theme, setTheme] = useState(() => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'));

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem('um-theme', theme);
    } catch {
      /* private browsing — theme still applies for this session */
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'light' ? '#f1f3ef' : '#07090c');
  }, [theme]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }, [location.pathname]);

  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

  return (
    <div className="app-shell">
      <div className="studio-bar">
        <div className="container studio-bar-inner">
          <span className="studio-bar-note">
            <span className="live-dot" aria-hidden="true" /> Portfolio review &amp; creative mentorship
          </span>
          <span className="studio-bar-credit">
            Crafted by <strong>Suzal Grover</strong>
          </span>
        </div>
      </div>
      <Navbar theme={theme} onToggleTheme={toggleTheme} />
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
              <Protected roles={['designer', 'mentor', 'admin']}>
                <Requests />
              </Protected>
            }
          />
          <Route
            path="/feedback"
            element={
              <Protected roles={['designer', 'mentor', 'admin']}>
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
