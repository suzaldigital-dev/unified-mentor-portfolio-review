import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export function cx(...parts) {
  return parts.filter(Boolean).join(' ');
}

/* ----------------------------- Icons ----------------------------- */
const ICONS = {
  logo: (
    <>
      <rect x="2" y="2" width="20" height="20" rx="6.2" fill="currentColor" stroke="none" />
      <path
        d="M7.2 7.4v4.8a4.8 4.8 0 0 0 9.6 0V7.4"
        fill="none"
        stroke="var(--accent-ink, #080a0d)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="17.1" cy="7.2" r="1.35" fill="var(--accent-ink, #080a0d)" stroke="none" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2.8v2.1M12 19.1v2.1M2.8 12h2.1M19.1 12h2.1M5.5 5.5l1.5 1.5M17 17l1.5 1.5M18.5 5.5 17 7M7 17l-1.5 1.5" />
    </>
  ),
  moon: <path d="M20.2 14.6A8.4 8.4 0 0 1 9.4 3.8a8.5 8.5 0 1 0 10.8 10.8z" />,
  arrowUp: <path d="M12 19V5m-6 6 6-6 6 6" />,
  dashboard: (
    <>
      <rect x="3" y="3" width="7.5" height="7.5" rx="1.8" />
      <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.8" />
      <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.8" />
      <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.8" />
    </>
  ),
  folder: <path d="M3 7.5A2.5 2.5 0 0 1 5.5 5h3.2l2 2.2h7.8A2.5 2.5 0 0 1 21 9.7v7.8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z" />,
  users: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 20c.4-3.4 2.8-5.4 6-5.4s5.6 2 6 5.4" />
      <path d="M16 5.2a3 3 0 0 1 0 5.8M17.5 14.9c2 .6 3.2 2.3 3.4 4.8" />
    </>
  ),
  inbox: (
    <>
      <path d="M3.5 13.5 6 5.2A2 2 0 0 1 7.9 3.8h8.2A2 2 0 0 1 18 5.2l2.5 8.3" />
      <path d="M3.5 13.5V18a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-4.5h-5.2a2 2 0 0 1-1.9 1.5h-2.8a2 2 0 0 1-1.9-1.5z" />
    </>
  ),
  message: <path d="M4 5.5h16v11H9l-5 4z" />,
  shield: (
    <>
      <path d="M12 3 4.5 6v5.5c0 4.6 3 8 7.5 9.5 4.5-1.5 7.5-4.9 7.5-9.5V6z" />
      <path d="m9 12 2.2 2.2L15.2 10" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  share: (
    <>
      <circle cx="6" cy="12" r="2.5" />
      <circle cx="17.5" cy="5.5" r="2.5" />
      <circle cx="17.5" cy="18.5" r="2.5" />
      <path d="m8.2 10.9 7-4M8.2 13.1l7 4" />
    </>
  ),
  edit: (
    <>
      <path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17z" />
      <path d="m14 8 2.5 2.5" />
    </>
  ),
  trash: (
    <>
      <path d="M4 7h16M9 7V4.5h6V7M6.5 7l.8 12.5h9.4L17.5 7" />
      <path d="M10 11v5M14 11v5" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </>
  ),
  arrowRight: <path d="M5 12h14m-6-6 6 6-6 6" />,
  arrowLeft: <path d="M19 12H5m6-6-6 6 6 6" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  x: <path d="M6 6l12 12M18 6 6 18" />,
  logout: (
    <>
      <path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4" />
      <path d="M15 8l4 4-4 4M19 12H9" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s6.5-5.6 6.5-11a6.5 6.5 0 1 0-13 0c0 5.4 6.5 11 6.5 11z" />
      <circle cx="12" cy="10" r="2.3" />
    </>
  ),
  external: (
    <>
      <path d="M13 5h6v6M19 5l-8 8" />
      <path d="M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  eyeOff: (
    <>
      <path d="M4 4l16 16M9.9 5.8A9.6 9.6 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-3.2 4M6.2 7.6A17 17 0 0 0 2.5 12S6 18.5 12 18.5a9 9 0 0 0 3.4-.7" />
    </>
  ),
  flag: <path d="M5 21V4m0 0h12l-2.5 4L17 12H5" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  send: <path d="M21 3 10.5 13.5M21 3l-6.5 18-4-7.5L3 9.5z" />,
  sparkle: (
    <>
      <path d="M12 3.5 13.8 9l5.7 1.8-5.7 1.8L12 18l-1.8-5.4L4.5 10.8 10.2 9z" />
      <path d="M19 16.5v4M17 18.5h4" />
    </>
  ),
  upload: (
    <>
      <path d="M12 16V4m-4.5 4.5L12 4l4.5 4.5" />
      <path d="M4 16v2.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V16" />
    </>
  ),
  alert: (
    <>
      <path d="M12 3.5 2.8 19.5h18.4z" />
      <path d="M12 9.5v4.5M12 17h.01" />
    </>
  ),
  star: <path d="M12 2.8l2.85 5.85 6.45.9-4.68 4.52 1.12 6.4L12 17.42 6.26 20.5l1.12-6.4L2.7 9.55l6.45-.9z" />,
  book: (
    <>
      <path d="M4 5.5A2 2 0 0 1 6 3.5h13v15H6a2 2 0 0 0-2 2z" />
      <path d="M4 19.5v-14M8 7.5h7M8 11h5" />
    </>
  ),
  chart: <path d="M4 20V10M10 20V4M16 20v-7M21 20H3" />,
  filter: <path d="M4 5h16l-6 7.5V19l-4 2v-8.5z" />,
  chevronDown: <path d="m6 9 6 6 6-6" />,
  heart: <path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20z" />,
};

export function Icon({ name, size = 20, className = '', strokeWidth = 1.8, filled = false }) {
  return (
    <svg
      className={cx('icon', className)}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name] || null}
    </svg>
  );
}

