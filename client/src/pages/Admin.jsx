import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { SendAlertModal } from '../AlertModal.jsx';
import { CATEGORIES } from '../constants.js';
import {
  Avatar, Badge, Cover, EmptyState, ErrorNote, Field, Icon, Modal, PageLoader, Score, Stars, cx, formatDate, timeAgo, useToast,
} from '../ui.jsx';

const TABS = [
  { key: 'overview', label: 'Overview', icon: 'chart' },
  { key: 'users', label: 'People & roles', icon: 'users' },
  { key: 'portfolios', label: 'Portfolio content', icon: 'folder' },
  { key: 'feedback', label: 'Feedback quality', icon: 'message' },
];

const ROLE_META = {
  designer: { label: 'Student', tone: 'coral' },
  mentor: { label: 'Mentor', tone: 'sage' },
  admin: { label: 'Admin', tone: 'ink' },
};
const roleLabel = (role) => ROLE_META[role]?.label || role;

const STATUS_BARS = [
  { key: 'completed', label: 'Completed', color: '#2E8B62' },
  { key: 'accepted', label: 'Accepted · in review', color: '#3B6FA0' },
  { key: 'pending', label: 'Pending', color: '#D98E1F' },
  { key: 'declined', label: 'Declined', color: '#C0503D' },
  { key: 'cancelled', label: 'Cancelled', color: '#9A9086' },
];

