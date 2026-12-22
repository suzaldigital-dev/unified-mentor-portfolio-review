import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { Avatar, Cover, Icon, Stars, timeAgo } from '../ui.jsx';

const DISCIPLINES = ['UI/UX Design', 'Architecture', 'Branding', 'Graphic Design', 'Illustration', 'Editorial Design', 'Packaging', 'Motion & 3D'];

const STEPS = [
  {
    n: '01',
    icon: 'upload',
    title: 'Build your portfolio',
    text: 'Upload projects with real context — the brief, your process, the outcome — and organise them by discipline. Your public portfolio gets its own shareable link.',
  },
  {
    n: '02',
    icon: 'users',
    title: 'Match with a mentor',
    text: 'Browse verified professionals by expertise, experience and availability. Send a review request with the exact projects and questions you want feedback on.',
  },
  {
    n: '03',
    icon: 'message',
    title: 'Get structured feedback',
    text: 'Receive strengths, a detailed critique and actionable next steps — plus an overall score. Rate the feedback so the community keeps its quality bar high.',
  },
];

const QUOTES = [
  {
    quote:
      'The note about leading with the outcome changed how I structured my whole case study. I rewrote the opening before my internship applications and it immediately felt stronger.',
    name: 'Ananya Sharma',
    role: 'UI/UX Designer · Pune',
  },
  {
    quote:
      'Ritu made me realise I was hiding the collective behind pretty visuals. Two new spreads later, the Kalakari case study finally says something.',
    name: 'Meera Iyer',
    role: 'Brand & Graphic Designer · Bengaluru',
  },
];

