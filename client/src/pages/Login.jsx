import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { DOMAINS } from '../constants.js';
import { ErrorNote, Field, Icon, useToast } from '../ui.jsx';

const EMPTY_REGISTER = {
  name: '',
  email: '',
  password: '',
  title: '',
  location: '',
  experienceYears: '',
  domain: '',
  skills: '',
  portfolioUrl: '',
  bio: '',
};

export default function Login() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const toast = useToast();

  const [mode, setMode] = useState(params.get('mode') === 'register' ? 'register' : 'signin');
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [regForm, setRegForm] = useState(EMPTY_REGISTER);
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPw, setShowPw] = useState(false);

  const nextParam = params.get('next');
  const goAfterAuth = (u) => {
    if (u.role === 'admin') return navigate('/admin', { replace: true });
    if (u.role === 'mentor') return navigate('/dashboard', { replace: true });
    if (nextParam && nextParam.startsWith('/') && !nextParam.startsWith('//')) return navigate(nextParam, { replace: true });
    return navigate('/dashboard', { replace: true });
  };

  const switchMode = (m) => {
    setMode(m);
    setErrors({});
    setGeneralError('');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrors({});
    setGeneralError('');
    if (!loginForm.email.trim() || !loginForm.password) {
      setGeneralError('Enter your email and password to sign in.');
      return;
    }
    setSubmitting(true);
    try {
      const u = await login(loginForm.email.trim(), loginForm.password);
      toast.push(`Welcome back, ${u.name.split(' ')[0]}!`);
      goAfterAuth(u);
    } catch (err) {
      setGeneralError(err.message);
      if (err.fields) setErrors(err.fields);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setErrors({});
    setGeneralError('');
    setSubmitting(true);
    try {
      // Registration always creates a student account. Mentor/admin roles are assigned only by an admin.
      const payload = {
        name: regForm.name,
        email: regForm.email,
        password: regForm.password,
        title: regForm.title,
        location: regForm.location,
        experienceYears: regForm.experienceYears === '' ? 0 : Number(regForm.experienceYears),
        domain: regForm.domain,
        skills: regForm.skills,
        portfolioUrl: regForm.portfolioUrl,
        bio: regForm.bio,
      };
      const u = await register(payload);
      toast.push(`Welcome to Unified Mentor, ${u.name.split(' ')[0]}!`);
      goAfterAuth(u);
    } catch (err) {
      setGeneralError(err.message);
      if (err.fields) setErrors(err.fields);
    } finally {
      setSubmitting(false);
    }
  };

  const setReg = (key, value) => {
    setRegForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  return (
    <div className="login-page">
      <div className="container login-grid">
        <aside className="login-aside">
          <div className="login-aside-inner">
            <div className="eyebrow light">
              <Icon name="sparkle" size={15} /> Portfolio Review &amp; Creative Mentorship
            </div>
            <h1>
              Better portfolios are built <em>together.</em>
            </h1>
            <p className="login-aside-lead">
              Join students, designers, architects and creative professionals who give and receive honest, structured feedback — and get work that gets replies.
            </p>
            <ul className="login-benefits">
              <li>
                <span><Icon name="folder" size={17} /></span>
                <div><strong>Showcase real case studies</strong><small>Upload cover art, process, outcomes and share one public link.</small></div>
              </li>
              <li>
                <span><Icon name="users" size={17} /></span>
                <div><strong>Request the right mentor</strong><small>Filter by expertise, availability and experience — then send a focused brief.</small></div>
              </li>
              <li>
                <span><Icon name="message" size={17} /></span>
                <div><strong>Feedback you can act on</strong><small>Strengths, a detailed critique, next steps and a score — with follow-ups built in.</small></div>
              </li>
            </ul>
            <div className="login-aside-quote">
              <p>“The note about leading with the outcome changed how I structured my whole case study.”</p>
              <span>Ananya Sharma · UI/UX Designer, Pune</span>
            </div>
            <div className="login-aside-maker">
              <span className="maker-mark" aria-hidden="true">SG</span>
              <span>
                Platform concept, design &amp; build by <strong>Suzal Grover</strong>
              </span>
            </div>
          </div>
        </aside>

        <section className="login-panel">
          <div className="auth-card">
            <div className="auth-tabs" role="tablist" aria-label="Authentication">
              <button type="button" role="tab" aria-selected={mode === 'signin'} className={`auth-tab${mode === 'signin' ? ' active' : ''}`} onClick={() => switchMode('signin')}>
                Sign in
              </button>
              <button type="button" role="tab" aria-selected={mode === 'register'} className={`auth-tab${mode === 'register' ? ' active' : ''}`} onClick={() => switchMode('register')}>
                Create account
              </button>
            </div>

            {mode === 'signin' ? (
              <form onSubmit={handleLogin} noValidate>
                <div className="auth-heading">
                  <h2>Welcome back</h2>
                  <p>Sign in to review your feedback, manage your portfolio and connect with mentors.</p>
                </div>
                <ErrorNote>{generalError}</ErrorNote>
                <Field label="Email address" htmlFor="login-email" error={errors.email} required>
                  <input id="login-email" name="email" type="email" autoComplete="email" placeholder="riya@studio.in" value={loginForm.email} onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })} />
                </Field>
                <Field label="Password" htmlFor="login-password" error={errors.password} required>
                  <div className="input-with-btn">
                    <input id="login-password" name="password" type={showPw ? 'text' : 'password'} autoComplete="current-password" placeholder="Your account password" value={loginForm.password} onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })} />
                    <button type="button" className="input-btn" onClick={() => setShowPw((v) => !v)} aria-label={showPw ? 'Hide password' : 'Show password'}>
                      <Icon name={showPw ? 'eyeOff' : 'eye'} size={18} />
                    </button>
                  </div>
                </Field>
                <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={submitting}>
                  {submitting ? 'Signing in…' : 'Sign in'} {!submitting && <Icon name="arrowRight" size={17} />}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister} noValidate>
                <div className="auth-heading">
                  <h2>Create your student account</h2>
                  <p>Join as a student to showcase your work, request mentor reviews and track your progress. Mentor and admin roles are assigned by the platform admin.</p>
                </div>
                <p className="auth-hint">Just your name, email and a password are required. You can add the rest to your profile any time.</p>
                <ErrorNote>{generalError}</ErrorNote>

                <div className="form-row">
                  <Field label="Full name" htmlFor="reg-name" error={errors.name} required>
                    <input id="reg-name" name="name" autoComplete="name" placeholder="Riya Deshmukh" value={regForm.name} onChange={(e) => setReg('name', e.target.value)} />
                  </Field>
                  <Field label="Email address" htmlFor="reg-email" error={errors.email} required>
                    <input id="reg-email" name="email" type="email" autoComplete="email" placeholder="riya@studio.in" value={regForm.email} onChange={(e) => setReg('email', e.target.value)} />
                  </Field>
                </div>

                <div className="form-row">
                  <Field label="Password" htmlFor="reg-password" error={errors.password} hint="At least 8 characters." required>
                    <div className="input-with-btn">
                      <input id="reg-password" name="new-password" type={showPw ? 'text' : 'password'} autoComplete="new-password" placeholder="Create a strong password" value={regForm.password} onChange={(e) => setReg('password', e.target.value)} />
                      <button type="button" className="input-btn" onClick={() => setShowPw((v) => !v)} aria-label={showPw ? 'Hide password' : 'Show password'}>
                        <Icon name={showPw ? 'eyeOff' : 'eye'} size={18} />
                      </button>
                    </div>
                  </Field>
                  <Field label="Primary domain" htmlFor="reg-domain" error={errors.domain} hint="Optional.">
                    <select id="reg-domain" value={regForm.domain} onChange={(e) => setReg('domain', e.target.value)}>
                      <option value="">Select your domain</option>
                      {DOMAINS.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </Field>
                </div>

                <div className="form-row">
                  <Field label="Headline / current role" htmlFor="reg-title" error={errors.title} hint="Optional.">
                    <input id="reg-title" placeholder="Product Designer · Fintech" value={regForm.title} onChange={(e) => setReg('title', e.target.value)} />
                  </Field>
                  <Field label="Location" htmlFor="reg-location" error={errors.location}>
                    <input id="reg-location" placeholder="Pune, India" value={regForm.location} onChange={(e) => setReg('location', e.target.value)} />
                  </Field>
                </div>

                <div className="form-row">
                  <Field label="Skills" htmlFor="reg-skills" error={errors.skills} hint="Comma separated — tools, methods and crafts you use day to day.">
                    <input id="reg-skills" placeholder="Figma, Design Systems, Prototyping" value={regForm.skills} onChange={(e) => setReg('skills', e.target.value)} />
                  </Field>
                  <Field label="Experience (years)" htmlFor="reg-exp" error={errors.experienceYears}>
                    <input id="reg-exp" type="number" min="0" max="60" placeholder="2" value={regForm.experienceYears} onChange={(e) => setReg('experienceYears', e.target.value)} />
                  </Field>
                </div>

                <Field label="Portfolio link" htmlFor="reg-url" error={errors.portfolioUrl} hint="Optional — Behance, Dribbble, Notion or your own site.">
                  <input id="reg-url" placeholder="https://riya.design" value={regForm.portfolioUrl} onChange={(e) => setReg('portfolioUrl', e.target.value)} />
                </Field>

                <Field label="Short bio" htmlFor="reg-bio" error={errors.bio} hint="Optional — a sentence or two about your practice and what you want feedback on.">
                  <textarea
                    id="reg-bio"
                    rows="2"
                    placeholder="Interaction design student in Pune, turning messy public-service journeys into calm, obvious interfaces."
                    value={regForm.bio}
                    onChange={(e) => setReg('bio', e.target.value)}
                  />
                </Field>

                <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={submitting}>
                  {submitting ? 'Creating account…' : 'Create student account'} {!submitting && <Icon name="arrowRight" size={17} />}
                </button>
                <p className="auth-legal">
                  By joining, you agree to give and receive feedback respectfully. Designed &amp; built by <strong>Suzal Grover</strong>.
                </p>
              </form>
            )}

            <p className="auth-switch">
              {mode === 'signin' ? (
                <>New to Unified Mentor? <button type="button" className="link-btn" onClick={() => switchMode('register')}>Create an account</button></>
              ) : (
                <>Already have an account? <button type="button" className="link-btn" onClick={() => switchMode('signin')}>Sign in</button></>
              )}
            </p>
            <p className="auth-back"><Link to="/"><Icon name="arrowLeft" size={14} /> Back to home</Link></p>
          </div>
        </section>
      </div>
    </div>
  );
}