/* ------------------------------ Overview ------------------------------ */
function Overview({ onGoUsers }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setError('');
    api('/admin/stats')
      .then(setData)
      .catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!data) return <PageLoader label="Crunching platform numbers…" />;

  const { stats, categoryBreakdown, topMentors, recentActivity } = data;
  const maxStatus = Math.max(1, ...STATUS_BARS.map((b) => stats.requestStatus[b.key] || 0));
  const maxCat = Math.max(1, ...categoryBreakdown.map((c) => c.count));

  return (
    <div className="admin-overview">
      <div className="stat-grid six">
        <div className="stat-card">
          <span className="stat-icon coral"><Icon name="users" size={20} /></span>
          <div><strong>{stats.designers}</strong><span>Student accounts</span><small>{stats.activeDesigners} active · {stats.admins} admin{stats.admins === 1 ? '' : 's'}</small></div>
        </div>
        <div className="stat-card">
          <span className="stat-icon sage"><Icon name="shield" size={20} /></span>
          <div><strong>{stats.mentors}</strong><span>Mentors onboarded</span><small>{stats.verifiedMentors} verified · {stats.activeMentors} active</small></div>
        </div>
        <div className="stat-card">
          <span className="stat-icon amber"><Icon name="folder" size={20} /></span>
          <div><strong>{stats.portfolios}</strong><span>Portfolio projects</span><small>{stats.publicPortfolios} public · {stats.flaggedPortfolios} flagged</small></div>
        </div>
        <div className="stat-card">
          <span className="stat-icon ink"><Icon name="check" size={20} /></span>
          <div><strong>{stats.reviewsCompleted}</strong><span>Portfolio reviews completed</span><small>{stats.reviewsRated} rated by students</small></div>
        </div>
        <div className="stat-card">
          <span className="stat-icon gold"><Icon name="star" size={20} /></span>
          <div>
            <strong>{stats.avgFeedbackQuality ? stats.avgFeedbackQuality.toFixed(2) : '—'}<small>{stats.avgFeedbackQuality ? ' / 5' : ''}</small></strong>
            <span>Avg. feedback quality</span>
            <small>Avg. portfolio score {stats.avgPortfolioScore ? stats.avgPortfolioScore.toFixed(2) : '—'}</small>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon violet"><Icon name="sparkle" size={20} /></span>
          <div><strong>{stats.engagementRate}%</strong><span>Student engagement rate</span><small>{stats.designersWithRequests} of {stats.activeDesigners} requested a review</small></div>
        </div>
      </div>

      <div className="admin-grid">
        <section className="panel">
          <div className="panel-head-row">
            <div>
              <h2>Review requests by status</h2>
              <p className="muted-sm">{stats.totalRequests} total requests across the platform</p>
            </div>
          </div>
          <div className="bar-list">
            {STATUS_BARS.map((b) => {
              const value = stats.requestStatus[b.key] || 0;
              return (
                <div key={b.key} className="bar-row">
                  <span className="bar-label">{b.label}</span>
                  <div className="bar-track"><span className="bar-fill" style={{ width: `${(value / maxStatus) * 100}%`, background: b.color }} /></div>
                  <strong className="bar-value">{value}</strong>
                </div>
              );
            })}
          </div>
        </section>

        <section className="panel">
          <div className="panel-head-row">
            <div>
              <h2>Portfolios by discipline</h2>
              <p className="muted-sm">Where students are focusing their work</p>
            </div>
          </div>
          {categoryBreakdown.length === 0 ? (
            <p className="muted-sm">No portfolio items yet.</p>
          ) : (
            <div className="bar-list">
              {categoryBreakdown.map((c, i) => (
                <div key={c.category} className="bar-row">
                  <span className="bar-label">{c.category}</span>
                  <div className="bar-track"><span className="bar-fill" style={{ width: `${(c.count / maxCat) * 100}%`, background: ['#D9572B', '#2F7D6B', '#3B6FA0', '#E3A72F', '#7C5CBF', '#B8546A'][i % 6] }} /></div>
                  <strong className="bar-value">{c.count}</strong>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="panel">
          <div className="panel-head-row">
            <div>
              <h2>Top mentors</h2>
              <p className="muted-sm">Ranked by completed reviews and feedback quality</p>
            </div>
            <button type="button" className="text-link" onClick={onGoUsers}>Manage mentors</button>
          </div>
          <ul className="top-mentor-list">
            {topMentors.map((m, i) => (
              <li key={m.id}>
                <span className="rank">{i + 1}</span>
                <Avatar name={m.name} size={38} />
                <div className="top-mentor-main">
                  <strong>{m.name}</strong>
                  <span className="muted-sm">{m.title}{m.company ? ` · ${m.company}` : ''}</span>
                </div>
                <div className="top-mentor-stats">
                  <strong>{m.stats.completedReviews} <small>reviews</small></strong>
                  <span className="muted-sm">{m.stats.avgQuality ? `★ ${m.stats.avgQuality.toFixed(1)} quality` : 'No ratings yet'}</span>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="panel">
          <div className="panel-head-row">
            <div>
              <h2>Recent activity</h2>
              <p className="muted-sm">Latest requests, feedback and sign-ups</p>
            </div>
          </div>
          <ul className="activity-list">
            {recentActivity.map((a, i) => (
              <li key={i}>
                <span className={cx('activity-icon', `act-${a.type}`)}>
                  <Icon name={a.type === 'request' ? 'send' : a.type === 'feedback' ? 'message' : 'users'} size={15} />
                </span>
                <div>
                  <strong>{a.text}</strong>
                  {a.detail && <span className="activity-detail">“{a.detail}”</span>}
                </div>
                <span className="muted-sm activity-time">{timeAgo(a.createdAt)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

/* -------------------------------- Users -------------------------------- */
function UsersPanel() {
  const toast = useToast();
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState(null);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('all');
  const [status, setStatus] = useState('all');
  const [busyId, setBusyId] = useState(null);
  const [confirmSuspend, setConfirmSuspend] = useState(null);
  const [confirmRole, setConfirmRole] = useState(null);
  const [alertTarget, setAlertTarget] = useState(null);

  const load = useCallback(() => {
    setError('');
    api('/admin/users')
      .then((d) => setUsers(d.users))
      .catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const roleCounts = useMemo(() => {
    const counts = { all: users?.length || 0, designer: 0, mentor: 0, admin: 0 };
    for (const u of users || []) counts[u.role] = (counts[u.role] || 0) + 1;
    return counts;
  }, [users]);

  const filtered = useMemo(() => {
    if (!users) return [];
    const term = search.trim().toLowerCase();
    return users.filter((u) => {
      if (role !== 'all' && u.role !== role) return false;
      if (status === 'active' && !u.isActive) return false;
      if (status === 'suspended' && u.isActive) return false;
      if (status === 'unverified' && !(u.role === 'mentor' && !u.isVerified)) return false;
      if (term && !`${u.name} ${u.email} ${u.title} ${u.company} ${roleLabel(u.role)}`.toLowerCase().includes(term)) return false;
      return true;
    });
  }, [users, search, role, status]);

  const patchUser = async (user, body, successMsg) => {
    setBusyId(user.id);
    try {
      const res = await api(`/admin/users/${user.id}`, { method: 'PATCH', body });
      setUsers((prev) => prev.map((u) => (u.id === user.id ? res.user : u)));
      toast.push(successMsg);
    } catch (e) {
      toast.push(e.message, 'error');
    } finally {
      setBusyId(null);
    }
  };

  const confirmDeactivate = async () => {
    const user = confirmSuspend;
    setConfirmSuspend(null);
    await patchUser(user, { isActive: false }, `${user.name}'s account has been suspended.`);
  };

  const confirmRoleChange = async () => {
    const change = confirmRole;
    setConfirmRole(null);
    if (!change) return;
    const phrase = change.role === 'admin' ? 'an admin' : change.role === 'mentor' ? 'a mentor' : 'a student';
    await patchUser(change.user, { role: change.role }, `${change.user.name} is now ${phrase}.`);
  };

  const roleButtons = (u) => {
    if (u.id === currentUser.id) return null;
    const targets =
      u.role === 'designer'
        ? [{ role: 'mentor', label: 'Make mentor' }, { role: 'admin', label: 'Make admin' }]
        : u.role === 'mentor'
          ? [{ role: 'admin', label: 'Make admin' }, { role: 'designer', label: 'Make student' }]
          : [{ role: 'mentor', label: 'Make mentor' }, { role: 'designer', label: 'Make student' }];
    return targets.map((t) => (
      <button key={t.role} type="button" className="btn btn-ghost btn-xs" disabled={busyId === u.id} onClick={() => setConfirmRole({ user: u, role: t.role })}>
        {t.label}
      </button>
    ));
  };

  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!users) return <PageLoader label="Loading users…" />;

  const summaryCards = [
    { key: 'all', label: 'All accounts', value: roleCounts.all, icon: 'users', cls: 'violet' },
    { key: 'admin', label: 'Admins', value: roleCounts.admin, icon: 'shield', cls: 'ink' },
    { key: 'mentor', label: 'Mentors', value: roleCounts.mentor, icon: 'star', cls: 'sage' },
    { key: 'designer', label: 'Students', value: roleCounts.designer, icon: 'folder', cls: 'coral' },
  ];

  return (
    <div className="admin-panel">
      <div className="role-summary-grid">
        {summaryCards.map((c) => (
          <button
            key={c.key}
            type="button"
            className={cx('role-summary-card panel', role === c.key && 'active')}
            onClick={() => setRole(c.key)}
            aria-pressed={role === c.key}
          >
            <span className={cx('stat-icon', c.cls)}><Icon name={c.icon} size={19} /></span>
            <span>
              <strong>{c.value}</strong>
              <small>{c.label}</small>
            </span>
          </button>
        ))}
      </div>

      <div className="filter-bar panel compact">
        <div className="search-input">
          <Icon name="search" size={18} />
          <input type="search" placeholder="Search all students, mentors and admins by name, email or role…" aria-label="Search all users" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="filter-group">
          <label htmlFor="u-role">Role</label>
          <select id="u-role" value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="all">All roles</option>
            <option value="designer">Students</option>
            <option value="mentor">Mentors</option>
            <option value="admin">Admins</option>
          </select>
        </div>
        <div className="filter-group">
          <label htmlFor="u-status">Account status</label>
          <select id="u-status" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="all">Any status</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
            <option value="unverified">Unverified mentors</option>
          </select>
        </div>
        <span className="muted-sm results-inline">{filtered.length} of {users.length} accounts</span>
      </div>

      <div className="table-wrap panel">
        <table className="data-table">
          <thead>
            <tr>
              <th>Account</th>
              <th>Role</th>
              <th>Profile</th>
              <th>Activity</th>
              <th>Status</th>
              <th className="ta-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((u) => (
              <tr key={u.id} className={cx(!u.isActive && 'row-muted')}>
                <td>
                  <div className="table-user">
                    <Avatar name={u.name} size={36} />
                    <div>
                      <strong>{u.name}{u.id === currentUser.id ? ' (you)' : ''}</strong>
                      <span>{u.email}</span>
                    </div>
                  </div>
                </td>
                <td>
                  <Badge tone={ROLE_META[u.role]?.tone || 'neutral'}>{roleLabel(u.role)}</Badge>
                  {u.role === 'mentor' && u.isVerified && <span className="verified inline" title="Verified mentor"><Icon name="check" size={10} /></span>}
                </td>
                <td>
                  <strong className="cell-strong">{u.title || '—'}</strong>
                  <span className="cell-sub">{u.company || u.domain || '—'}{u.location ? ` · ${u.location}` : ''}</span>
                </td>
                <td>
                  {u.role === 'designer' && (
                    <span className="cell-sub">{u.stats.portfolios} projects · {u.stats.requests} requests · {u.stats.feedbackReceived} feedback · {u.stats.alertsReceived || 0} alerts</span>
                  )}
                  {u.role === 'mentor' && (
                    <span className="cell-sub">{u.stats.completedReviews} reviews · {u.stats.avgQuality ? `★ ${u.stats.avgQuality.toFixed(1)} quality` : 'no ratings'} · {u.stats.activeRequests} active</span>
                  )}
                  {u.role === 'admin' && (
                    <span className="cell-sub">Platform administrator · {u.stats.alertsSent || 0} alerts sent</span>
                  )}
                </td>
                <td>
                  <div className="status-cell">
                    <Badge tone={u.isActive ? 'success' : 'danger'} dot>{u.isActive ? 'Active' : 'Suspended'}</Badge>
                    <span className="cell-sub">Joined {formatDate(u.createdAt)}</span>
                  </div>
                </td>
                <td className="ta-right">
                  {u.id === currentUser.id ? (
                    <span className="muted-sm">That&apos;s you</span>
                  ) : (
                    <div className="table-actions role-actions">
                      {u.role === 'designer' && (
                        <button type="button" className="btn btn-secondary btn-xs" disabled={busyId === u.id} onClick={() => setAlertTarget(u)}>
                          <Icon name="alert" size={13} /> Alert
                        </button>
                      )}
                      {roleButtons(u)}
                      {u.role === 'mentor' && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-xs"
                          disabled={busyId === u.id}
                          onClick={() => patchUser(u, { isVerified: !u.isVerified }, u.isVerified ? `${u.name} is no longer verified.` : `${u.name} is now a verified mentor.`)}
                        >
                          {u.isVerified ? 'Unverify' : 'Verify'}
                        </button>
                      )}
                      {u.role !== 'admin' && (u.isActive ? (
                        <button type="button" className="btn btn-ghost btn-xs danger-text" disabled={busyId === u.id} onClick={() => setConfirmSuspend(u)}>Suspend</button>
                      ) : (
                        <button type="button" className="btn btn-secondary btn-xs" disabled={busyId === u.id} onClick={() => patchUser(u, { isActive: true }, `${u.name}'s account has been reactivated.`)}>Reactivate</button>
                      ))}
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <EmptyState icon="search" title="No accounts match" text="Try a different search or clear the filters above." />}
      </div>

      <Modal
        open={!!confirmSuspend}
        onClose={() => setConfirmSuspend(null)}
        title="Suspend this account?"
        eyebrow="Access control"
        size="sm"
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setConfirmSuspend(null)}>Keep active</button>
            <button type="button" className="btn btn-danger" onClick={confirmDeactivate}>Suspend account</button>
          </>
        }
      >
        <p>
          <strong>{confirmSuspend?.name}</strong> ({confirmSuspend?.email}) will be signed out immediately and blocked from signing in. Their portfolio and history stay
          intact, and you can reactivate the account at any time.
        </p>
      </Modal>

      <Modal
        open={!!confirmRole}
        onClose={() => setConfirmRole(null)}
        title={confirmRole ? `Change role to ${roleLabel(confirmRole.role)}?` : 'Change role'}
        eyebrow="Role & access"
        size="sm"
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setConfirmRole(null)}>Cancel</button>
            <button type="button" className={cx('btn', confirmRole && confirmRole.role !== 'admin' && confirmRole.user.role === 'admin' ? 'btn-danger' : 'btn-primary')} onClick={confirmRoleChange}>
              Yes, make {confirmRole ? roleLabel(confirmRole.role).toLowerCase() : ''}
            </button>
          </>
        }
      >
        {confirmRole && (
          <p>
            <strong>{confirmRole.user.name}</strong> ({confirmRole.user.email}) will become{' '}
            <strong>{confirmRole.role === 'admin' ? 'an admin' : confirmRole.role === 'mentor' ? 'a mentor' : 'a student'}</strong>.{' '}
            {confirmRole.role === 'mentor' && 'Mentors can review student projects and send alerts to their students.'}
            {confirmRole.role === 'admin' && 'Admins can manage all users, roles and platform content.'}
            {confirmRole.role === 'designer' && 'Student accounts can only see and manage their own portfolio, requests, feedback and alerts.'}
            {' '}The change takes effect immediately.
          </p>
        )}
      </Modal>

      {alertTarget && (
        <SendAlertModal
          student={{ id: alertTarget.id, name: alertTarget.name }}
          onClose={() => setAlertTarget(null)}
          onSent={() => load()}
        />
      )}
    </div>
  );
}

/* ------------------------------ Portfolios ------------------------------ */
function PortfoliosPanel() {
  const toast = useToast();
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [flagFilter, setFlagFilter] = useState('all');
  const [flagging, setFlagging] = useState(null);
  const [flagReason, setFlagReason] = useState('');
  const [deleting, setDeleting] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(() => {
    setError('');
    api('/admin/portfolio')
      .then((d) => setItems(d.items))
      .catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    if (!items) return [];
    const term = search.trim().toLowerCase();
    return items.filter((it) => {
      if (category !== 'all' && it.category !== category) return false;
      if (flagFilter === 'flagged' && !it.isFlagged) return false;
      if (flagFilter === 'public' && (!it.isPublic || it.isFlagged)) return false;
      if (flagFilter === 'hidden' && it.isPublic) return false;
      if (term && !`${it.title} ${it.designer?.name} ${it.designer?.title} ${it.category} ${it.description}`.toLowerCase().includes(term)) return false;
      return true;
    });
  }, [items, search, category, flagFilter]);

  const patchItem = async (item, body, successMsg) => {
    setBusyId(item.id);
    try {
      const res = await api(`/admin/portfolio/${item.id}`, { method: 'PATCH', body });
      setItems((prev) => prev.map((it) => (it.id === item.id ? res.item : it)));
      toast.push(successMsg);
    } catch (e) {
      toast.push(e.message, 'error');
    } finally {
      setBusyId(null);
    }
  };

  const submitFlag = async (e) => {
    e.preventDefault();
    if (!flagging) return;
    const item = flagging;
    setFlagging(null);
    await patchItem(item, { isFlagged: true, flagReason: flagReason.trim() || 'Flagged for review by the admin team.' }, 'Project flagged and hidden from public view.');
    setFlagReason('');
  };

  const confirmDelete = async () => {
    const item = deleting;
    setDeleting(null);
    setBusyId(item.id);
    try {
      await api(`/admin/portfolio/${item.id}`, { method: 'DELETE' });
      setItems((prev) => prev.filter((it) => it.id !== item.id));
      toast.push('Portfolio project removed.');
    } catch (e) {
      toast.push(e.message, 'error');
    } finally {
      setBusyId(null);
    }
  };

  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!items) return <PageLoader label="Loading portfolio content…" />;

  return (
    <div className="admin-panel">
      <div className="filter-bar panel compact">
        <div className="search-input">
          <Icon name="search" size={18} />
          <input type="search" placeholder="Search projects, disciplines or students…" aria-label="Search portfolio projects" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="filter-group">
          <label htmlFor="p-cat">Category</label>
          <select id="p-cat" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="all">All categories</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="filter-group">
          <label htmlFor="p-flag">Visibility</label>
          <select id="p-flag" value={flagFilter} onChange={(e) => setFlagFilter(e.target.value)}>
            <option value="all">All content</option>
            <option value="public">Public &amp; healthy</option>
            <option value="flagged">Flagged</option>
            <option value="hidden">Private / hidden</option>
          </select>
        </div>
        <span className="muted-sm results-inline">{filtered.length} of {items.length} projects</span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="folder" title="No portfolio projects match" text="Try clearing a filter or searching for a different student." />
      ) : (
        <div className="admin-portfolio-grid">
          {filtered.map((it) => (
            <article key={it.id} className={cx('admin-project panel', it.isFlagged && 'flagged')}>
              <div className="admin-project-cover">
                <Cover src={it.coverUrl} title={it.title} category={it.category} />
                <div className="manage-badges">
                  {it.isFlagged ? <Badge tone="danger">Flagged</Badge> : it.isPublic ? <Badge tone="success">Public</Badge> : <Badge tone="dark">Hidden</Badge>}
                </div>
              </div>
              <div className="admin-project-body">
                <div className="admin-project-title">
                  <h3>{it.title}</h3>
                  <Badge tone="neutral">{it.category}</Badge>
                </div>
                <p className="cell-sub">By <strong>{it.designer?.name}</strong> · {it.designer?.title} · {it.year || formatDate(it.createdAt)}</p>
                <p className="admin-project-desc">{it.description}</p>
                {it.isFlagged && it.flagReason && <p className="flag-note"><Icon name="flag" size={14} /> {it.flagReason}</p>}
                <div className="manage-actions">
                  {it.isFlagged ? (
                    <button type="button" className="btn btn-secondary btn-sm" disabled={busyId === it.id} onClick={() => patchItem(it, { isFlagged: false }, 'Flag removed — project can be public again.')}>
                      <Icon name="check" size={14} /> Remove flag
                    </button>
                  ) : (
                    <button type="button" className="btn btn-secondary btn-sm" disabled={busyId === it.id} onClick={() => { setFlagging(it); setFlagReason(''); }}>
                      <Icon name="flag" size={14} /> Flag content
                    </button>
                  )}
                  <button type="button" className="btn btn-ghost btn-sm" disabled={busyId === it.id} onClick={() => patchItem(it, { isPublic: !it.isPublic }, it.isPublic ? 'Project hidden from public portfolios.' : 'Project republished.')}>
                    <Icon name={it.isPublic ? 'eyeOff' : 'eye'} size={14} /> {it.isPublic ? 'Hide' : 'Republish'}
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm danger-text" disabled={busyId === it.id} onClick={() => setDeleting(it)}>
                    <Icon name="trash" size={14} /> Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={!!flagging}
        onClose={() => setFlagging(null)}
        title="Flag this project?"
        eyebrow="Content moderation"
        size="sm"
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setFlagging(null)}>Cancel</button>
            <button type="submit" form="flag-form" className="btn btn-danger"><Icon name="flag" size={14} /> Flag &amp; hide</button>
          </>
        }
      >
        <form id="flag-form" onSubmit={submitFlag} className="form-stack">
          <p className="muted-sm">
            Flagging immediately hides <strong>{flagging?.title}</strong> from public portfolios and notifies the student via the flag note shown on their project.
          </p>
          <Field label="Reason for flagging" htmlFor="flag-reason" hint="Visible to the student on their portfolio page.">
            <textarea id="flag-reason" rows="3" value={flagReason} onChange={(e) => setFlagReason(e.target.value)} placeholder="Describe the concern: shared contact details, work that isn't the student's own, misleading credits…" />
          </Field>
        </form>
      </Modal>

      <Modal
        open={!!deleting}
        onClose={() => setDeleting(null)}
        title="Delete this project permanently?"
        eyebrow="Content moderation"
        size="sm"
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setDeleting(null)}>Keep project</button>
            <button type="button" className="btn btn-danger" onClick={confirmDelete}>Delete permanently</button>
          </>
        }
      >
        <p>
          <strong>{deleting?.title}</strong> by {deleting?.designer?.name} will be removed from the platform, including any review requests that reference it. This cannot be
          undone.
        </p>
      </Modal>
    </div>
  );
}

/* ------------------------------- Feedback ------------------------------- */
function FeedbackPanel() {
  const toast = useToast();
  const [list, setList] = useState(null);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [busyId, setBusyId] = useState(null);
  const [hiding, setHiding] = useState(null);

  const load = useCallback(() => {
    setError('');
    api('/admin/feedback')
      .then((d) => setList(d.feedback))
      .catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    if (!list) return [];
    if (filter === 'hidden') return list.filter((f) => f.isHidden);
    if (filter === 'visible') return list.filter((f) => !f.isHidden);
    if (filter === 'low') return list.filter((f) => f.qualityRating !== null && f.qualityRating <= 2);
    if (filter === 'unrated') return list.filter((f) => f.qualityRating === null);
    return list;
  }, [list, filter]);

  const setHidden = async (fb, value) => {
    setBusyId(fb.id);
    try {
      await api(`/admin/feedback/${fb.id}`, { method: 'PATCH', body: { isHidden: value } });
      setList((prev) => prev.map((x) => (x.id === fb.id ? { ...x, isHidden: value } : x)));
      toast.push(value ? 'Feedback hidden from the designer and public stats.' : 'Feedback restored.');
    } catch (e) {
      toast.push(e.message, 'error');
    } finally {
      setBusyId(null);
    }
  };

  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!list) return <PageLoader label="Loading feedback…" />;

  const hiddenCount = list.filter((f) => f.isHidden).length;

  return (
    <div className="admin-panel">
      <div className="filter-bar panel compact">
        <div className="tabs-row inline-tabs">
          {[
            { key: 'all', label: 'All feedback' },
            { key: 'visible', label: 'Visible' },
            { key: 'low', label: 'Low rated (≤ 2)' },
            { key: 'unrated', label: 'Awaiting rating' },
            { key: 'hidden', label: 'Hidden' },
          ].map((t) => (
            <button key={t.key} type="button" className={cx('tab-pill', filter === t.key && 'active')} onClick={() => setFilter(t.key)}>
              {t.label}
            </button>
          ))}
        </div>
        <span className="muted-sm results-inline">{filtered.length} shown · {hiddenCount} hidden overall</span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="message" title="No feedback in this view" text="Switch to another filter to see submitted feedback." />
      ) : (
        <div className="admin-feedback-list">
          {filtered.map((f) => (
            <article key={f.id} className={cx('admin-feedback panel', f.isHidden && 'flagged')}>
              <div className="admin-feedback-head">
                <div className="fb-person">
                  <Avatar name={f.mentor.name} size={42} />
                  <div>
                    <strong>{f.mentor.name} <Icon name="arrowRight" size={13} className="muted" /> {f.designer.name}</strong>
                    <span>{f.requestTitle}</span>
                    <small>{formatDate(f.createdAt)}</small>
                  </div>
                </div>
                <div className="admin-feedback-scores">
                  <div>
                    <span className="muted-sm">Portfolio score</span>
                    <Score value={f.overallRating} />
                  </div>
                  <div>
                    <span className="muted-sm">Student rated quality</span>
                    {f.qualityRating ? <Score value={f.qualityRating} /> : <Badge tone="muted">Not rated</Badge>}
                  </div>
                </div>
              </div>
              <div className="admin-feedback-body">
                <p><strong>Strengths:</strong> {f.strengths}</p>
                <p><strong>Critique:</strong> {f.comments}</p>
                <p><strong>Next steps:</strong> {f.suggestions}</p>
                {f.qualityNote && <p className="quality-note">Designer note: “{f.qualityNote}”</p>}
              </div>
              <div className="admin-feedback-foot">
                {f.isHidden ? <Badge tone="danger">Hidden from platform</Badge> : <Badge tone="success">Visible</Badge>}
                <div className="table-actions">
                  {f.isHidden ? (
                    <button type="button" className="btn btn-secondary btn-sm" disabled={busyId === f.id} onClick={() => setHidden(f, false)}>
                      <Icon name="eye" size={14} /> Restore feedback
                    </button>
                  ) : (
                    <button type="button" className="btn btn-ghost btn-sm danger-text" disabled={busyId === f.id} onClick={() => setHiding(f)}>
                      <Icon name="eyeOff" size={14} /> Hide feedback
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={!!hiding}
        onClose={() => setHiding(null)}
        title="Hide this feedback?"
        eyebrow="Feedback quality"
        size="sm"
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setHiding(null)}>Cancel</button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => {
                const fb = hiding;
                setHiding(null);
                setHidden(fb, true);
              }}
            >
              Hide feedback
            </button>
          </>
        }
      >
        <p>
          Hidden feedback disappears from the student's feedback page and is excluded from platform quality averages. The record is kept and can be restored at any time.
        </p>
      </Modal>
    </div>
  );
}

/* -------------------------------- Page -------------------------------- */
export default function Admin() {
  const [tab, setTab] = useState('overview');

  return (
    <div className="container page-pad admin-page">
      <div className="page-head">
        <div>
          <div className="eyebrow">Admin management panel</div>
          <h1>Platform overview &amp; access control</h1>
          <p className="page-sub">See who is an admin, mentor or student, promote or demote roles, manage accounts, keep portfolio content healthy and protect feedback quality.</p>
        </div>
      </div>

      <div className="admin-tabs" role="tablist" aria-label="Admin sections">
        {TABS.map((t) => (
          <button key={t.key} type="button" role="tab" aria-selected={tab === t.key} className={cx('admin-tab', tab === t.key && 'active')} onClick={() => setTab(t.key)}>
            <Icon name={t.icon} size={17} /> {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && <Overview onGoUsers={() => setTab('users')} />}
      {tab === 'users' && <UsersPanel />}
      {tab === 'portfolios' && <PortfoliosPanel />}
      {tab === 'feedback' && <FeedbackPanel />}
    </div>
  );
}