export default function Landing() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    api('/public/discover')
      .then((d) => alive && setData(d))
      .catch((e) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, []);

  const stats = data?.stats;
  const heroPortfolios = (data?.featuredPortfolios || []).slice(0, 3);
  const mentors = data?.featuredMentors || [];
  const portfolios = data?.featuredPortfolios || [];
  const startLink = user ? '/dashboard' : '/login?mode=register&role=designer';

  return (
    <div className="landing">
      {/* Hero */}
      <section className="hero">
        <div className="hero-glow" aria-hidden="true" />
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="eyebrow pill-eyebrow">
              <Icon name="sparkle" size={15} /> Portfolio review &amp; creative mentorship
            </div>
            <h1>
              Your work deserves a <em>second pair of eyes.</em>
            </h1>
            <p className="hero-lead">
              Upload real case studies, get matched with people who have shipped the work, and receive structured notes that turn student projects into portfolios hiring managers remember.
            </p>
            <div className="hero-cta">
              <Link to={startLink} className="btn btn-primary btn-lg">
                Get your portfolio reviewed <Icon name="arrowRight" size={18} />
              </Link>
              <Link to={user ? '/mentors' : '/login?mode=register&role=mentor'} className="btn btn-secondary btn-lg">
                {user ? 'Find a mentor' : 'Become a mentor'}
              </Link>
            </div>
            <div className="hero-trust">
              <div className="trust-avatars" aria-hidden="true">
                {['Kavya Nair', 'Devang Patel', 'Ritu Kapoor', 'Sameer Khan'].map((n) => (
                  <Avatar key={n} name={n} size={34} />
                ))}
              </div>
              <div>
                <Stars value={5} size={14} />
                <span>
                  {stats ? (
                    <>
                      <strong>{stats.mentors} verified mentors</strong> · {stats.portfolios} live portfolios · {stats.reviewsCompleted} reviews completed
                    </>
                  ) : (
                    'Real mentors. Real portfolios. Structured feedback.'
                  )}
                </span>
              </div>
            </div>
            <div className="hero-maker">
              <span className="maker-mark" aria-hidden="true">SG</span>
              <span>
                Concept, design &amp; build by <strong>Suzal Grover</strong>
              </span>
            </div>
          </div>

          <div className="hero-art" aria-label="Featured portfolio work">
            {heroPortfolios.length > 0 ? (
              heroPortfolios.map((p, idx) => (
                <Link
                  key={p.id}
                  to={`/portfolio/u/${p.userId}#item-${p.id}`}
                  className={`hero-card hero-card-${idx + 1}`}
                  title={`${p.title} by ${p.designer?.name}`}
                >
                  <Cover src={p.coverUrl} title={p.title} category={p.category} />
                  <div className="hero-card-meta">
                    <span>{p.category}</span>
                    <strong>{p.title.split('—')[0].trim()}</strong>
                  </div>
                </Link>
              ))
            ) : (
              <>
                <div className="hero-card hero-card-1 skeleton-card" />
                <div className="hero-card hero-card-2 skeleton-card" />
                <div className="hero-card hero-card-3 skeleton-card" />
              </>
            )}
            <div className="hero-float float-review">
              <span className="float-check">
                <Icon name="check" size={15} />
              </span>
              <div>
                <strong>Feedback received</strong>
                <small>Overall score 4 / 5 · 2 new suggestions</small>
              </div>
            </div>
            <div className="hero-float float-mentor">
              <Avatar name="Kavya Nair" size={34} />
              <div>
                <strong>Kavya Nair</strong>
                <small>Senior Product Designer · 8 yrs</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Disciplines strip */}
      <section className="discipline-strip" aria-label="Disciplines covered">
        <div className="discipline-track">
          {[...DISCIPLINES, ...DISCIPLINES].map((d, i) => (
            <span key={`${d}-${i}`} className="discipline-item">
              {d} <span className="dot-sep">✦</span>
            </span>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="section container">
        <div className="section-heading centered">
          <div>
            <div className="eyebrow">How it works</div>
            <h2>From “is this good enough?” to a portfolio that gets replies.</h2>
            <p>Three clear steps. No guesswork, no awkward cold DMs, no expensive consultations.</p>
          </div>
        </div>
        <div className="steps-grid">
          {STEPS.map((s) => (
            <article key={s.n} className="step-card">
              <div className="step-top">
                <span className="step-icon">
                  <Icon name={s.icon} size={22} />
                </span>
                <span className="step-num">{s.n}</span>
              </div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Featured mentors */}
      <section className="section section-tinted">
        <div className="container">
          <div className="section-heading">
            <div>
              <div className="eyebrow">Mentors on the platform</div>
              <h2>Learn from people doing the work.</h2>
              <p>Verified professionals who review portfolios, challenge your thinking and reply with specifics.</p>
            </div>
            <Link to="/mentors" className="btn btn-secondary">
              Browse all mentors <Icon name="arrowRight" size={16} />
            </Link>
          </div>
          <div className="mentor-grid">
            {mentors.length
              ? mentors.map((m) => (
                  <Link to={`/mentors?mentor=${m.id}`} key={m.id} className="mentor-card card-link">
                    <div className="mentor-card-head">
                      <Avatar name={m.name} size={58} />
                      <div>
                        <h3>
                          {m.name} {m.isVerified && <span className="verified" title="Verified mentor"><Icon name="check" size={11} /></span>}
                        </h3>
                        <p>{m.title}{m.company ? ` · ${m.company}` : ''}</p>
                        <span className="mentor-loc"><Icon name="pin" size={13} /> {m.location} · {m.experienceYears} yrs experience</span>
                      </div>
                    </div>
                    <div className="chip-row">
                      {m.expertise.slice(0, 3).map((e) => (
                        <span key={e} className="chip chip-sm">{e}</span>
                      ))}
                    </div>
                    <p className="mentor-bio">{m.bio}</p>
                    <div className="mentor-foot">
                      <span><strong>{m.stats.completedReviews}</strong> reviews</span>
                      <span>
                        {m.stats.avgQuality ? (
                          <><Stars value={m.stats.avgQuality} size={13} /> <strong>{m.stats.avgQuality.toFixed(1)}</strong></>
                        ) : (
                          'New mentor'
                        )}
                      </span>
                      <span className="mentor-cta">View profile <Icon name="arrowRight" size={14} /></span>
                    </div>
                  </Link>
                ))
              : [1, 2, 3].map((i) => <div key={i} className="mentor-card skeleton-card tall" />)}
          </div>
        </div>
      </section>

      {/* Featured portfolios */}
      <section className="section container">
        <div className="section-heading">
          <div>
            <div className="eyebrow">Inside the studio</div>
            <h2>Case studies in progress, right now.</h2>
            <p>Every project below is a complete case study published by a designer or architect on the platform — open one and read the full story.</p>
          </div>
        </div>
        {error && <p className="error-note">{error}</p>}
        <div className="portfolio-showcase">
          {portfolios.length
            ? portfolios.map((p) => (
                <Link key={p.id} to={`/portfolio/u/${p.userId}#item-${p.id}`} className="showcase-card card-link">
                  <div className="showcase-cover">
                    <Cover src={p.coverUrl} title={p.title} category={p.category} />
                    <span className="showcase-cat">{p.category}</span>
                  </div>
                  <div className="showcase-body">
                    <h3>{p.title}</h3>
                    <p>{p.description.slice(0, 116)}…</p>
                    <div className="showcase-foot">
                      <span className="byline">
                        <Avatar name={p.designer?.name} size={26} /> {p.designer?.name}
                      </span>
                      <span>{p.year}</span>
                    </div>
                  </div>
                </Link>
              ))
            : [1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="showcase-card skeleton-card tall" />)}
        </div>
      </section>

      {/* Quotes */}
      <section className="section section-tinted">
        <div className="container">
          <div className="section-heading centered">
            <div>
              <div className="eyebrow">Notes from the studio · curated by Suzal Grover</div>
              <h2>Feedback that changes the work.</h2>
              <p>What designers took away from their reviews — in their own words.</p>
            </div>
          </div>
          <div className="quote-grid">
            {QUOTES.map((q) => (
              <figure key={q.name} className="quote-card">
                <Stars value={5} size={16} />
                <blockquote>“{q.quote}”</blockquote>
                <figcaption>
                  <Avatar name={q.name} size={40} />
                  <div>
                    <strong>{q.name}</strong>
                    <span>{q.role}</span>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container cta-wrap">
        <div className="cta-band">
          <div>
            <div className="eyebrow light">Free for designers &amp; mentors</div>
            <h2>Ready for your sharpest portfolio yet?</h2>
            <p>Join a community that treats feedback as a craft. Upload a project today and get a fresh perspective this week.</p>
          </div>
          <div className="cta-actions">
            <Link to={startLink} className="btn btn-light btn-lg">
              Start your portfolio <Icon name="arrowRight" size={18} />
            </Link>
            <Link to={user ? '/mentors' : '/login'} className="btn btn-outline-light btn-lg">
              {user ? 'Browse mentors' : 'Sign in'}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
