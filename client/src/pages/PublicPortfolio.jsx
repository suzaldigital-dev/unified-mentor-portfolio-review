import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { Avatar, Badge, Cover, EmptyState, ErrorNote, Icon, PageLoader, Score, useToast } from '../ui.jsx';

export default function PublicPortfolio() {
  const { userId } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let alive = true;
    setData(null);
    setError('');
    setNotFound(false);
    api(`/portfolio/public/${userId}`)
      .then((d) => alive && setData(d))
      .catch((e) => {
        if (!alive) return;
        if (e.status === 404) setNotFound(true);
        else setError(e.message);
      });
    return () => {
      alive = false;
    };
  }, [userId]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.push('Portfolio link copied.');
    } catch {
      toast.push('Copy the URL from your browser address bar.', 'info');
    }
  };

  if (notFound) {
    return (
      <div className="container page-pad">
        <EmptyState
          icon="search"
          title="Portfolio not found"
          text="This designer's portfolio may have been moved or is no longer available."
          action={<Link to="/mentors" className="btn btn-secondary">Browse mentors</Link>}
        />
      </div>
    );
  }
  if (error) return <div className="container page-pad"><ErrorNote>{error}</ErrorNote></div>;
  if (!data) return <PageLoader label="Opening portfolio…" />;

  const { profile, items, stats } = data;
  const isOwner = user && user.id === profile.id;

  return (
    <div className="public-portfolio">
      <header className="pf-hero">
        <div className="hero-glow" aria-hidden="true" />
        <div className="container pf-hero-inner">
          <div className="pf-hero-main">
            <Avatar name={profile.name} size={92} className="pf-avatar" />
            <div>
              <div className="eyebrow light">Designer portfolio</div>
              <h1>{profile.name}</h1>
              <p className="pf-role">{profile.title}{profile.location ? ` · ${profile.location}` : ''} · {profile.experienceYears} yr{profile.experienceYears === 1 ? '' : 's'} experience</p>
              <p className="pf-bio">{profile.bio || 'This designer has not added a bio yet.'}</p>
              <div className="chip-row">
                {profile.domain && <span className="chip chip-dark">{profile.domain}</span>}
                {profile.skills.map((s) => <span key={s} className="chip chip-outline-light">{s}</span>)}
              </div>
              <div className="pf-links">
                {profile.portfolioUrl && (
                  <a href={profile.portfolioUrl} target="_blank" rel="noreferrer noopener" className="pf-link"><Icon name="external" size={15} /> External portfolio</a>
                )}
                {profile.linkedinUrl && (
                  <a href={profile.linkedinUrl} target="_blank" rel="noreferrer noopener" className="pf-link"><Icon name="external" size={15} /> LinkedIn</a>
                )}
              </div>
            </div>
          </div>
          <div className="pf-hero-side">
            <div className="pf-stats">
              <div><strong>{stats.projects}</strong><span>Public project{stats.projects === 1 ? '' : 's'}</span></div>
              <div><strong>{stats.completedReviews}</strong><span>Mentor review{stats.completedReviews === 1 ? '' : 's'}</span></div>
              <div><strong>{stats.avgPortfolioScore ? stats.avgPortfolioScore.toFixed(1) : '—'}</strong><span>Avg. mentor score{stats.avgPortfolioScore ? ' / 5' : ''}</span></div>
            </div>
            <div className="pf-hero-actions">
              <button type="button" className="btn btn-outline-light btn-sm" onClick={copyLink}><Icon name="share" size={15} /> Share this portfolio</button>
              {isOwner && <Link to="/portfolio" className="btn btn-light btn-sm"><Icon name="edit" size={15} /> Edit portfolio</Link>}
            </div>
          </div>
        </div>
      </header>

      <div className="container page-pad">
        {items.length === 0 ? (
          <EmptyState
            icon="folder"
            title="No public projects yet"
            text={isOwner ? 'Make a project public from your portfolio manager to showcase it here.' : 'This designer has not published any projects yet.'}
            action={isOwner ? <Link to="/portfolio" className="btn btn-primary">Go to portfolio manager</Link> : null}
          />
        ) : (
          <>
            {items.length > 1 && (
              <nav className="pf-toc" aria-label="Projects in this portfolio">
                <span className="pf-toc-label">On this page</span>
                {items.map((it, i) => (
                  <a key={it.id} href={`#item-${it.id}`}>{String(i + 1).padStart(2, '0')} · {it.title.split('—')[0].trim()}</a>
                ))}
              </nav>
            )}

            <div className="pf-projects">
              {items.map((item, idx) => (
                <article key={item.id} id={`item-${item.id}`} className="pf-project">
                  <div className="pf-project-cover">
                    <Cover src={item.coverUrl} title={item.title} category={item.category} />
                    <div className="pf-project-badges">
                      <Badge tone="light">{item.category}</Badge>
                      {item.year && <Badge tone="light">{item.year}</Badge>}
                    </div>
                  </div>
                  <div className="pf-project-body">
                    <div className="pf-project-index">Project {String(idx + 1).padStart(2, '0')}</div>
                    <h2>{item.title}</h2>
                    <p className="pf-project-desc">{item.description}</p>
                    <dl className="pf-meta">
                      {item.role && <div><dt>Role</dt><dd>{item.role}</dd></div>}
                      {item.tools.length > 0 && <div><dt>Tools &amp; methods</dt><dd>{item.tools.join(', ')}</dd></div>}
                      {item.duration && <div><dt>Duration</dt><dd>{item.duration}</dd></div>}
                      {item.year && <div><dt>Year</dt><dd>{item.year}</dd></div>}
                    </dl>
                    {item.projectUrl && (
                      <a href={item.projectUrl} target="_blank" rel="noreferrer noopener" className="btn btn-secondary btn-sm">
                        <Icon name="external" size={15} /> Open full case study
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>

            <div className="pf-end panel">
              <div>
                <h3>Reviewing {profile.name.split(' ')[0]}'s portfolio?</h3>
                <p className="muted-sm">Mentors can sign in to pick up the review request attached to these projects and share structured feedback.</p>
              </div>
              {user && user.role === 'mentor' ? (
                <Link to="/requests" className="btn btn-primary">Go to review requests <Icon name="arrowRight" size={15} /></Link>
              ) : !user ? (
                <Link to="/login" className="btn btn-primary">Sign in as a mentor</Link>
              ) : isOwner ? (
                <Link to="/requests?new=1" className="btn btn-primary"><Icon name="send" size={15} /> Request a review</Link>
              ) : (
                <Score value={stats.avgPortfolioScore} />
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
