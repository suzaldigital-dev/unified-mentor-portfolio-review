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

const optionalUrl = z
  .union([z.literal(''), z.string().trim().max(300).url('Enter a valid URL including https://')])
  .optional();

const passwordSchema = z
  .string({ required_error: 'Password is required' })
  .min(8, 'Password must be at least 8 characters')
  .max(72, 'Password is too long')
  .regex(/[a-z]/, 'Password needs at least one lowercase letter')
  .regex(/[A-Z]/, 'Password needs at least one uppercase letter')
  .regex(/[0-9]/, 'Password needs at least one number');

const registerSchema = z
  .object({
    role: z.enum(['designer', 'mentor'], {
      errorMap: () => ({ message: 'Choose whether you are joining as a designer or a mentor.' }),
    }),
    name: z.string({ required_error: 'Name is required' }).trim().min(2, 'Name must be at least 2 characters').max(60, 'Name is too long'),
    email: z.string({ required_error: 'Email is required' }).trim().toLowerCase().email('Enter a valid email address').max(120),
    password: passwordSchema,
    title: z.string().trim().max(80).optional(),
    bio: z.string().trim().max(800).optional(),
    location: z.string().trim().max(80).optional(),
    domain: z.string().trim().max(40).optional(),
    experienceYears: z.coerce.number().int().min(0, 'Experience cannot be negative').max(60, 'Experience looks too high').optional(),
    skills: listInput.optional(),
    expertise: listInput.optional(),
    company: z.string().trim().max(80).optional(),
    availability: z.enum(['open', 'limited', 'closed']).optional(),
    portfolioUrl: optionalUrl,
    linkedinUrl: optionalUrl,
  })
  .superRefine((data, ctx) => {
    if (!data.title || data.title.length < 2) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['title'], message: 'Add a short headline, e.g. “UI/UX Designer”.' });
    }
    if (data.role === 'designer' && !data.domain) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['domain'], message: 'Select your primary design domain.' });
    }
    if (data.role === 'mentor' && !data.expertise) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['expertise'], message: 'Pick at least one area of expertise.' });
    }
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
    const isMentor = data.role === 'mentor';

    const info = db
      .prepare(
        `INSERT INTO users
          (name, email, password_hash, role, title, bio, location, domain, experience_years, skills, expertise, company, availability, response_time, portfolio_url, linkedin_url)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        data.name,
        data.email,
        passwordHash,
        data.role,
        data.title || '',
        data.bio || '',
        data.location || '',
        isMentor ? '' : data.domain || '',
        data.experienceYears || 0,
        data.skills || '',
        isMentor ? data.expertise || '' : '',
        isMentor ? data.company || '' : '',
        isMentor ? data.availability || 'open' : 'open',
        isMentor ? 'Within 3 days' : '',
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
