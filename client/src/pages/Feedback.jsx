import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import {
  Avatar, Badge, Cover, EmptyState, ErrorNote, Field, Icon, Modal, PageLoader, Score, SectionHeading, Stars, cx, formatDate, timeAgo, useToast,
} from '../ui.jsx';

/* ------------------------- Write feedback modal ------------------------ */
function WriteFeedbackModal({ requestId, onClose, onSubmitted }) {
  const toast = useToast();
  const [request, setRequest] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [form, setForm] = useState({ overallRating: 0, strengths: '', comments: '', suggestions: '', resources: '' });
  const [errors, setErrors] = useState({});
  const [general, setGeneral] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let alive = true;
    api(`/requests/${requestId}`)
      .then((d) => alive && setRequest(d.request))
      .catch((e) => alive && setLoadError(e.message));
    return () => {
      alive = false;
    };
  }, [requestId]);

  const set = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    setGeneral('');
    try {
      const res = await api('/feedback', { method: 'POST', body: { requestId: Number(requestId), ...form } });
      toast.push('Feedback shared — the designer has been notified on their dashboard.');
      onSubmitted(res.feedback);
      onClose();
    } catch (err) {
      if (err.fields) setErrors(err.fields);
      else setGeneral(err.message);
    } finally {
      setSaving(false);
    }
  };

  const canReview = request && request.status === 'accepted';
  const alreadyDone = request && request.status === 'completed';

  return (
    <Modal
      open
      onClose={onClose}
      title="Write structured feedback"
      eyebrow={request ? `For ${request.designer.name}` : 'Feedback'}
      size="lg"
      footer={
        canReview ? (
          <>
            <button type="button" className="btn btn-ghost" onClick={onClose} disabled={saving}>Cancel</button>
            <button type="submit" form="feedback-form" className="btn btn-primary" disabled={saving}>
              <Icon name="send" size={15} /> {saving ? 'Sharing feedback…' : 'Share feedback'}
            </button>
          </>
        ) : (
          <button type="button" className="btn btn-secondary" onClick={onClose}>Close</button>
        )
      }
    >
      {loadError && <ErrorNote>{loadError}</ErrorNote>}
      {!request && !loadError && <PageLoader label="Loading the request…" />}
      {request && !canReview && (
        <div className="info-banner warn">
          <Icon name="alert" size={17} />
          <div>
            <strong>{alreadyDone ? 'Feedback already submitted' : `This request is ${request.status}`}</strong>
            <p>
              {alreadyDone
                ? 'You have already shared feedback for this request. You can review it from the Feedback page.'
                : 'Accept the request from your dashboard or the request details before writing feedback.'}
            </p>
          </div>
        </div>
      )}
      {request && canReview && (
        <form id="feedback-form" onSubmit={submit} className="form-stack" noValidate>
          {general && <ErrorNote>{general}</ErrorNote>}
          <div className="review-context">
            <div>
              <h4>{request.title}</h4>
              <p className="muted-sm">{request.message}</p>
            </div>
            {request.focusAreas.length > 0 && (
              <div className="chip-row">
                <span className="muted-sm">Wants feedback on:</span>
                {request.focusAreas.map((f) => <span key={f} className="chip chip-sm">{f}</span>)}
              </div>
            )}
            <div className="detail-items compact">
              {request.items.map((it) => (
                <Link key={it.id} to={`/portfolio/u/${request.designer.id}#item-${it.id}`} target="_blank" rel="noreferrer" className="detail-item">
                  <Cover src={it.coverUrl} title={it.title} category={it.category} />
                  <div>
                    <strong>{it.title}</strong>
                    <span>{it.category} · {it.year || '—'}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <Field label="Overall portfolio score" error={errors.overallRating} required hint="How ready is this work for the opportunities the designer is targeting?">
            <div className="rating-row">
              <Stars value={form.overallRating} size={30} onChange={(v) => set('overallRating', v)} label="Overall portfolio score" />
              <span className="rating-label">{form.overallRating ? ['Poor', 'Needs work', 'Promising', 'Strong', 'Outstanding'][form.overallRating - 1] : 'Select a score'}</span>
            </div>
          </Field>

          <Field label="What's working well" htmlFor="fb-strengths" error={errors.strengths} hint="Be specific — name the screens, decisions or story choices that land." required>
            <textarea id="fb-strengths" rows="3" value={form.strengths} onChange={(e) => set('strengths', e.target.value)} placeholder="Your problem framing is sharp — opening with six clinic visits makes the rest of the case study easy to trust." />
          </Field>
          <Field label="What could be stronger" htmlFor="fb-comments" error={errors.comments} hint="Detailed critique: where does the work lose you, and why?" required>
            <textarea id="fb-comments" rows="5" value={form.comments} onChange={(e) => set('comments', e.target.value)} placeholder="The middle screens repeat one wireframe idea. Lead with the outcome, then give each screen a single job to do." />
          </Field>
          <Field label="Actionable next steps" htmlFor="fb-suggestions" error={errors.suggestions} hint="Concrete changes the designer can make before their next application." required>
            <textarea id="fb-suggestions" rows="3" value={form.suggestions} onChange={(e) => set('suggestions', e.target.value)} placeholder="Rewrite the opening to name the problem, your role and the result in two sentences — then cut anything that doesn't move that story forward." />
          </Field>
          <Field label="Recommended resources" htmlFor="fb-resources" error={errors.resources} hint="Optional — books, articles, portfolios or tools that would help.">
            <textarea id="fb-resources" rows="2" value={form.resources} onChange={(e) => set('resources', e.target.value)} placeholder="Optional — Refactoring UI, UX Collective case-study guides, or a portfolio you think nails this." />
          </Field>
        </form>
      )}
    </Modal>
  );
}

/* ------------------------ Feedback detail modal ------------------------ */
function FeedbackDetailModal({ id, onClose, onRated }) {
  const { user } = useAuth();
  const toast = useToast();
  const [feedback, setFeedback] = useState(null);
  const [error, setError] = useState('');
  const [rating, setRating] = useState(0);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [editingRating, setEditingRating] = useState(false);

  const load = useCallback(() => {
    setError('');
    api(`/feedback/${id}`)
      .then((d) => {
        setFeedback(d.feedback);
        setRating(d.feedback.qualityRating || 0);
        setNote(d.feedback.qualityNote || '');
      })
      .catch((e) => setError(e.message));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const isDesigner = user.role === 'designer';

  const submitRating = async () => {
    if (!rating) {
      toast.push('Choose a star rating first.', 'info');
      return;
    }
    setSaving(true);
    try {
      const res = await api(`/feedback/${id}/rate`, { method: 'POST', body: { rating, note } });
      setFeedback(res.feedback);
      setEditingRating(false);
      toast.push('Thanks — your quality rating helps mentors improve.');
      onRated?.();
    } catch (e) {
      toast.push(e.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open onClose={onClose} title={feedback ? feedback.request.title : 'Feedback'} eyebrow="Portfolio feedback" size="lg">
      {error && <ErrorNote>{error}</ErrorNote>}
      {!feedback && !error && <PageLoader label="Loading feedback…" />}
      {feedback && (
        <div className="fb-detail">
          <div className="fb-detail-head">
            <div className="fb-person">
              <Avatar name={feedback.mentor.name} size={46} />
              <div>
                <strong>{feedback.mentor.name}</strong>
                <span>{feedback.mentor.title}{feedback.mentor.company ? ` · ${feedback.mentor.company}` : ''}</span>
                <small>Reviewed for {feedback.designer.name} · {formatDate(feedback.createdAt)}</small>
              </div>
            </div>
            <div className="fb-overall">
              <span className="fb-overall-label">Overall portfolio score</span>
              <div className="fb-overall-score">
                <strong>{feedback.overallRating}</strong><span>/ 5</span>
              </div>
              <Stars value={feedback.overallRating} size={18} />
            </div>
          </div>

          {feedback.items?.length > 0 && (
            <div className="fb-projects">
              {feedback.items.map((it) => (
                <Link key={it.id} to={`/portfolio/u/${feedback.designer.id}#item-${it.id}`} className="fb-project" target="_blank" rel="noreferrer">
                  <Cover src={it.coverUrl} title={it.title} category={it.category} />
                  <span>{it.title.split('—')[0].trim()}</span>
                </Link>
              ))}
            </div>
          )}

          <section className="fb-section fb-strengths">
            <h4><span className="fb-sec-icon"><Icon name="sparkle" size={16} /></span> What's working well</h4>
            <p>{feedback.strengths}</p>
          </section>
          <section className="fb-section fb-comments">
            <h4><span className="fb-sec-icon"><Icon name="edit" size={16} /></span> What could be stronger</h4>
            <p>{feedback.comments}</p>
          </section>
          <section className="fb-section fb-suggestions">
            <h4><span className="fb-sec-icon"><Icon name="check" size={16} /></span> Actionable next steps</h4>
            <p>{feedback.suggestions}</p>
          </section>
          {feedback.resources && (
            <section className="fb-section fb-resources">
              <h4><span className="fb-sec-icon"><Icon name="book" size={16} /></span> Recommended resources</h4>
              <p>{feedback.resources}</p>
            </section>
          )}

          {isDesigner && (
            <section className="quality-box">
              <div className="quality-head">
                <div>
                  <h4>Rate the quality of this feedback</h4>
                  <p className="muted-sm">Was it specific, fair and useful? Your rating keeps mentor quality high.</p>
                </div>
                {feedback.qualityRating && !editingRating && (
                  <span className="quality-chip"><Stars value={feedback.qualityRating} size={13} /> You rated {feedback.qualityRating}/5</span>
                )}
              </div>
              {feedback.qualityRating && !editingRating ? (
                <div className="quality-given">
                  {feedback.qualityNote && <p className="quality-note">“{feedback.qualityNote}”</p>}
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditingRating(true)}>Update rating</button>
                </div>
              ) : (
                <div className="quality-form">
                  <Stars value={rating} size={28} onChange={setRating} label="Feedback quality rating" />
                  <textarea
                    rows="2"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Optional note — what made this feedback useful (or not)?"
                    aria-label="Quality note"
                  />
                  <div className="quality-actions">
                    {feedback.qualityRating && (
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setEditingRating(false); setRating(feedback.qualityRating); setNote(feedback.qualityNote || ''); }}>Cancel</button>
                    )}
                    <button type="button" className="btn btn-primary btn-sm" onClick={submitRating} disabled={saving || !rating}>
                      {saving ? 'Saving…' : feedback.qualityRating ? 'Update rating' : 'Submit rating'}
                    </button>
                  </div>
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </Modal>
  );
}

/* ------------------------------- Page ------------------------------- */
export default function Feedback() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [feedback, setFeedback] = useState(null);
  const [accepted, setAccepted] = useState([]);
  const [error, setError] = useState('');

  const isDesigner = user.role === 'designer';
  const isMentor = user.role === 'mentor';
  const isReviewer = isMentor || user.role === 'admin';

  const load = useCallback(() => {
    setError('');
    const jobs = [api('/feedback')];
    if (isReviewer) jobs.push(api('/requests'));
    Promise.all(jobs)
      .then(([f, r]) => {
        setFeedback(f.feedback);
        if (r) setAccepted(r.requests.filter((x) => x.status === 'accepted'));
      })
      .catch((e) => setError(e.message));
  }, [isReviewer]);

  useEffect(() => {
    load();
  }, [load]);

  const writeId = params.get('write');
  const viewId = params.get('view');

  const clearParam = (key) => {
    const next = new URLSearchParams(params);
    next.delete(key);
    setParams(next, { replace: true });
  };

  const stats = useMemo(() => {
    if (!feedback) return null;
    const rated = feedback.filter((f) => f.qualityRating);
    return {
      total: feedback.length,
      ratedCount: rated.length,
      avgGiven: rated.length ? rated.reduce((s, f) => s + f.qualityRating, 0) / rated.length : null,
    };
  }, [feedback]);

  if (error) return <div className="container page-pad"><ErrorNote>{error}</ErrorNote></div>;
  if (!feedback) return <PageLoader label="Loading feedback…" />;

  return (
    <div className="container page-pad">
      <div className="page-head">
        <div>
          <div className="eyebrow">{isMentor ? 'Mentor feedback' : user.role === 'admin' ? 'Admin feedback oversight' : 'Feedback received'}</div>
          <h1>{isMentor ? 'Feedback you have shared' : user.role === 'admin' ? 'Feedback across the platform' : 'Your feedback'}</h1>
          <p className="page-sub">
            {isMentor
              ? 'Every review you complete lives here, along with how students rated its quality.'
              : user.role === 'admin'
                ? 'Review feedback submitted by mentors and admins, and check waiting student requests.'
                : 'Structured notes from mentors — strengths, a detailed critique, and next steps you can act on this week.'}
          </p>
        </div>
        <div className="page-head-actions">
          <Link to="/requests" className="btn btn-secondary"><Icon name="inbox" size={16} /> {isReviewer ? 'Review requests' : 'All requests'}</Link>
        </div>
      </div>

      {isReviewer && accepted.length > 0 && (
        <section className="panel awaiting-panel">
          <div className="panel-head-row">
            <div>
              <h3><Icon name="clock" size={17} /> Waiting for your feedback ({accepted.length})</h3>
              <p className="muted-sm">You accepted these requests. Share structured feedback to mark them complete.</p>
            </div>
          </div>
          <div className="awaiting-list">
            {accepted.map((r) => (
              <div key={r.id} className="awaiting-row">
                <Avatar name={r.designer.name} size={40} />
                <div className="awaiting-main">
                  <strong>{r.title}</strong>
                  <span className="muted-sm">{r.designer.name} · {r.items.length} project{r.items.length > 1 ? 's' : ''} · accepted {timeAgo(r.updatedAt)}</span>
                </div>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => navigate(`/feedback?write=${r.id}`)}>
                  <Icon name="edit" size={14} /> Write feedback
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {isReviewer && stats && stats.total > 0 && (
        <div className="fb-summary">
          <div className="fb-summary-card">
            <span className="stat-icon sage"><Icon name="message" size={19} /></span>
            <div><strong>{stats.total}</strong><span>Reviews shared</span></div>
          </div>
          <div className="fb-summary-card">
            <span className="stat-icon ink"><Icon name="star" size={19} /></span>
            <div>
              <strong>{stats.avgGiven ? stats.avgGiven.toFixed(1) : '—'}<small>{stats.avgGiven ? ' / 5' : ''}</small></strong>
              <span>Avg. quality rating from designers ({stats.ratedCount} rated)</span>
            </div>
          </div>
        </div>
      )}

      {feedback.length === 0 ? (
        <EmptyState
          icon="message"
          title={isReviewer ? 'No feedback has been shared yet' : 'No feedback yet'}
          text={
            isReviewer
              ? 'Accept a request from the review queue, then write structured feedback. It will be saved here for your records.'
              : 'Once a mentor completes your review, their feedback will appear here. You can then rate its quality and request a follow-up.'
          }
          action={
            isDesigner ? (
              <button type="button" className="btn btn-primary" onClick={() => navigate('/requests?new=1')}><Icon name="send" size={15} /> Request a review</button>
            ) : (
              <Link to="/requests" className="btn btn-primary">Go to review requests</Link>
            )
          }
        />
      ) : (
        <div className="feedback-list">
          {feedback.map((f) => (
            <article key={f.id} className="fb-card panel">
              <div className="fb-card-head">
                <Avatar name={isDesigner ? f.mentor.name : f.designer.name} size={48} />
                <div className="fb-card-title">
                  <h3>{f.request.title}</h3>
                  <span className="muted-sm">
                    {isDesigner ? `Feedback from ${f.mentor.name} · ${f.mentor.title}` : `For ${f.designer.name} · ${f.designer.title}`} · {formatDate(f.createdAt)}
                  </span>
                </div>
                <div className="fb-card-score">
                  <span className="muted-sm">Portfolio score</span>
                  <Score value={f.overallRating} />
                </div>
              </div>
              <p className="fb-snippet"><strong>Next steps:</strong> {f.suggestions.slice(0, 190)}{f.suggestions.length > 190 ? '…' : ''}</p>
              <div className="fb-card-foot">
                <div className="fb-card-quality">
                  {f.qualityRating ? (
                    <span className="quality-chip"><Stars value={f.qualityRating} size={13} /> {isDesigner ? `You rated this feedback ${f.qualityRating}/5` : `Designer rated ${f.qualityRating}/5`}</span>
                  ) : isDesigner ? (
                    <Badge tone="warn">Rate this feedback</Badge>
                  ) : (
                    <Badge tone="muted">Awaiting designer rating</Badge>
                  )}
                </div>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => { const next = new URLSearchParams(params); next.set('view', String(f.id)); setParams(next); }}>
                  Read full feedback <Icon name="arrowRight" size={14} />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {writeId && (
        <WriteFeedbackModal
          requestId={writeId}
          onClose={() => clearParam('write')}
          onSubmitted={(fb) => {
            load();
            const next = new URLSearchParams(params);
            next.delete('write');
            next.set('view', String(fb.id));
            setParams(next, { replace: true });
          }}
        />
      )}

      {viewId && (
        <FeedbackDetailModal
          id={viewId}
          onClose={() => clearParam('view')}
          onRated={() => load()}
        />
      )}
    </div>
  );
}
