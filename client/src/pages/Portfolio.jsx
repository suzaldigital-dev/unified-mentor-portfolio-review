import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { CATEGORIES, DOMAINS } from '../constants.js';
import {
  Avatar, Badge, Cover, EmptyState, ErrorNote, Field, Icon, Modal, PageLoader, SectionHeading, cx, formatDate, useToast,
} from '../ui.jsx';

const EMPTY_PROJECT = {
  title: '',
  category: '',
  description: '',
  role: '',
  tools: '',
  year: '',
  duration: '',
  projectUrl: '',
  isPublic: true,
};

function ProjectFormModal({ open, onClose, editing, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState(EMPTY_PROJECT);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [errors, setErrors] = useState({});
  const [general, setGeneral] = useState('');
  const [saving, setSaving] = useState(false);
  const fileRef = useRef(null);
  const objectUrlRef = useRef('');

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setForm({
        title: editing.title,
        category: editing.category,
        description: editing.description,
        role: editing.role || '',
        tools: editing.tools.join(', '),
        year: editing.year || '',
        duration: editing.duration || '',
        projectUrl: editing.projectUrl || '',
        isPublic: editing.isPublic,
      });
      setPreview(editing.coverUrl || '');
    } else {
      setForm(EMPTY_PROJECT);
      setPreview('');
    }
    setFile(null);
    setErrors({});
    setGeneral('');
  }, [open, editing]);

  useEffect(
    () => () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    },
    []
  );

  const set = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const onPickFile = (f) => {
    if (!f) return;
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(f.type)) {
      setErrors((prev) => ({ ...prev, cover: 'Choose a JPG, PNG, WebP or GIF image.' }));
      return;
    }
    if (f.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, cover: 'Image must be 5 MB or smaller.' }));
      return;
    }
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    objectUrlRef.current = URL.createObjectURL(f);
    setFile(f);
    setPreview(objectUrlRef.current);
    setErrors((prev) => ({ ...prev, cover: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    setGeneral('');
    try {
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('category', form.category);
      fd.append('description', form.description);
      fd.append('role', form.role);
      fd.append('tools', form.tools);
      fd.append('year', form.year);
      fd.append('duration', form.duration);
      fd.append('projectUrl', form.projectUrl);
      fd.append('isPublic', form.isPublic ? 'true' : 'false');
      if (file) fd.append('cover', file);
      const res = editing
        ? await api(`/portfolio/${editing.id}`, { method: 'PATCH', form: fd })
        : await api('/portfolio', { method: 'POST', form: fd });
      toast.push(editing ? 'Project updated.' : 'Project added to your portfolio.');
      onSaved(res.item);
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
      open={open}
      onClose={onClose}
      title={editing ? 'Edit project' : 'Add a portfolio project'}
      eyebrow={editing ? 'Portfolio' : 'New case study'}
      size="lg"
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="submit" form="project-form" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : editing ? 'Save changes' : 'Add project'}
          </button>
        </>
      }
    >
      <form id="project-form" onSubmit={handleSubmit} className="form-stack" noValidate>
        <ErrorNote>{general}</ErrorNote>
        <div className="form-row">
          <Field label="Project title" htmlFor="pf-title" error={errors.title} required className="span-2">
            <input id="pf-title" placeholder="MediTrack — clinic visits, without the wait" value={form.title} onChange={(e) => set('title', e.target.value)} />
          </Field>
        </div>
        <div className="form-row three">
          <Field label="Category" htmlFor="pf-category" error={errors.category} required>
            <select id="pf-category" value={form.category} onChange={(e) => set('category', e.target.value)}>
              <option value="">Select category</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Year" htmlFor="pf-year" error={errors.year} hint="The year you finished or shipped it.">
            <input id="pf-year" placeholder="2025" value={form.year} onChange={(e) => set('year', e.target.value)} />
          </Field>
          <Field label="Duration" htmlFor="pf-duration" error={errors.duration} hint="From first brief to final hand-off.">
            <input id="pf-duration" placeholder="6 weeks" value={form.duration} onChange={(e) => set('duration', e.target.value)} />
          </Field>
        </div>
        <Field label="Description" htmlFor="pf-desc" error={errors.description} hint="Context, your role, the process and the outcome. Specific case studies get better feedback." required>
          <textarea id="pf-desc" rows="5" placeholder="Set the scene: the brief, who it was for, what you tested, and what changed because of your work." value={form.description} onChange={(e) => set('description', e.target.value)} />
        </Field>
        <div className="form-row">
          <Field label="Your role" htmlFor="pf-role" error={errors.role} hint="Your actual seat on the project — solo, lead or collaborator.">
            <input id="pf-role" placeholder="Lead product designer" value={form.role} onChange={(e) => set('role', e.target.value)} />
          </Field>
          <Field label="Tools & methods" htmlFor="pf-tools" error={errors.tools} hint="Comma separated — the things you actually reached for.">
            <input id="pf-tools" placeholder="Figma, Maze, FigJam" value={form.tools} onChange={(e) => set('tools', e.target.value)} />
          </Field>
        </div>
        <Field label="Live project / case-study link" htmlFor="pf-url" error={errors.projectUrl} hint="Optional external link (Behance, Notion, Figma, live site…).">
          <input id="pf-url" placeholder="https://behance.net/ananya/meditrack" value={form.projectUrl} onChange={(e) => set('projectUrl', e.target.value)} />
        </Field>

        <Field label="Cover image" error={errors.cover} hint="JPG, PNG, WebP or GIF up to 5 MB. A designed cover makes your portfolio scannable.">
          <div className="upload-row">
            <div className="upload-preview">
              {preview ? <img src={preview} alt="Cover preview" /> : <span><Icon name="upload" size={22} /> No cover yet</span>}
            </div>
            <div className="upload-actions">
              <input
                ref={fileRef}
                id="pf-cover"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="sr-only"
                onChange={(e) => onPickFile(e.target.files?.[0])}
              />
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => fileRef.current?.click()}>
                <Icon name="upload" size={15} /> {preview ? 'Replace image' : 'Choose image'}
              </button>
              {file && (
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setFile(null); setPreview(editing?.coverUrl || ''); if (fileRef.current) fileRef.current.value = ''; }}>
                  Remove new image
                </button>
              )}
              <span className="muted-sm">16:10 or wider works best.</span>
            </div>
          </div>
        </Field>

        <label className="check-row">
          <input type="checkbox" checked={form.isPublic} onChange={(e) => set('isPublic', e.target.checked)} />
          <span>
            <strong>Visible on your public portfolio</strong>
            <small>Turn off to keep this project private. You can still attach it to review requests.</small>
          </span>
        </label>
      </form>
    </Modal>
  );
}