/* ----------------------------- Avatar ----------------------------- */
const AVATAR_PALETTES = [
  ['#3D5CFF', '#1B2FA8'],
  ['#0F8E7A', '#07584C'],
  ['#E05A2F', '#9C3011'],
  ['#7A4DFF', '#4823B6'],
  ['#B47B0A', '#73500A'],
  ['#C24076', '#7D234A'],
  ['#0E7EA8', '#07516B'],
  ['#557F24', '#2F4C12'],
];

function nameHash(str = '') {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h;
}

export function initials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function Avatar({ name = '', size = 44, className = '', tone }) {
  const [c1, c2] = tone || AVATAR_PALETTES[nameHash(name) % AVATAR_PALETTES.length];
  return (
    <span
      className={cx('avatar', className)}
      style={{
        width: size,
        height: size,
        fontSize: Math.max(11, size * 0.36),
        background: `linear-gradient(135deg, ${c1}, ${c2})`,
      }}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}

/* ----------------------------- Cover ----------------------------- */
const COVER_GRADIENTS = [
  ['#F3D9C6', '#D98E6A'],
  ['#CFE3DC', '#5E9486'],
  ['#DDE0F4', '#7A83C9'],
  ['#F3E6C4', '#C9A24B'],
  ['#E6D6EA', '#9B6FA8'],
  ['#D6E8EF', '#5F92A8'],
];

export function Cover({ src, title = '', category = '', className = '', alt }) {
  if (src) {
    return <img className={cx('cover-img', className)} src={src} alt={alt || title || 'Portfolio cover'} loading="lazy" />;
  }
  const [a, b] = COVER_GRADIENTS[nameHash(title + category) % COVER_GRADIENTS.length];
  return (
    <div className={cx('cover-fallback', className)} style={{ background: `linear-gradient(135deg, ${a}, ${b})` }} role="img" aria-label={alt || title || 'Portfolio cover'}>
      <span>{initials(title)}</span>
    </div>
  );
}

/* ----------------------------- Stars ----------------------------- */
export function Stars({ value = 0, size = 18, onChange, label = 'Rating' }) {
  const stars = [1, 2, 3, 4, 5];
  if (!onChange) {
    return (
      <span className="stars" aria-label={`${label}: ${value} out of 5`}>
        {stars.map((i) => (
          <Icon key={i} name="star" size={size} filled={i <= Math.round(value)} className={i <= Math.round(value) ? 'star on' : 'star'} strokeWidth={1.2} />
        ))}
      </span>
    );
  }
  return (
    <span className="stars interactive" role="radiogroup" aria-label={label}>
      {stars.map((i) => (
        <button
          key={i}
          type="button"
          role="radio"
          aria-checked={value === i}
          aria-label={`${i} star${i > 1 ? 's' : ''}`}
          className={cx('star-btn', i <= value && 'on')}
          onClick={() => onChange(i)}
        >
          <Icon name="star" size={size} filled={i <= value} strokeWidth={1.2} />
        </button>
      ))}
    </span>
  );
}

export function Score({ value, suffix = '/ 5' }) {
  if (value === null || value === undefined) return <span className="muted">No ratings yet</span>;
  return (
    <span className="score">
      <Stars value={value} size={15} />
      <strong>{Number(value).toFixed(1)}</strong>
      <span className="muted">{suffix}</span>
    </span>
  );
}

/* ----------------------------- Badges ----------------------------- */
export function Badge({ tone = 'neutral', children, dot = false, className = '' }) {
  return (
    <span className={cx('badge', `badge-${tone}`, className)}>
      {dot && <span className="badge-dot" />}
      {children}
    </span>
  );
}

export function StatusBadge({ status, meta }) {
  const m = meta?.[status] || { label: status, tone: 'neutral' };
  return <Badge tone={m.tone}>{m.label}</Badge>;
}

/* ----------------------------- Toast ----------------------------- */
const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const counter = useRef(0);

  const push = useCallback((message, type = 'success') => {
    const id = ++counter.current;
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const value = useMemo(() => ({ push }), [push]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-stack" aria-live="polite" aria-atomic="true">
        {toasts.map((t) => (
          <div key={t.id} className={cx('toast', `toast-${t.type}`)} role="status">
            <Icon name={t.type === 'error' ? 'alert' : 'check'} size={17} />
            <span>{t.message}</span>
            <button type="button" className="toast-close" onClick={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))} aria-label="Dismiss">
              <Icon name="x" size={14} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
}

/* ----------------------------- Modal ----------------------------- */
export function Modal({ open, onClose, title, eyebrow, children, footer, size = 'md', labelledBy }) {
  const panelRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const timer = window.setTimeout(() => {
      const focusable = panelRef.current?.querySelector('input, select, textarea, button:not(.modal-close)');
      focusable?.focus?.();
    }, 40);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
      window.clearTimeout(timer);
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <div className={cx('modal', `modal-${size}`)} role="dialog" aria-modal="true" aria-labelledby={labelledBy || 'modal-title'} ref={panelRef}>
        <header className="modal-head">
          <div>
            {eyebrow && <div className="eyebrow">{eyebrow}</div>}
            <h2 id={labelledBy || 'modal-title'}>{title}</h2>
          </div>
          <button type="button" className="icon-btn modal-close" onClick={onClose} aria-label="Close dialog">
            <Icon name="x" size={18} />
          </button>
        </header>
        <div className="modal-body">{children}</div>
        {footer && <footer className="modal-foot">{footer}</footer>}
      </div>
    </div>,
    document.body
  );
}

/* ----------------------------- Inputs ----------------------------- */
export function Field({ label, htmlFor, error, hint, required, children, className = '' }) {
  return (
    <div className={cx('field', error && 'has-error', className)}>
      {label && (
        <label htmlFor={htmlFor}>
          {label}
          {required && <span className="req" aria-hidden="true"> *</span>}
        </label>
      )}
      {children}
      {hint && !error && <div className="field-hint">{hint}</div>}
      {error && (
        <div className="field-error" role="alert">
          {error}
        </div>
      )}
    </div>
  );
}

export function ErrorNote({ children }) {
  if (!children) return null;
  return (
    <div className="error-note" role="alert">
      <Icon name="alert" size={17} />
      <span>{children}</span>
    </div>
  );
}

export function Spinner({ label = 'Loading' }) {
  return (
    <span className="spinner-wrap" role="status">
      <span className="spinner" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </span>
  );
}

export function PageLoader({ label = 'Loading…' }) {
  return (
    <div className="page-loader">
      <Spinner />
      <span>{label}</span>
    </div>
  );
}

export function EmptyState({ icon = 'sparkle', title, text, action }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <Icon name={icon} size={26} />
      </div>
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {action}
    </div>
  );
}

export function SectionHeading({ eyebrow, title, text, action }) {
  return (
    <div className="section-heading">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h2>{title}</h2>
        {text && <p>{text}</p>}
      </div>
      {action}
    </div>
  );
}

/* ----------------------------- Formatting ----------------------------- */
export function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function timeAgo(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const diff = Date.now() - d.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return formatDate(iso);
}
