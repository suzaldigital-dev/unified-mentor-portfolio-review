const express = require('express');
const bcrypt = require('bcryptjs');
const { z } = require('zod');
const db = require('../db');
const { serializeUser, joinList } = require('../helpers');
const { validate, asyncHandler, HttpError } = require('../middleware/errors');
const { requireAuth, signToken, setSessionCookie, clearSessionCookie } = require('../middleware/auth');

const router = express.Router();

const DUMMY_HASH = bcrypt.hashSync('not-a-real-password-123', 10);

const listInput = z
  .union([z.string().max(300), z.array(z.string().max(60)).max(16)])
  .transform((v) => joinList(v));

// Treat explicit nulls from API clients the same as omitted optional fields.
const optionalText = (max) => z.preprocess((v) => (v === null ? undefined : v), z.string().trim().max(max).optional());

const optionalUrl = z.preprocess(
  (v) => (v === null ? undefined : v),
  z.union([z.literal(''), z.string().trim().max(300).url('Enter a valid URL including https://')]).optional()
);

// Keep registration friction low: a password just needs 8+ characters. bcrypt still
// protects it at rest, and strict character-class rules were rejecting ordinary
// passphrases (a common cause of 422 errors for new users).
const passwordSchema = z
  .string({ required_error: 'Password is required' })
  .min(8, 'Password must be at least 8 characters')
  .max(72, 'Password is too long');

// Registration is student-only. The role is never accepted from the request body —
// unknown fields (including any client-supplied `role`) are stripped by Zod and the
// account is always created as a student (stored internally as `designer`).
// Only name, email and password are required. Profile details (title, domain, etc.)
// are optional at sign-up so registration never fails with avoidable 422 errors.
const registerSchema = z.object({
  name: z.string({ required_error: 'Name is required' }).trim().min(2, 'Name must be at least 2 characters').max(60, 'Name is too long'),
  email: z.string({ required_error: 'Email is required' }).trim().toLowerCase().email('Enter a valid email address').max(120),
  password: passwordSchema,
  title: optionalText(80),
  bio: optionalText(800),
  location: optionalText(80),
  domain: optionalText(40),
  experienceYears: z.preprocess(
    (v) => (v === null || v === '' ? undefined : v),
    z.coerce.number().int().min(0, 'Experience cannot be negative').max(60, 'Experience looks too high').optional()
  ),
  skills: z.preprocess((v) => (v === null ? undefined : v), listInput.optional()),
  portfolioUrl: optionalUrl,
  linkedinUrl: optionalUrl,
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required').max(72),
});

const profileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60).optional(),
  title: z.string().trim().max(80).optional(),
  bio: z.string().trim().max(800).optional(),
  location: z.string().trim().max(80).optional(),
  domain: z.string().trim().max(40).optional(),
  experienceYears: z.coerce.number().int().min(0).max(60).optional(),
  skills: listInput.optional(),
  expertise: listInput.optional(),
  company: z.string().trim().max(80).optional(),
  availability: z.enum(['open', 'limited', 'closed']).optional(),
  responseTime: z.string().trim().max(40).optional(),
  portfolioUrl: optionalUrl,
  linkedinUrl: optionalUrl,
});

router.post(
  '/register',
  validate(registerSchema),
  asyncHandler(async (req, res) => {
    const data = req.body;
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(data.email);
    if (existing) {
      throw new HttpError(409, 'An account with this email already exists.', {
        email: 'This email is already registered. Try signing in instead.',
      });
    }

    const passwordHash = await bcrypt.hash(data.password, 11);

    const info = db
      .prepare(
        `INSERT INTO users
          (name, email, password_hash, role, title, bio, location, domain, experience_years, skills, expertise, company, availability, response_time, portfolio_url, linkedin_url)
         VALUES (?, ?, ?, 'designer', ?, ?, ?, ?, ?, ?, '', '', 'open', '', ?, ?)`
      )
      .run(
        data.name,
        data.email,
        passwordHash,
        data.title || 'Design Student',
        data.bio || '',
        data.location || '',
        data.domain || '',
        data.experienceYears || 0,
        data.skills || '',
        data.portfolioUrl || '',
        data.linkedinUrl || ''
      );

    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(Number(info.lastInsertRowid));
    const token = signToken(user);
    setSessionCookie(res, token);
    res.status(201).json({ user: serializeUser(user, { email: true }) });
  })
);

router.post(
  '/login',
  validate(loginSchema),
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    const valid = user ? await bcrypt.compare(password, user.password_hash) : await bcrypt.compare(password, DUMMY_HASH);
    if (!user || !valid) {
      throw new HttpError(401, 'Incorrect email or password.');
    }
    if (!user.is_active) {
      throw new HttpError(403, 'This account has been suspended. Please contact the platform admin.');
    }
    const token = signToken(user);
    setSessionCookie(res, token);
    res.json({ user: serializeUser(user, { email: true }) });
  })
);

router.post('/logout', (req, res) => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: serializeUser(req.user, { email: true }) });
});

router.patch(
  '/profile',
  requireAuth,
  validate(profileSchema),
  asyncHandler(async (req, res) => {
    const data = req.body;
    const fields = [];
    const values = [];

    if (req.user.role === 'mentor' && data.expertise !== undefined && !data.expertise) {
      throw new HttpError(422, 'Please fix the highlighted fields and try again.', { expertise: 'Pick at least one area of expertise.' });
    }
    if (req.user.role === 'designer' && data.domain !== undefined && !data.domain) {
      throw new HttpError(422, 'Please fix the highlighted fields and try again.', { domain: 'Select your primary design domain.' });
    }
    if (data.title !== undefined && data.title.length < 2) {
      throw new HttpError(422, 'Please fix the highlighted fields and try again.', { title: 'Add a short headline, e.g. “UI/UX Designer”.' });
    }
    if (data.name !== undefined && data.name.length < 2) {
      throw new HttpError(422, 'Please fix the highlighted fields and try again.', { name: 'Name must be at least 2 characters.' });
    }

    const map = {
      name: 'name',
      title: 'title',
      bio: 'bio',
      location: 'location',
      domain: 'domain',
      experienceYears: 'experience_years',
      skills: 'skills',
      expertise: 'expertise',
      company: 'company',
      availability: 'availability',
      responseTime: 'response_time',
      portfolioUrl: 'portfolio_url',
      linkedinUrl: 'linkedin_url',
    };

    for (const [key, column] of Object.entries(map)) {
      if (data[key] !== undefined) {
        fields.push(`${column} = ?`);
        values.push(data[key]);
      }
    }
    if (!fields.length) return res.json({ user: serializeUser(req.user, { email: true }) });

    values.push(req.user.id);
    db.prepare(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`).run(...values);
    const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
    return res.json({ user: serializeUser(updated, { email: true }) });
  })
);

module.exports = router;