function ProfileFormModal({ open, onClose, user, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState({});
  const [errors, setErrors] = useState({});
  const [general, setGeneral] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm({
      name: user.name,
      title: user.title || '',
      location: user.location || '',
      experienceYears: user.experienceYears ?? 0,
      domain: user.domain || '',
      skills: (user.skills || []).join(', '),
      bio: user.bio || '',
      portfolioUrl: user.portfolioUrl || '',
      linkedinUrl: user.linkedinUrl || '',
    });
    setErrors({});
    setGeneral('');
  }, [open, user]);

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
      const res = await api('/auth/profile', {
        method: 'PATCH',
        body: { ...form, experienceYears: form.experienceYears === '' ? 0 : Number(form.experienceYears) },
      });
      onSaved(res.user);
      toast.push('Profile updated.');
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
      open={open}
      onClose={onClose}
      title="Edit your profile"
      eyebrow="Designer profile"
      size="md"
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="submit" form="profile-form" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save profile'}</button>
        </>
      }
    >
      <form id="profile-form" onSubmit={submit} className="form-stack" noValidate>
        <ErrorNote>{general}</ErrorNote>
        <div className="form-row">
          <Field label="Full name" htmlFor="pr-name" error={errors.name} required>
            <input id="pr-name" value={form.name || ''} onChange={(e) => set('name', e.target.value)} />
          </Field>
          <Field label="Headline / role" htmlFor="pr-title" error={errors.title} required>
            <input id="pr-title" placeholder="Product Designer · Fintech" value={form.title || ''} onChange={(e) => set('title', e.target.value)} />
          </Field>
        </div>
        <div className="form-row three">
          <Field label="Primary domain" htmlFor="pr-domain" error={errors.domain} required>
            <select id="pr-domain" value={form.domain || ''} onChange={(e) => set('domain', e.target.value)}>
              <option value="">Select domain</option>
              {DOMAINS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </Field>
          <Field label="Experience (years)" htmlFor="pr-exp" error={errors.experienceYears}>
            <input id="pr-exp" type="number" min="0" max="60" value={form.experienceYears ?? ''} onChange={(e) => set('experienceYears', e.target.value)} />
          </Field>
          <Field label="Location" htmlFor="pr-loc" error={errors.location}>
            <input id="pr-loc" placeholder="Bengaluru, India" value={form.location || ''} onChange={(e) => set('location', e.target.value)} />
          </Field>
        </div>
        <Field label="Skills" htmlFor="pr-skills" error={errors.skills} hint="Comma separated">
          <input id="pr-skills" placeholder="Figma, Design Systems, Prototyping" value={form.skills || ''} onChange={(e) => set('skills', e.target.value)} />
        </Field>
        <Field label="Bio" htmlFor="pr-bio" error={errors.bio} hint="What kind of designer are you, and what are you working toward?">
          <textarea id="pr-bio" rows="3" placeholder="I turn messy public-service journeys into calm, obvious interfaces — currently looking for a product design internship." value={form.bio || ''} onChange={(e) => set('bio', e.target.value)} />
        </Field>
        <div className="form-row">
          <Field label="Portfolio link" htmlFor="pr-url" error={errors.portfolioUrl}>
            <input id="pr-url" placeholder="https://ananya.design" value={form.portfolioUrl || ''} onChange={(e) => set('portfolioUrl', e.target.value)} />
          </Field>
          <Field label="LinkedIn" htmlFor="pr-linkedin" error={errors.linkedinUrl}>
            <input id="pr-linkedin" placeholder="https://linkedin.com/in/ananya-sharma" value={form.linkedinUrl || ''} onChange={(e) => set('linkedinUrl', e.target.value)} />
          </Field>
        </div>
      </form>
    </Modal>
  );
}

