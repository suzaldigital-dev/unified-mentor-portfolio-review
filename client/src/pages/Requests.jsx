import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { SendAlertModal } from '../AlertModal.jsx';
import { FOCUS_OPTIONS, STATUS_META } from '../constants.js';
import {
  Avatar, Badge, Cover, EmptyState, ErrorNote, Field, Icon, Modal, PageLoader, Score, StatusBadge, cx, formatDate, timeAgo, useToast,
} from '../ui.jsx';

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'accepted', label: 'Accepted' },
  { key: 'completed', label: 'Completed' },
  { key: 'declined', label: 'Declined' },
  { key: 'cancelled', label: 'Cancelled' },
];

/* ------------------------- New request modal ------------------------ */
function NewRequestModal({ onClose, mentors, items, initial = {}, followUpRequest = null, onCreated }) {
  const toast = useToast();
  const [mentorId, setMentorId] = useState(
    followUpRequest ? String(followUpRequest.mentor.id) : initial.mentorId ? String(initial.mentorId) : ''
  );
  const [title, setTitle] = useState(
    initial.title || (followUpRequest ? `Follow-up: ${followUpRequest.title}`.slice(0, 120) : '')
  );
  const [message, setMessage] = useState('');
  const [focus, setFocus] = useState(followUpRequest?.focusAreas?.slice(0, 3) || []);
  const [selected, setSelected] = useState(
    followUpRequest ? followUpRequest.items.map((i) => i.id).filter((id) => items.some((it) => it.id === id)) : initial.itemIds || []
  );
  const [errors, setErrors] = useState({});
  const [general, setGeneral] = useState('');
  const [saving, setSaving] = useState(false);

  const openMentors = useMemo(() => mentors.filter((m) => m.availability !== 'closed' || String(m.id) === mentorId), [mentors, mentorId]);
  const selectedMentor = mentors.find((m) => String(m.id) === String(mentorId));

  const toggleFocus = (f) => {
    setFocus((prev) => (prev.includes(f) ? prev.filter((x) => x !== f) : prev.length >= 5 ? prev : [...prev, f]));
  };

  const toggleItem = (id) => {
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 6) {
        toast.push('You can attach up to 6 projects per request.', 'info');
        return prev;
      }
      return [...prev, id];
    });
    if (errors.portfolioItemIds) setErrors((prev) => ({ ...prev, portfolioItemIds: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    setGeneral('');
    try {
      const body = {
        mentorId: Number(followUpRequest ? followUpRequest.mentor.id : mentorId),
        title,
        message,
        focusAreas: focus,
        portfolioItemIds: selected,
      };
      if (followUpRequest) body.followUpOf = followUpRequest.id;
      const res = await api('/requests', { method: 'POST', body });
      toast.push(followUpRequest ? 'Follow-up request sent.' : 'Review request sent to your mentor.');
      onCreated(res.request);
      onClose();
    } catch (err) {
      if (err.fields) setErrors(err.fields);
      else setGeneral(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={followUpRequest ? 'Send a follow-up request' : 'Request a portfolio review'}
      eyebrow={followUpRequest ? `Follow-up with ${followUpRequest.mentor.name}` : 'New review request'}
      size="lg"
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="submit" form="new-request-form" className="btn btn-primary" disabled={saving}>
            <Icon name="send" size={15} /> {saving ? 'Sending…' : 'Send review request'}
          </button>
        </>
      }
    >
      <form id="new-request-form" onSubmit={submit} className="form-stack" noValidate>
        <ErrorNote>{general}</ErrorNote>

        {followUpRequest && (
          <div className="info-banner">
            <Icon name="message" size={17} />
            <div>
              <strong>Following up on a completed review</strong>
              <p>Your first review with {followUpRequest.mentor.name} is complete. Follow-ups go to the same mentor and help you close the loop on revisions.</p>
            </div>
          </div>
        )}

        {followUpRequest ? (
          <div className="locked-mentor">
            <Avatar name={followUpRequest.mentor.name} size={42} />
            <div>
              <strong>{followUpRequest.mentor.name}</strong>
              <span>{followUpRequest.mentor.title}{followUpRequest.mentor.company ? ` · ${followUpRequest.mentor.company}` : ''}</span>
            </div>
            <Badge tone="success">Same mentor</Badge>
          </div>
        ) : (
          <Field label="Choose a mentor" htmlFor="nr-mentor" error={errors.mentorId} required>
            <select id="nr-mentor" value={mentorId} onChange={(e) => { setMentorId(e.target.value); setErrors((p) => ({ ...p, mentorId: undefined })); }}>
              <option value="">Select a mentor…</option>
              {openMentors.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} — {m.title}{m.expertise.length ? ` · ${m.expertise.slice(0, 2).join(', ')}` : ''}
                </option>
              ))}
            </select>
          </Field>
        )}
        {selectedMentor && !followUpRequest && (
          <p className="muted-sm select-hint">
            <Icon name="clock" size={13} /> {selectedMentor.name} usually responds {selectedMentor.responseTime.toLowerCase()} · {selectedMentor.stats.completedReviews} reviews completed
          </p>
        )}

        <Field label="Request title" htmlFor="nr-title" error={errors.title} hint="Name the project and the decision you want a second opinion on." required>
          <input id="nr-title" value={title} onChange={(e) => { setTitle(e.target.value); setErrors((p) => ({ ...p, title: undefined })); }} placeholder="MediTrack case study — is the research doing enough work?" />
        </Field>

        <Field label="What should your mentor focus on?" error={errors.focusAreas} hint="Pick up to 5 areas. Optional, but it sharpens the feedback.">
          <div className="chip-select">
            {FOCUS_OPTIONS.map((f) => (
              <button key={f} type="button" className={cx('chip-toggle', focus.includes(f) && 'active')} aria-pressed={focus.includes(f)} onClick={() => toggleFocus(f)}>
                {focus.includes(f) && <Icon name="check" size={13} />} {f}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Message to your mentor" htmlFor="nr-message" error={errors.message} hint="Tell them where you are in the process, what you are unsure about, and what kind of advice would help most." required>
          <textarea id="nr-message" rows="4" value={message} onChange={(e) => { setMessage(e.target.value); setErrors((p) => ({ ...p, message: undefined })); }} placeholder="I'm applying for product design internships and MediTrack is the first project in my portfolio. I'd love an honest read on whether the research section earns its place — and where the case study loses momentum." />
        </Field>

        <Field label="Attach projects from your portfolio" error={errors.portfolioItemIds} hint="Up to 6 projects. Mentors will see these projects along with your message." required>
          {items.length === 0 ? (
            <div className="inline-empty">
              <Icon name="folder" size={22} />
              <div>
                <strong>Your portfolio is empty</strong>
                <p>Add at least one project before requesting a review.</p>
              </div>
              <Link to="/portfolio" className="btn btn-secondary btn-sm" onClick={onClose}>Go to portfolio</Link>
            </div>
          ) : (
            <div className="item-picker">
              {items.map((it) => {
                const active = selected.includes(it.id);
                return (
                  <button key={it.id} type="button" className={cx('item-pick', active && 'active')} aria-pressed={active} onClick={() => toggleItem(it.id)}>
                    <Cover src={it.coverUrl} title={it.title} category={it.category} />
                    <span className="item-pick-body">
                      <strong>{it.title}</strong>
                      <small>{it.category} · {it.year || formatDate(it.createdAt)}</small>
                    </span>
                    <span className="item-pick-check">{active && <Icon name="check" size={14} />}</span>
                  </button>
                );
              })}
            </div>
          )}
        </Field>
      </form>
    </Modal>
  );
}

/* ------------------------- Request detail modal ------------------------ */
function RequestDetailModal({ requestId, onClose, onChanged, onFollowUp, onRequestAgain }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [request, setRequest] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [alertOpen, setAlertOpen] = useState(false);

  const load = useCallback(() => {
    setError('');
    api(`/requests/${requestId}`)
      .then((d) => setRequest(d.request))
      .catch((e) => setError(e.message));
  }, [requestId]);

  useEffect(() => {
    load();
  }, [load]);

  const updateStatus = async (status) => {
    setBusy(true);
    try {
      const res = await api(`/requests/${requestId}/status`, { method: 'PATCH', body: { status } });
      setRequest(res.request);
      toast.push(
        status === 'accepted' ? 'Request accepted.' : status === 'declined' ? 'Request declined.' : 'Request cancelled.'
      );
      onChanged?.();
    } catch (e) {
      toast.push(e.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  if (error) {
    return (
      <Modal open onClose={onClose} title="Review request" size="md">
        <ErrorNote>{error}</ErrorNote>
      </Modal>
    );
  }
  if (!request) {
    return (
      <Modal open onClose={onClose} title="Review request" size="md">
        <PageLoader label="Loading request…" />
      </Modal>
    );
  }

  const isDesigner = user.role === 'designer';
  const isReviewer = user.role === 'mentor' || user.role === 'admin';
  const other = isDesigner ? request.mentor : request.designer;

  const steps = [
    { key: 'sent', label: 'Request sent', done: true, at: request.createdAt },
    { key: 'accepted', label: 'Mentor accepted', done: ['accepted', 'completed'].includes(request.status), at: null },
    { key: 'feedback', label: 'Feedback shared', done: request.status === 'completed', at: request.status === 'completed' ? request.updatedAt : null },
  ];

  return (
    <Modal open onClose={onClose} title={request.title} eyebrow={`Request #${request.id}`} size="lg">
      <div className="request-detail">
        <div className="request-detail-top">
          <div className="request-person">
            <Avatar name={other.name} size={44} />
            <div>
              <strong>{isDesigner ? `Mentor: ${other.name}` : `From: ${other.name}`}</strong>
              <span>{other.title}{other.company ? ` · ${other.company}` : ''}{other.location ? ` · ${other.location}` : ''}</span>
            </div>
          </div>
          <div className="request-detail-badges">
            {request.followUpOf && <Badge tone="neutral">Follow-up</Badge>}
            <StatusBadge status={request.status} meta={STATUS_META} />
          </div>
        </div>

        <div className="timeline">
          {steps.map((s) => (
            <div key={s.key} className={cx('timeline-step', s.done && 'done')}>
              <span className="timeline-dot">{s.done && <Icon name="check" size={11} />}</span>
              <div>
                <strong>{s.label}</strong>
                <small>{s.at ? formatDate(s.at) : s.done ? 'Done' : 'Waiting'}</small>
              </div>
            </div>
          ))}
        </div>

        <div className="detail-block">
          <h4>Message</h4>
          <p className="detail-message">{request.message}</p>
        </div>

        {request.focusAreas.length > 0 && (
          <div className="detail-block">
            <h4>Focus areas</h4>
            <div className="chip-row">{request.focusAreas.map((f) => <span key={f} className="chip chip-sm">{f}</span>)}</div>
          </div>
        )}

        <div className="detail-block">
          <h4>Attached projects ({request.items.length})</h4>
          <div className="detail-items">
            {request.items.map((it) => (
              <Link key={it.id} to={`/portfolio/u/${request.designer.id}#item-${it.id}`} className="detail-item" onClick={onClose}>
                <Cover src={it.coverUrl} title={it.title} category={it.category} />
                <div>
                  <strong>{it.title}</strong>
                  <span>{it.category} · {it.year || '—'} {it.role ? `· ${it.role}` : ''}</span>
                  <p>{it.description.slice(0, 150)}…</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {request.status === 'declined' && (
          <div className="info-banner warn">
            <Icon name="alert" size={17} />
            <div>
              <strong>Mentor declined this request</strong>
              <p>{request.mentorNote || 'No note was left. You can send the request to another mentor.'}</p>
            </div>
          </div>
        )}

        {request.status === 'completed' && request.feedback && (
          <div className="completed-strip">
            <div>
              <strong>Feedback is ready</strong>
              <span className="muted-sm">Portfolio score {request.feedback.overallRating}/5 · {request.feedback.qualityRating ? `you rated the feedback ${request.feedback.qualityRating}/5` : 'not yet rated'}</span>
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => navigate(`/feedback?view=${request.feedback.id}`)}>
              <Icon name="message" size={15} /> View feedback
            </button>
          </div>
        )}

        <div className="detail-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Close</button>

          {isReviewer && (
            <button type="button" className="btn btn-secondary" onClick={() => setAlertOpen(true)}>
              <Icon name="alert" size={15} /> Send alert
            </button>
          )}
          {isReviewer && request.status === 'pending' && (
            <>
              <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => updateStatus('declined')}>Decline</button>
              <button type="button" className="btn btn-primary" disabled={busy} onClick={() => updateStatus('accepted')}><Icon name="check" size={15} /> Accept request</button>
            </>
          )}
          {isReviewer && request.status === 'accepted' && (
            <button type="button" className="btn btn-primary" onClick={() => navigate(`/feedback?write=${request.id}`)}><Icon name="message" size={15} /> Write feedback</button>
          )}
          {isReviewer && request.status === 'completed' && request.feedback && (
            <button type="button" className="btn btn-secondary" onClick={() => navigate(`/feedback?view=${request.feedback.id}`)}>{isDesigner ? 'View feedback' : 'View your feedback'}</button>
          )}

          {isDesigner && ['pending', 'accepted'].includes(request.status) && (
            <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => updateStatus('cancelled')}>Cancel request</button>
          )}
          {isDesigner && request.status === 'completed' && (
            <button type="button" className="btn btn-secondary" onClick={() => { onClose(); onFollowUp(request); }}>
              <Icon name="send" size={15} /> Request follow-up
            </button>
          )}
          {isDesigner && ['declined', 'cancelled'].includes(request.status) && (
            <button type="button" className="btn btn-primary" onClick={() => { onClose(); onRequestAgain(request); }}>
              <Icon name="send" size={15} /> {request.status === 'declined' ? 'Try another mentor' : 'Send a new request'}
            </button>
          )}
        </div>

        {alertOpen && (
          <SendAlertModal
            student={{ id: request.designer.id, name: request.designer.name }}
            requestId={request.id}
            initialType={request.status === 'accepted' ? 'enhancement' : 'selected'}
            onClose={() => setAlertOpen(false)}
          />
        )}
      </div>
    </Modal>
  );
}

/* ------------------------------- Page ------------------------------- */
export default function Requests() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [requests, setRequests] = useState(null);
  const [items, setItems] = useState([]);
  const [mentors, setMentors] = useState([]);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('all');
  const [newModal, setNewModal] = useState(null); // { initial, followUpRequest }
  const [busyId, setBusyId] = useState(null);
  const [alertFor, setAlertFor] = useState(null);

  const isDesigner = user.role === 'designer';
  const isMentor = user.role === 'mentor';
  const isReviewer = isMentor || user.role === 'admin';

  const loadRequests = useCallback(() => {
    return api('/requests')
      .then((d) => setRequests(d.requests))
      .catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    setError('');
    loadRequests();
    if (isDesigner) {
      Promise.all([api('/portfolio/mine'), api('/mentors')])
        .then(([p, m]) => {
          setItems(p.items);
          setMentors(m.mentors);
        })
        .catch((e) => setError(e.message));
    }
  }, [isDesigner, loadRequests]);

  // Deep links: ?new=1&mentor=ID or ?view=ID
  useEffect(() => {
    const newParam = params.get('new');
    const viewParam = params.get('view');
    if (newParam === '1' && isDesigner && items.length >= 0 && mentors.length > 0 && requests !== null) {
      const mentorId = params.get('mentor') || '';
      setNewModal({ initial: { mentorId, itemIds: [] }, followUpRequest: null });
      const next = new URLSearchParams(params);
      next.delete('new');
      next.delete('mentor');
      setParams(next, { replace: true });
    }
  }, [params, isDesigner, items.length, mentors.length, requests, setParams]);

  const viewId = params.get('view');

  const openView = (id) => {
    const next = new URLSearchParams(params);
    next.set('view', String(id));
    setParams(next);
  };
  const closeView = () => {
    const next = new URLSearchParams(params);
    next.delete('view');
    setParams(next);
  };

  const quickStatus = async (id, status) => {
    setBusyId(id);
    try {
      await api(`/requests/${id}/status`, { method: 'PATCH', body: { status } });
      toast.push(status === 'accepted' ? 'Request accepted — added to your review queue.' : 'Request declined.');
      await loadRequests();
    } catch (e) {
      toast.push(e.message, 'error');
    } finally {
      setBusyId(null);
    }
  };

  const counts = useMemo(() => {
    const base = { all: requests?.length || 0 };
    for (const t of TABS.slice(1)) base[t.key] = (requests || []).filter((r) => r.status === t.key).length;
    return base;
  }, [requests]);

  const filtered = useMemo(() => {
    if (!requests) return [];
    return tab === 'all' ? requests : requests.filter((r) => r.status === tab);
  }, [requests, tab]);

  const visibleTabs = TABS.filter((t) => t.key === 'all' || counts[t.key] > 0 || tab === t.key);

  const openFollowUp = (request) => {
    setNewModal({
      initial: {},
      followUpRequest: request,
    });
  };

  const openRequestAgain = (request) => {
    setNewModal({
      initial: {
        mentorId: request.mentor.id,
        title: request.title,
        itemIds: request.items.map((i) => i.id).filter((id) => items.some((it) => it.id === id)),
      },
      followUpRequest: null,
    });
  };

  if (error) return <div className="container page-pad"><ErrorNote>{error}</ErrorNote></div>;
  if (!requests) return <PageLoader label="Loading review requests…" />;

  return (
    <div className="container page-pad">
      <div className="page-head">
        <div>
          <div className="eyebrow">{isReviewer ? (isMentor ? 'Mentor queue' : 'Admin review oversight') : 'Review requests'}</div>
          <h1>{isMentor ? 'Incoming review requests' : isDesigner ? 'Your review requests' : 'All student review requests'}</h1>
          <p className="page-sub">
            {isMentor
              ? 'Read each brief, accept what fits your expertise and time, then share structured feedback and send project alerts.'
              : isDesigner
                ? 'Ask a mentor for feedback on specific projects. Track every request from sent to completed — and follow up after revisions.'
                : 'Review student projects, accept pending requests and send alerts about selections or enhancements.'}
          </p>
        </div>
        {isDesigner && (
          <div className="page-head-actions">
            <button type="button" className="btn btn-primary" onClick={() => setNewModal({ initial: {}, followUpRequest: null })} disabled={items.length === 0 && mentors.length > 0 && false}>
              <Icon name="plus" size={17} /> New review request
            </button>
          </div>
        )}
      </div>

      <div className="tabs-row" role="tablist" aria-label="Filter requests by status">
        {visibleTabs.map((t) => (
          <button key={t.key} type="button" role="tab" aria-selected={tab === t.key} className={cx('tab-pill', tab === t.key && 'active')} onClick={() => setTab(t.key)}>
            {t.label} <span className="tab-count">{counts[t.key]}</span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon="inbox"
          title={`No ${tab === 'all' ? '' : `${tab} `}review requests yet`}
          text={
            tab === 'all'
              ? isMentor
                ? 'When students send you a review request, it will appear here with its brief and attached projects.'
                : user.role === 'admin'
                  ? 'When students request a portfolio review, every request appears here so you can accept it, review the project and send alerts.'
                  : 'Choose a mentor, attach one or two projects and ask for specific feedback. You can also start from the mentor directory.'
              : 'Try another status tab to see the rest of your requests.'
          }
          action={
            tab === 'all' && isDesigner ? (
              <div className="row-gap">
                <Link to="/mentors" className="btn btn-secondary">Browse mentors</Link>
                <button type="button" className="btn btn-primary" onClick={() => setNewModal({ initial: {}, followUpRequest: null })}><Icon name="plus" size={16} /> New review request</button>
              </div>
            ) : null
          }
        />
      ) : (
        <div className="request-list">
          {filtered.map((r) => {
            const other = isDesigner ? r.mentor : r.designer;
            const canQuickAccept = isReviewer && r.status === 'pending';
            return (
              <article key={r.id} className="request-card panel">
                <div className="request-card-main">
                  <div className="request-card-head">
                    <Avatar name={other.name} size={44} />
                    <div className="request-card-title">
                      <h3>
                        {r.title}
                        {r.followUpOf && <span className="tag-soft">Follow-up</span>}
                      </h3>
                      <span className="muted-sm">
                        {isDesigner ? 'Mentor' : 'From'}: <strong>{other.name}</strong> · {other.title} · sent {timeAgo(r.createdAt)}
                      </span>
                    </div>
                    <StatusBadge status={r.status} meta={STATUS_META} />
                  </div>
                  <p className="request-card-msg">{r.message}</p>
                  <div className="request-card-meta">
                    {r.focusAreas.length > 0 && (
                      <div className="chip-row">
                        {r.focusAreas.slice(0, 4).map((f) => <span key={f} className="chip chip-sm">{f}</span>)}
                      </div>
                    )}
                    <div className="request-thumbs">
                      {r.items.slice(0, 3).map((it) => (
                        <span key={it.id} className="request-thumb" title={it.title}>
                          <Cover src={it.coverUrl} title={it.title} category={it.category} />
                        </span>
                      ))}
                      {r.items.length > 3 && <span className="more-thumb">+{r.items.length - 3}</span>}
                    </div>
                  </div>
                </div>
                <div className="request-card-actions">
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => openView(r.id)}>View details</button>
                  {isReviewer && (
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setAlertFor(r)}>
                      <Icon name="alert" size={14} /> Send alert
                    </button>
                  )}
                  {canQuickAccept && (
                    <>
                      <button type="button" className="btn btn-secondary btn-sm" disabled={busyId === r.id} onClick={() => quickStatus(r.id, 'declined')}>Decline</button>
                      <button type="button" className="btn btn-primary btn-sm" disabled={busyId === r.id} onClick={() => quickStatus(r.id, 'accepted')}>
                        <Icon name="check" size={14} /> Accept
                      </button>
                    </>
                  )}
                  {isReviewer && r.status === 'accepted' && (
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => navigate(`/feedback?write=${r.id}`)}><Icon name="message" size={14} /> Write feedback</button>
                  )}
                  {r.status === 'completed' && r.feedback && (
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => navigate(`/feedback?view=${r.feedback.id}`)}>View feedback</button>
                  )}
                  {isDesigner && r.status === 'completed' && (
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => openFollowUp(r)}><Icon name="send" size={14} /> Follow up</button>
                  )}
                  {isDesigner && ['declined', 'cancelled'].includes(r.status) && (
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => openRequestAgain(r)}>Send again</button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {newModal && (
        <NewRequestModal
          onClose={() => setNewModal(null)}
          mentors={mentors}
          items={items}
          initial={newModal.initial}
          followUpRequest={newModal.followUpRequest}
          onCreated={(created) => {
            loadRequests();
            setTab('all');
            openView(created.id);
          }}
        />
      )}

      {viewId && (
        <RequestDetailModal
          requestId={viewId}
          onClose={closeView}
          onChanged={loadRequests}
          onFollowUp={openFollowUp}
          onRequestAgain={openRequestAgain}
        />
      )}

      {alertFor && (
        <SendAlertModal
          student={{ id: alertFor.designer.id, name: alertFor.designer.name }}
          requestId={alertFor.id}
          initialType={alertFor.status === 'accepted' ? 'enhancement' : 'selected'}
          onClose={() => setAlertFor(null)}
        />
      )}
    </div>
  );
}
