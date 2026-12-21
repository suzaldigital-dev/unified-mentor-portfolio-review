import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { AVAILABILITY, EXPERTISE_OPTIONS } from '../constants.js';
import { Avatar, Badge, EmptyState, ErrorNote, Icon, Modal, PageLoader, Score, SectionHeading, Stars, cx, formatDate } from '../ui.jsx';

export default function Mentors() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [mentors, setMentors] = useState(null);
  const [error, setError] = useState('');
  const [search, setSearch] = useState(params.get('search') || '');
  const [expertise, setExpertise] = useState(params.get('expertise') || '');
  const [availability, setAvailability] = useState(params.get('availability') || 'all');
  const [sort, setSort] = useState(params.get('sort') || 'rating');
  const [activeMentor, setActiveMentor] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');

  const mentorParam = params.get('mentor');

  useEffect(() => {
    let alive = true;
    setError('');
    const qs = new URLSearchParams();
    if (search.trim()) qs.set('search', search.trim());
    if (expertise) qs.set('expertise', expertise);
    if (availability !== 'all') qs.set('availability', availability);
    if (sort) qs.set('sort', sort);
    const timer = window.setTimeout(() => {
      api(`/mentors?${qs.toString()}`)
        .then((d) => alive && setMentors(d.mentors))
        .catch((e) => alive && setError(e.message));
    }, 180);
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [search, expertise, availability, sort]);

  useEffect(() => {
    if (!mentorParam) {
      setActiveMentor(null);
      setDetail(null);
      return;
    }
    let alive = true;
    setDetailLoading(true);
    setDetailError('');
    setActiveMentor(Number(mentorParam));
    api(`/mentors/${mentorParam}`)
      .then((d) => alive && setDetail(d.mentor))
      .catch((e) => alive && setDetailError(e.message))
      .finally(() => alive && setDetailLoading(false));
    return () => {
      alive = false;
    };
  }, [mentorParam]);

  const openMentor = (id) => {
    const next = new URLSearchParams(params);
    next.set('mentor', String(id));
    setParams(next);
  };

  const closeMentor = () => {
    const next = new URLSearchParams(params);
    next.delete('mentor');
    setParams(next);
  };

  const requestReview = (mentorId) => {
    const target = `/requests?new=1&mentor=${mentorId}`;
    if (!user) navigate(`/login?next=${encodeURIComponent(target)}`);
    else if (user.role === 'designer') navigate(target);
  };

  const hasFilters = search || expertise || availability !== 'all' || sort !== 'rating';

  const clearFilters = () => {
    setSearch('');
    setExpertise('');
    setAvailability('all');
    setSort('rating');
  };

  const resultLabel = useMemo(() => {
    if (!mentors) return 'Loading mentors…';
    return `${mentors.length} mentor${mentors.length === 1 ? '' : 's'} found`;
  }, [mentors]);

  return (
    <div className="container page-pad">
      <div className="page-head">
        <div>
          <div className="eyebrow">Mentor directory</div>
          <h1>Find your mentor</h1>
          <p className="page-sub">
            Verified professionals across UI/UX, architecture, branding and illustration. Filter by what you need feedback on, then send a focused request.
          </p>
        </div>
      </div>

      <div className="filter-bar panel">
        <div className="search-input">
          <Icon name="search" size={18} />
          <input
            type="search"
            placeholder="Search by name, skill, company or city…"
            aria-label="Search mentors"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="filter-group">
          <label htmlFor="f-expertise">Expertise</label>
          <select id="f-expertise" value={expertise} onChange={(e) => setExpertise(e.target.value)}>
            <option value="">All areas</option>
            {EXPERTISE_OPTIONS.map((e) => <option key={e} value={e}>{e}</option>)}
          </select>
        </div>
        <div className="filter-group">
          <label htmlFor="f-avail">Availability</label>
          <select id="f-avail" value={availability} onChange={(e) => setAvailability(e.target.value)}>
            <option value="all">Any availability</option>
            <option value="open">Accepting requests</option>
            <option value="limited">Limited availability</option>
          </select>
        </div>
        <div className="filter-group">
          <label htmlFor="f-sort">Sort by</label>
          <select id="f-sort" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="rating">Top rated feedback</option>
            <option value="reviews">Most reviews</option>
            <option value="experience">Most experienced</option>
            <option value="name">Name (A–Z)</option>
          </select>
        </div>
        {hasFilters && (
          <button type="button" className="btn btn-ghost btn-sm filter-clear" onClick={clearFilters}>
            <Icon name="x" size={14} /> Clear
          </button>
        )}
      </div>

      <div className="results-row">
        <span className="muted-sm">{resultLabel}</span>
      </div>

      {error && <ErrorNote>{error}</ErrorNote>}

      {!mentors && !error ? (
        <PageLoader label="Finding mentors…" />
      ) : mentors && mentors.length === 0 ? (
        <EmptyState
          icon="search"
          title="No mentors match those filters"
          text="Try a broader search term or clear one of the filters to see more mentors."
          action={<button type="button" className="btn btn-secondary" onClick={clearFilters}>Clear filters</button>}
        />
      ) : (
        <div className="mentor-grid">
          {mentors?.map((m) => {
            const avail = AVAILABILITY[m.availability] || AVAILABILITY.open;
            return (
              <article key={m.id} className="mentor-card">
                <div className="mentor-card-head">
                  <Avatar name={m.name} size={60} />
                  <div>
                    <h3>
                      {m.name} {m.isVerified && <span className="verified" title="Verified by Unified Mentor admin"><Icon name="check" size={11} /></span>}
                    </h3>
                    <p>{m.title}{m.company ? ` · ${m.company}` : ''}</p>
                    <span className="mentor-loc"><Icon name="pin" size={13} /> {m.location || 'Remote'} · {m.experienceYears} yrs experience</span>
                  </div>
                </div>
                <div className="chip-row">
                  {m.expertise.slice(0, 4).map((e) => <span key={e} className="chip chip-sm">{e}</span>)}
                </div>
                <p className="mentor-bio">{m.bio}</p>
                <div className="mentor-stats-row">
                  <div><strong>{m.stats.completedReviews}</strong><span>Reviews</span></div>
                  <div>
                    {m.stats.avgQuality ? (
                      <><strong>{m.stats.avgQuality.toFixed(1)} <Icon name="star" size={13} filled /></strong><span>Feedback quality</span></>
                    ) : (
                      <><strong>New</strong><span>No ratings yet</span></>
                    )}
                  </div>
                  <div><strong>{m.availability === 'closed' ? 'Closed' : m.responseTime.replace('Within ', '≤ ')}</strong><span>Response time</span></div>
                </div>
                <div className="mentor-foot-row">
                  <Badge tone={avail.tone} dot>{avail.label}</Badge>
                  <div className="mentor-card-actions">
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => openMentor(m.id)}>View profile</button>
                    {(!user || user.role === 'designer') && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={m.availability === 'closed'}
                        onClick={() => requestReview(m.id)}
                        title={m.availability === 'closed' ? 'This mentor is not accepting new requests' : 'Send a review request'}
                      >
                        Request review
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Modal
        open={!!activeMentor}
        onClose={closeMentor}
        title={detail ? detail.name : 'Mentor profile'}
        eyebrow="Mentor profile"
        size="lg"
        footer={
          detail && (!user || user.role === 'designer') ? (
            <>
              <button type="button" className="btn btn-ghost" onClick={closeMentor}>Close</button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={detail.availability === 'closed'}
                onClick={() => {
                  closeMentor();
                  requestReview(detail.id);
                }}
              >
                <Icon name="send" size={15} /> {detail.availability === 'closed' ? 'Not accepting requests' : 'Request a review'}
              </button>
            </>
          ) : (
            <button type="button" className="btn btn-secondary" onClick={closeMentor}>Close</button>
          )
        }
      >
        {detailLoading && <PageLoader label="Loading profile…" />}
        {detailError && <ErrorNote>{detailError}</ErrorNote>}
        {detail && !detailLoading && (
          <div className="mentor-detail">
            <div className="mentor-detail-top">
              <Avatar name={detail.name} size={76} />
              <div>
                <h3>{detail.name} {detail.isVerified && <span className="verified" title="Verified mentor"><Icon name="check" size={12} /></span>}</h3>
                <p className="mentor-detail-role">{detail.title}{detail.company ? ` · ${detail.company}` : ''}</p>
                <span className="muted-sm"><Icon name="pin" size={13} /> {detail.location || 'Remote'} · {detail.experienceYears} years of experience</span>
                <div className="mentor-detail-badges">
                  <Badge tone={(AVAILABILITY[detail.availability] || AVAILABILITY.open).tone} dot>{(AVAILABILITY[detail.availability] || AVAILABILITY.open).label}</Badge>
                  <Badge tone="neutral">Responds {detail.responseTime.toLowerCase()}</Badge>
                </div>
              </div>
            </div>
            <p className="mentor-detail-bio">{detail.bio || 'This mentor has not added a bio yet.'}</p>
            <div className="mentor-detail-grid">
              <div>
                <h4>Areas of expertise</h4>
                <div className="chip-row">{detail.expertise.map((e) => <span key={e} className="chip">{e}</span>)}</div>
              </div>
              {detail.skills.length > 0 && (
                <div>
                  <h4>Tools &amp; methods</h4>
                  <div className="chip-row">{detail.skills.map((s) => <span key={s} className="chip chip-ghost">{s}</span>)}</div>
                </div>
              )}
            </div>
            <div className="mentor-detail-stats">
              <div><strong>{detail.stats.completedReviews}</strong><span>Reviews completed</span></div>
              <div><strong>{detail.stats.avgQuality ? detail.stats.avgQuality.toFixed(1) : '—'}</strong><span>Avg. feedback quality</span></div>
              <div><strong>{detail.stats.avgPortfolioScore ? detail.stats.avgPortfolioScore.toFixed(1) : '—'}</strong><span>Avg. portfolio score given</span></div>
              <div><strong>{detail.stats.activeRequests}</strong><span>Active requests</span></div>
            </div>
            <div className="mentor-reviews">
              <h4>Recent reviews given</h4>
              {detail.reviewsGiven.length === 0 ? (
                <p className="muted-sm">No reviews completed on the platform yet — this mentor may be new.</p>
              ) : (
                <ul className="mentor-review-list">
                  {detail.reviewsGiven.map((r) => (
                    <li key={r.id}>
                      <div>
                        <strong>{r.requestTitle}</strong>
                        <span className="muted-sm">{r.designerName} · {formatDate(r.createdAt)}</span>
                      </div>
                      <div className="mentor-review-scores">
                        <span><Stars value={r.overallRating} size={13} /> score {r.overallRating}/5</span>
                        {r.qualityRating && <span className="quality-chip">designer rated {r.qualityRating}/5</span>}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