export default function Portfolio() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [projectModal, setProjectModal] = useState({ open: false, editing: null });
  const [profileOpen, setProfileOpen] = useState(params.get('profile') === '1');
  const [deleting, setDeleting] = useState(null);
  const [busyDelete, setBusyDelete] = useState(false);

  const load = useCallback(() => {
    setError('');
    api('/portfolio/mine')
      .then((d) => setItems(d.items))
      .catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (params.get('profile') === '1') {
      setProfileOpen(true);
      const next = new URLSearchParams(params);
      next.delete('profile');
      setParams(next, { replace: true });
    }
  }, [params, setParams]);

  const copyShareLink = async () => {
    const url = `${window.location.origin}/portfolio/u/${user.id}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.push('Public portfolio link copied to clipboard.');
    } catch {
      toast.push(`Share this link: ${url}`, 'info');
    }
  };

  const onSaved = (item) => {
    setItems((prev) => {
      if (!prev) return [item];
      const exists = prev.some((p) => p.id === item.id);
      return exists ? prev.map((p) => (p.id === item.id ? item : p)) : [item, ...prev];
    });
  };

  const toggleVisibility = async (item) => {
    try {
      const res = await api(`/portfolio/${item.id}`, { method: 'PATCH', body: { isPublic: !item.isPublic } });
      setItems((prev) => prev.map((p) => (p.id === item.id ? res.item : p)));
      toast.push(res.item.isPublic ? 'Project is now visible on your public portfolio.' : 'Project is now private.');
    } catch (e) {
      toast.push(e.message, 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setBusyDelete(true);
    try {
      await api(`/portfolio/${deleting.id}`, { method: 'DELETE' });
      setItems((prev) => prev.filter((p) => p.id !== deleting.id));
      toast.push('Project deleted.');
      setDeleting(null);
    } catch (e) {
      toast.push(e.message, 'error');
    } finally {
      setBusyDelete(false);
    }
  };

  if (error) return <div className="container page-pad"><ErrorNote>{error}</ErrorNote></div>;
  if (!items) return <PageLoader label="Loading your portfolio…" />;

  const publicCount = items.filter((i) => i.isPublic && !i.isFlagged).length;

  return (
    <div className="container page-pad">
      <div className="page-head">
        <div>
          <div className="eyebrow">Portfolio manager</div>
          <h1>My portfolio</h1>
          <p className="page-sub">Your projects are the heart of every review request. Keep descriptions specific and covers crisp.</p>
        </div>
        <div className="page-head-actions">
          <button type="button" className="btn btn-secondary" onClick={copyShareLink}><Icon name="share" size={16} /> Share portfolio link</button>
          <Link to={`/portfolio/u/${user.id}`} className="btn btn-ghost"><Icon name="external" size={16} /> Preview public page</Link>
          <button type="button" className="btn btn-primary" onClick={() => setProjectModal({ open: true, editing: null })}><Icon name="plus" size={17} /> Add project</button>
        </div>
      </div>

      <section className="profile-strip panel">
        <Avatar name={user.name} size={72} />
        <div className="profile-strip-main">
          <div className="profile-strip-title">
            <h2>{user.name}</h2>
            <Badge tone="neutral">{user.domain || 'Designer'}</Badge>
          </div>
          <p className="profile-strip-role">{user.title} · {user.location || 'Location not set'} · {user.experienceYears} yr{user.experienceYears === 1 ? '' : 's'} experience</p>
          <p className="profile-strip-bio">{user.bio || 'Add a short bio so mentors and visitors know what you design and what you are working toward.'}</p>
          <div className="chip-row">
            {user.skills.length ? user.skills.map((s) => <span key={s} className="chip chip-sm">{s}</span>) : <span className="muted-sm">No skills added yet</span>}
          </div>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => setProfileOpen(true)}><Icon name="edit" size={15} /> Edit profile</button>
      </section>

      <SectionHeading
        title={`Projects (${items.length})`}
        text={`${publicCount} visible on your public portfolio${items.length - publicCount > 0 ? ` · ${items.length - publicCount} private or hidden` : ''}.`}
      />

      {items.length === 0 ? (
        <EmptyState
          icon="folder"
          title="Your portfolio is empty"
          text="Add your first case study — include the brief, your process and the outcome. Real projects make mentor feedback far more useful."
          action={<button type="button" className="btn btn-primary" onClick={() => setProjectModal({ open: true, editing: null })}><Icon name="plus" size={16} /> Add your first project</button>}
        />
      ) : (
        <div className="manage-grid">
          {items.map((item) => (
            <article key={item.id} className="manage-card">
              <div className="manage-cover">
                <Cover src={item.coverUrl} title={item.title} category={item.category} />
                <div className="manage-badges">
                  <Badge tone="light">{item.category}</Badge>
                  {!item.isPublic && <Badge tone="dark">Private</Badge>}
                  {item.isFlagged && <Badge tone="danger">Flagged by admin</Badge>}
                </div>
              </div>
              <div className="manage-body">
                <div className="manage-title-row">
                  <h3>{item.title}</h3>
                  <span className="muted-sm">{item.year || formatDate(item.createdAt)}</span>
                </div>
                <p>{item.description}</p>
                {item.isFlagged && item.flagReason && <p className="flag-note"><Icon name="flag" size={14} /> {item.flagReason}</p>}
                <div className="chip-row">
                  {item.tools.slice(0, 4).map((t) => <span key={t} className="chip chip-sm chip-ghost">{t}</span>)}
                </div>
                <div className="manage-actions">
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setProjectModal({ open: true, editing: item })}><Icon name="edit" size={14} /> Edit</button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => toggleVisibility(item)}>
                    <Icon name={item.isPublic ? 'eyeOff' : 'eye'} size={15} /> {item.isPublic ? 'Make private' : 'Make public'}
                  </button>
                  {item.projectUrl && (
                    <a href={item.projectUrl} target="_blank" rel="noreferrer noopener" className="btn btn-ghost btn-sm"><Icon name="external" size={14} /> Link</a>
                  )}
                  <button type="button" className="btn btn-ghost btn-sm danger-text" onClick={() => setDeleting(item)}><Icon name="trash" size={15} /> Delete</button>
                </div>
              </div>
            </article>
          ))}
          <button type="button" className="add-card" onClick={() => setProjectModal({ open: true, editing: null })}>
            <span><Icon name="plus" size={22} /></span>
            <strong>Add another project</strong>
            <small>Showcase a new case study</small>
          </button>
        </div>
      )}

      <ProjectFormModal
        open={projectModal.open}
        editing={projectModal.editing}
        onClose={() => setProjectModal({ open: false, editing: null })}
        onSaved={onSaved}
      />
      <ProfileFormModal open={profileOpen} onClose={() => setProfileOpen(false)} user={user} onSaved={setUser} />

      <Modal
        open={!!deleting}
        onClose={() => !busyDelete && setDeleting(null)}
        title="Delete this project?"
        eyebrow="This cannot be undone"
        size="sm"
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setDeleting(null)} disabled={busyDelete}>Keep project</button>
            <button type="button" className="btn btn-danger" onClick={confirmDelete} disabled={busyDelete}>{busyDelete ? 'Deleting…' : 'Delete project'}</button>
          </>
        }
      >
        <p>
          <strong>{deleting?.title}</strong> will be removed from your portfolio and from any new review requests. Existing review requests will keep their
          history, but this project will no longer be attached to them.
        </p>
      </Modal>
    </div>
  );
}
