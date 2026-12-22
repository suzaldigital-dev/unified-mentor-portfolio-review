import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { ALERT_TYPE_META } from '../AlertModal.jsx';
import { AVAILABILITY, EXPERTISE_OPTIONS, STATUS_META } from '../constants.js';
import {
  Avatar, Badge, Cover, EmptyState, ErrorNote, Field, Icon, Modal, PageLoader, Score, SectionHeading, Stars, StatusBadge, cx, formatDate, timeAgo, useToast,
} from '../ui.jsx';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

/* ================================================================== */
/* Designer dashboard                                                  */
/* ================================================================== */
function DesignerDashboard({ user }) {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setError('');
    Promise.all([api('/portfolio/mine'), api('/requests'), api('/feedback'), api('/mentors'), api('/alerts')])
      .then(([p, r, f, m, a]) => setData({ items: p.items, requests: r.requests, feedback: f.feedback, mentors: m.mentors, alerts: a.alerts, unread: a.unread }))
      .catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const markRead = async (id) => {
    try {
      await api(`/alerts/${id}/read`, { method: 'PATCH' });
      setData((prev) => ({
        ...prev,
        alerts: prev.alerts.map((a) => (a.id === id ? { ...a, isRead: true } : a)),
        unread: Math.max(0, prev.unread - 1),
      }));
    } catch (e) {
      toast.push(e.message, 'error');
    }
  };

  const markAllRead = async () => {
    try {
      await api('/alerts/read-all', { method: 'POST' });
      setData((prev) => ({ ...prev, alerts: prev.alerts.map((a) => ({ ...a, isRead: true })), unread: 0 }));
      toast.push('All alerts marked as read.');
    } catch (e) {
      toast.push(e.message, 'error');
    }
  };

  const derived = useMemo(() => {
    if (!data) return null;
    const active = data.requests.filter((r) => ['pending', 'accepted'].includes(r.status));
    const completed = data.requests.filter((r) => r.status === 'completed');
    const avgScore = data.feedback.length
      ? data.feedback.reduce((sum, f) => sum + f.overallRating, 0) / data.feedback.length
      : null;
    const profileFields = [user.title, user.bio, user.location, user.domain, user.skills.length > 0, user.portfolioUrl];
    const filled = profileFields.filter(Boolean).length + (data.items.length ? 1 : 0);
    const completeness = Math.round((filled / (profileFields.length + 1)) * 100);

    const skillsLower = user.skills.map((s) => s.toLowerCase());
    const recommended = [...data.mentors]
      .filter((m) => m.availability !== 'closed')
      .map((m) => {
        let score = 0;
        if (user.domain && m.expertise.some((e) => e.toLowerCase().includes(user.domain.toLowerCase()) || user.domain.toLowerCase().includes(e.toLowerCase()))) score += 3;
        if (m.expertise.includes('Portfolio Storytelling')) score += 0.5;
        if (m.availability === 'open') score += 0.5;
        score += (m.stats.avgQuality || 0) * 0.2;
        if (m.skills.some((s) => skillsLower.includes(s.toLowerCase()))) score += 1;
        return { ...m, matchScore: score };
      })
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 2);

    return { active, completed, avgScore, completeness, recommended };
  }, [data, user]);

  if (error) return <div className="container page-pad"><ErrorNote>{error}</ErrorNote><button className="btn btn-secondary" onClick={load}>Try again</button></div>;
  if (!data) return <PageLoader label="Loading your dashboard…" />;

  const latestFeedback = data.feedback.slice(0, 2);

  return (
    <div className="container page-pad dashboard">
      <div className="dash-head">
        <div>
          <div className="eyebrow">{greeting()}, {user.name.split(' ')[0]}</div>
          <h1>Your portfolio, in motion.</h1>
          <p className="dash-sub">Track review requests, read mentor feedback and keep your case studies sharp.</p>
        </div>
        <div className="dash-actions">
          <Link to="/portfolio" className="btn btn-secondary"><Icon name="plus" size={17} /> Add a project</Link>
          <Link to="/requests?new=1" className="btn btn-primary"><Icon name="send" size={16} /> Request a review</Link>
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <span className="stat-icon coral"><Icon name="folder" size={20} /></span>
          <div><strong>{data.items.length}</strong><span>Portfolio projects</span></div>
          <Link to="/portfolio" className="stat-link">Manage <Icon name="arrowRight" size={13} /></Link>
        </div>
        <div className="stat-card">
          <span className="stat-icon amber"><Icon name="inbox" size={20} /></span>
          <div><strong>{derived.active.length}</strong><span>Reviews in progress</span></div>
          <Link to="/requests" className="stat-link">View <Icon name="arrowRight" size={13} /></Link>
        </div>
        <div className="stat-card">
          <span className="stat-icon sage"><Icon name="message" size={20} /></span>
          <div><strong>{data.feedback.length}</strong><span>Feedback received</span></div>
          <Link to="/feedback" className="stat-link">Read <Icon name="arrowRight" size={13} /></Link>
        </div>
        <div className="stat-card">
          <span className="stat-icon ink"><Icon name="star" size={20} /></span>
          <div>
            <strong>{derived.avgScore ? derived.avgScore.toFixed(1) : '—'}<small>{derived.avgScore ? ' / 5' : ''}</small></strong>
            <span>Avg. mentor score</span>
          </div>
        </div>
      </div>

      <div className="dash-grid">
        <div className="dash-main">
          <section className="panel alerts-panel">
            <SectionHeading
              title="Alerts from your mentors"
              text="Project selections, enhancement requests and updates from mentors and the platform admin — visible only to you."
              action={
                data.unread > 0 ? (
                  <button type="button" className="btn btn-secondary btn-sm" onClick={markAllRead}>
                    Mark all read ({data.unread})
                  </button>
                ) : (
                  <Badge tone="muted">All caught up</Badge>
                )
              }
            />
            {data.alerts.length === 0 ? (
              <EmptyState icon="alert" title="No alerts yet" text="When a mentor selects your project or asks for an enhancement, it will appear here." />
            ) : (
              <ul className="alert-list">
                {data.alerts.slice(0, 6).map((a) => {
                  const meta = ALERT_TYPE_META[a.type] || ALERT_TYPE_META.general;
                  return (
                    <li key={a.id} className={cx('alert-item', !a.isRead && 'unread')}>
                      <span className={cx('alert-icon', `alert-${a.type}`)}>
                        <Icon name={meta.icon} size={17} />
                      </span>
                      <div className="alert-main">
                        <div className="alert-head">
                          <strong>{a.title}</strong>
                          <Badge tone={meta.tone}>{meta.label}</Badge>
                          {!a.isRead && <span className="alert-unread-dot" aria-label="Unread" />}
                        </div>
                        <p>{a.message}</p>
                        <span className="alert-meta">
                          {a.sender.name} · {a.sender.role === 'admin' ? 'Platform admin' : a.sender.title || 'Mentor'}
                          {a.request ? ` · “${a.request.title}”` : ''} · {timeAgo(a.createdAt)}
                        </span>
                      </div>
                      {!a.isRead && (
                        <button type="button" className="btn btn-ghost btn-xs" onClick={() => markRead(a.id)}>
                          Mark read
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="panel">
            <SectionHeading
              title="Review requests"
              text="Every portfolio review you've asked for, newest first."
              action={<Link to="/requests" className="btn btn-ghost btn-sm">All requests <Icon name="arrowRight" size={14} /></Link>}
            />
            {data.requests.length === 0 ? (
              <EmptyState
                icon="send"
                title="No review requests yet"
                text="Pick a project and a mentor, then send your first request. Specific asks get better feedback."
                action={<Link to="/requests?new=1" className="btn btn-primary btn-sm"><Icon name="plus" size={15} /> Request a review</Link>}
              />
            ) : (
              <ul className="mini-list">
                {data.requests.slice(0, 4).map((r) => (
                  <li key={r.id} className="mini-row">
                    <Avatar name={r.mentor.name} size={40} />
                    <div className="mini-row-main">
                      <Link to={`/requests?view=${r.id}`} className="mini-row-title">{r.title}</Link>
                      <span className="mini-row-meta">
                        {r.mentor.name} · {timeAgo(r.createdAt)} {r.followUpOf && <span className="tag-soft">Follow-up</span>}
                      </span>
                    </div>
                    <StatusBadge status={r.status} meta={STATUS_META} />
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="panel">
            <SectionHeading
              title="Latest feedback"
              text="Structured notes from your mentors — strengths, critique and next steps."
              action={<Link to="/feedback" className="btn btn-ghost btn-sm">All feedback <Icon name="arrowRight" size={14} /></Link>}
            />
            {latestFeedback.length === 0 ? (
              <EmptyState icon="message" title="No feedback yet" text="Once a mentor completes your review, their feedback will appear here." />
            ) : (
              <div className="feedback-teaser-grid">
                {latestFeedback.map((f) => (
                  <article key={f.id} className="feedback-teaser">
                    <div className="feedback-teaser-head">
                      <Avatar name={f.mentor.name} size={38} />
                      <div>
                        <strong>{f.mentor.name}</strong>
                        <span>{f.mentor.title} · {formatDate(f.createdAt)}</span>
                      </div>
                      <Score value={f.overallRating} suffix="" />
                    </div>
                    <p className="feedback-teaser-title">{f.request.title}</p>
                    <p className="feedback-teaser-text">{f.suggestions.slice(0, 170)}…</p>
                    <Link to={`/feedback?view=${f.id}`} className="text-link">Read full feedback <Icon name="arrowRight" size={14} /></Link>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="dash-side">
          <section className="panel profile-complete">
            <div className="panel-head-row">
              <h3>Profile strength</h3>
              <span className="pct">{derived.completeness}%</span>
            </div>
            <div className="progress"><span style={{ width: `${derived.completeness}%` }} /></div>
            <p className="muted-sm">
              {derived.completeness === 100 ? 'Your profile is complete — great for first impressions.' : 'Complete your bio, skills and links so mentors know what to look for.'}
            </p>
            <Link to="/portfolio?profile=1" className="btn btn-secondary btn-sm btn-block"><Icon name="edit" size={15} /> Edit profile</Link>
          </section>

          <section className="panel">
            <div className="panel-head-row">
              <h2>Your portfolio</h2>
              <Link to="/portfolio" className="text-link">Manage</Link>
            </div>
            {data.items.length === 0 ? (
              <p className="muted-sm">No projects yet. Upload your first case study to start requesting reviews.</p>
            ) : (
              <div className="side-portfolio">
                {data.items.slice(0, 3).map((p) => (
                  <Link key={p.id} to="/portfolio" className="side-portfolio-item">
                    <Cover src={p.coverUrl} title={p.title} category={p.category} />
                    <div>
                      <strong>{p.title.split('—')[0].trim()}</strong>
                      <span>{p.category} · {p.year || '—'}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
            {data.items.length > 0 && (
              <Link to={`/portfolio/u/${user.id}`} className="btn btn-ghost btn-sm btn-block"><Icon name="external" size={15} /> View public portfolio</Link>
            )}
          </section>

          <section className="panel">
            <div className="panel-head-row">
              <h2>Recommended mentors</h2>
              <Link to="/mentors" className="text-link">See all</Link>
            </div>
            <div className="side-mentors">
              {derived.recommended.map((m) => (
                <div key={m.id} className="side-mentor">
                  <div className="side-mentor-top">
                    <Avatar name={m.name} size={42} />
                    <div>
                      <strong>{m.name} {m.isVerified && <span className="verified"><Icon name="check" size={10} /></span>}</strong>
                      <span>{m.title}{m.company ? ` · ${m.company}` : ''}</span>
                    </div>
                  </div>
                  <div className="chip-row">
                    {m.expertise.slice(0, 2).map((e) => <span key={e} className="chip chip-sm">{e}</span>)}
                  </div>
                  <div className="side-mentor-foot">
                    <span className="muted-sm">{m.experienceYears} yrs exp · {m.stats.completedReviews} reviews</span>
                    <Link to={`/requests?new=1&mentor=${m.id}`} className="btn btn-primary btn-xs">Request</Link>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

/* ================================================================== */
/* Mentor dashboard                                                    */
/* ================================================================== */
function MentorDashboard({ user }) {
  const toast = useToast();
  const navigate = useNavigate();
  const [requests, setRequests] = useState(null);
  const [feedback, setFeedback] = useState([]);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [profile, setProfile] = useState(user);
  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState({ title: user.title, company: user.company, location: user.location, experienceYears: user.experienceYears, bio: user.bio, expertise: user.expertise });
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    setError('');
    Promise.all([api('/requests'), api('/feedback')])
      .then(([r, f]) => {
        setRequests(r.requests);
        setFeedback(f.feedback);
      })
      .catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const updateStatus = async (id, status) => {
    setBusyId(id);
    try {
      await api(`/requests/${id}/status`, { method: 'PATCH', body: { status } });
      toast.push(status === 'accepted' ? 'Request accepted — it is now in your review queue.' : 'Request declined.');
      load();
    } catch (e) {
      toast.push(e.message, 'error');
    } finally {
      setBusyId(null);
    }
  };

  const changeAvailability = async (availability) => {
    try {
      const res = await api('/auth/profile', { method: 'PATCH', body: { availability } });
      setProfile(res.user);
      toast.push('Availability updated.');
    } catch (e) {
      toast.push(e.message, 'error');
    }
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormErrors({});
    try {
      const res = await api('/auth/profile', {
        method: 'PATCH',
        body: { ...form, experienceYears: form.experienceYears === '' ? 0 : Number(form.experienceYears) },
      });
      setProfile(res.user);
      setEditOpen(false);
      toast.push('Mentor profile updated.');
    } catch (err) {
      if (err.fields) setFormErrors(err.fields);
      else toast.push(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (error) return <div className="container page-pad"><ErrorNote>{error}</ErrorNote><button className="btn btn-secondary" onClick={load}>Try again</button></div>;
  if (!requests) return <PageLoader label="Loading your dashboard…" />;

  const pending = requests.filter((r) => r.status === 'pending');
  const accepted = requests.filter((r) => r.status === 'accepted');
  const completed = requests.filter((r) => r.status === 'completed');
  const qualityRatings = feedback.filter((f) => f.qualityRating);
  const avgQuality = qualityRatings.length ? qualityRatings.reduce((s, f) => s + f.qualityRating, 0) / qualityRatings.length : null;
  const avail = AVAILABILITY[profile.availability] || AVAILABILITY.open;

  const toggleExpertise = (item) => {
    setForm((prev) => ({
      ...prev,
      expertise: prev.expertise.includes(item) ? prev.expertise.filter((x) => x !== item) : [...prev.expertise, item],
    }));
  };

  return (
    <div className="container page-pad dashboard">
      <div className="dash-head">
        <div>
          <div className="eyebrow">{greeting()}, {profile.name.split(' ')[0]}</div>
          <h1>Your review desk.</h1>
          <p className="dash-sub">Respond to requests, share structured feedback and keep your mentor profile fresh.</p>
        </div>
        <div className="dash-actions">
          <span className="avail-pill"><span className="avail-dot" style={{ background: avail.dot }} /> {avail.label}</span>
          <button type="button" className="btn btn-secondary" onClick={() => setEditOpen(true)}><Icon name="edit" size={15} /> Edit mentor profile</button>
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <span className="stat-icon amber"><Icon name="inbox" size={20} /></span>
          <div><strong>{pending.length}</strong><span>Awaiting your response</span></div>
        </div>
        <div className="stat-card">
          <span className="stat-icon coral"><Icon name="edit" size={20} /></span>
          <div><strong>{accepted.length}</strong><span>Ready to review</span></div>
        </div>
        <div className="stat-card">
          <span className="stat-icon sage"><Icon name="check" size={20} /></span>
          <div><strong>{feedback.length}</strong><span>Reviews completed</span></div>
        </div>
        <div className="stat-card">
          <span className="stat-icon ink"><Icon name="star" size={20} /></span>
          <div>
            <strong>{avgQuality ? avgQuality.toFixed(1) : '—'}<small>{avgQuality ? ' / 5' : ''}</small></strong>
            <span>Feedback quality rating</span>
          </div>
        </div>
      </div>

      <div className="dash-grid">
        <div className="dash-main">
          <section className="panel">
            <SectionHeading title="Awaiting your response" text="Accept a request to add it to your queue, or decline politely if you can't give it proper time." />
            {pending.length === 0 ? (
              <EmptyState icon="check" title="Inbox zero" text="No new requests waiting. We'll show them here as soon as designers reach out." />
            ) : (
              <div className="review-queue">
                {pending.map((r) => (
                  <article key={r.id} className="review-card">
                    <div className="review-card-head">
                      <div className="review-person">
                        <Avatar name={r.designer.name} size={44} />
                        <div>
                          <strong>{r.designer.name}</strong>
                          <span>{r.designer.title} · {r.designer.location}</span>
                        </div>
                      </div>
                      <span className="muted-sm">Sent {timeAgo(r.createdAt)}</span>
                    </div>
                    <h3>{r.title} {r.followUpOf && <span className="tag-soft">Follow-up</span>}</h3>
                    <p className="review-msg">{r.message}</p>
                    {r.focusAreas.length > 0 && (
                      <div className="chip-row"><span className="muted-sm">Wants feedback on:</span>{r.focusAreas.map((f) => <span key={f} className="chip chip-sm">{f}</span>)}</div>
                    )}
                    <div className="review-items">
                      {r.items.map((it) => (
                        <div key={it.id} className="review-item">
                          <Cover src={it.coverUrl} title={it.title} category={it.category} />
                          <div><strong>{it.title}</strong><span>{it.category} · {it.year}</span></div>
                        </div>
                      ))}
                    </div>
                    <div className="review-actions">
                      <Link to={`/requests?view=${r.id}`} className="btn btn-ghost btn-sm">View brief</Link>
                      <button type="button" className="btn btn-secondary btn-sm" disabled={busyId === r.id} onClick={() => updateStatus(r.id, 'declined')}>
                        Decline
                      </button>
                      <button type="button" className="btn btn-primary btn-sm" disabled={busyId === r.id} onClick={() => updateStatus(r.id, 'accepted')}>
                        <Icon name="check" size={15} /> {busyId === r.id ? 'Saving…' : 'Accept request'}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="panel">
            <SectionHeading title="Ready to review" text="Accepted requests waiting for your structured feedback." />
            {accepted.length === 0 ? (
              <EmptyState icon="edit" title="Nothing in the queue" text="Accept a pending request and it will appear here with a link to write feedback." />
            ) : (
              <ul className="mini-list">
                {accepted.map((r) => (
                  <li key={r.id} className="mini-row">
                    <Avatar name={r.designer.name} size={40} />
                    <div className="mini-row-main">
                      <span className="mini-row-title">{r.title}</span>
                      <span className="mini-row-meta">{r.designer.name} · {r.items.length} project{r.items.length > 1 ? 's' : ''} · accepted {timeAgo(r.updatedAt)}</span>
                    </div>
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => navigate(`/feedback?write=${r.id}`)}>
                      <Icon name="message" size={15} /> Write feedback
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="panel">
            <SectionHeading title="Recently completed" action={<Link to="/feedback" className="btn btn-ghost btn-sm">Feedback given <Icon name="arrowRight" size={14} /></Link>} />
            {completed.length === 0 ? (
              <p className="muted-sm">Completed reviews will appear here.</p>
            ) : (
              <ul className="mini-list">
                {completed.slice(0, 4).map((r) => (
                  <li key={r.id} className="mini-row">
                    <Avatar name={r.designer.name} size={40} />
                    <div className="mini-row-main">
                      <span className="mini-row-title">{r.title}</span>
                      <span className="mini-row-meta">
                        {r.designer.name} · {r.feedback ? `you scored it ${r.feedback.overallRating}/5` : 'feedback submitted'}
                      </span>
                    </div>
                    {r.feedback?.qualityRating ? (
                      <span className="quality-chip"><Stars value={r.feedback.qualityRating} size={13} /> quality {r.feedback.qualityRating}/5</span>
                    ) : (
                      <Badge tone="muted">Awaiting rating</Badge>
                    )}
                    {r.feedback && (
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate(`/feedback?view=${r.feedback.id}`)}>View</button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="dash-side">
          <section className="panel mentor-profile-card">
            <div className="mentor-profile-top">
              <Avatar name={profile.name} size={64} />
              <div>
                <h2>{profile.name} {profile.isVerified && <span className="verified" title="Verified by admin"><Icon name="check" size={12} /></span>}</h2>
                <p>{profile.title}{profile.company ? ` · ${profile.company}` : ''}</p>
                <span className="muted-sm"><Icon name="pin" size={13} /> {profile.location || 'Remote'} · {profile.experienceYears} yrs</span>
              </div>
            </div>
            <p className="mentor-profile-bio">{profile.bio || 'Add a short bio so designers know how you can help.'}</p>
            <div className="chip-row">
              {profile.expertise.map((e) => <span key={e} className="chip chip-sm">{e}</span>)}
            </div>
            <div className="avail-editor">
              <label htmlFor="avail-select">Availability</label>
              <select id="avail-select" value={profile.availability} onChange={(e) => changeAvailability(e.target.value)}>
                {Object.entries(AVAILABILITY).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            </div>
          </section>

          <section className="panel tips-card">
            <h3><Icon name="sparkle" size={17} /> What great feedback includes</h3>
            <ul className="tips-list">
              <li><strong>Be specific.</strong> Point to a screen, a caption or a line of copy rather than saying “looks nice”.</li>
              <li><strong>Balance the score.</strong> Name two or three real strengths before the critique.</li>
              <li><strong>Make it doable.</strong> End each point with a next step the designer can finish this week.</li>
            </ul>
          </section>
        </aside>
      </div>

      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit mentor profile"
        eyebrow="Public profile"
        size="md"
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setEditOpen(false)}>Cancel</button>
            <button type="submit" form="mentor-profile-form" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save profile'}</button>
          </>
        }
      >
        <form id="mentor-profile-form" onSubmit={saveProfile} className="form-stack">
          <div className="form-row">
            <Field label="Headline / role" htmlFor="mp-title" error={formErrors.title} required>
              <input id="mp-title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </Field>
            <Field label="Company / practice" htmlFor="mp-company" error={formErrors.company}>
              <input id="mp-company" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
            </Field>
          </div>
          <div className="form-row">
            <Field label="Location" htmlFor="mp-location" error={formErrors.location}>
              <input id="mp-location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            </Field>
            <Field label="Years of experience" htmlFor="mp-exp" error={formErrors.experienceYears}>
              <input id="mp-exp" type="number" min="0" max="60" value={form.experienceYears} onChange={(e) => setForm({ ...form, experienceYears: e.target.value })} />
            </Field>
          </div>
          <Field label="Areas of expertise" error={formErrors.expertise} required>
            <div className="chip-select">
              {EXPERTISE_OPTIONS.map((item) => (
                <button key={item} type="button" className={cx('chip-toggle', form.expertise.includes(item) && 'active')} aria-pressed={form.expertise.includes(item)} onClick={() => toggleExpertise(item)}>
                  {form.expertise.includes(item) && <Icon name="check" size={13} />} {item}
                </button>
              ))}
            </div>
          </Field>
          <Field label="Bio" htmlFor="mp-bio" error={formErrors.bio}>
            <textarea id="mp-bio" rows="4" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
          </Field>
        </form>
      </Modal>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  if (user.role === 'admin') return <Navigate to="/admin" replace />;
  if (user.role === 'mentor') return <MentorDashboard user={user} />;
  return <DesignerDashboard user={user} />;
}
