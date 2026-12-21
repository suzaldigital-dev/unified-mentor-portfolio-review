const express = require('express');
const { z } = require('zod');
const db = require('../db');
const { serializeUser, serializePortfolio, getMentorStats } = require('../helpers');
const { getMentorList } = require('../services/directory');
const { validate, asyncHandler, HttpError } = require('../middleware/errors');
const { requireAuth, requireRole } = require('../middleware/auth');
const { removeUploadByUrl } = require('../middleware/upload');

const router = express.Router();
router.use(requireAuth, requireRole('admin'));

function count(sql, params = []) {
  return db.prepare(sql).get(...params).c;
}

function avg(sql, params = []) {
  const value = db.prepare(sql).get(...params).v;
  return value === null || value === undefined ? null : Math.round(value * 100) / 100;
}

// GET /api/admin/stats — KPI dashboard, charts and recent activity
router.get('/stats', (req, res) => {
  const designers = count("SELECT COUNT(*) AS c FROM users WHERE role = 'designer'");
  const activeDesigners = count("SELECT COUNT(*) AS c FROM users WHERE role = 'designer' AND is_active = 1");
  const mentors = count("SELECT COUNT(*) AS c FROM users WHERE role = 'mentor'");
  const activeMentors = count("SELECT COUNT(*) AS c FROM users WHERE role = 'mentor' AND is_active = 1");
  const verifiedMentors = count("SELECT COUNT(*) AS c FROM users WHERE role = 'mentor' AND is_verified = 1 AND is_active = 1");
  const designersWithRequests = count('SELECT COUNT(DISTINCT designer_id) AS c FROM review_requests');

  const statusRows = db.prepare('SELECT status, COUNT(*) AS c FROM review_requests GROUP BY status').all();
  const requestStatus = { pending: 0, accepted: 0, declined: 0, completed: 0, cancelled: 0 };
  for (const row of statusRows) requestStatus[row.status] = row.c;

  const reviewsCompleted = count('SELECT COUNT(*) AS c FROM feedback WHERE is_hidden = 0');
  const avgPortfolioScore = avg('SELECT AVG(overall_rating) AS v FROM feedback WHERE is_hidden = 0');
  const avgFeedbackQuality = avg('SELECT AVG(quality_rating) AS v FROM feedback WHERE quality_rating IS NOT NULL AND is_hidden = 0');
  const qualityRatings = count('SELECT COUNT(*) AS c FROM feedback WHERE quality_rating IS NOT NULL AND is_hidden = 0');

  const stats = {
    designers,
    activeDesigners,
    mentors,
    activeMentors,
    verifiedMentors,
    designersWithRequests,
    engagementRate: activeDesigners ? Math.round((designersWithRequests / activeDesigners) * 100) : 0,
    portfolios: count('SELECT COUNT(*) AS c FROM portfolio_items'),
    publicPortfolios: count('SELECT COUNT(*) AS c FROM portfolio_items WHERE is_public = 1'),
    flaggedPortfolios: count('SELECT COUNT(*) AS c FROM portfolio_items WHERE is_flagged = 1'),
    totalRequests: count('SELECT COUNT(*) AS c FROM review_requests'),
    requestStatus,
    reviewsCompleted,
    reviewsRated: qualityRatings,
    avgPortfolioScore,
    avgFeedbackQuality,
    hiddenFeedback: count('SELECT COUNT(*) AS c FROM feedback WHERE is_hidden = 1'),
  };

  const categoryBreakdown = db
    .prepare('SELECT category, COUNT(*) AS count FROM portfolio_items GROUP BY category ORDER BY count DESC, category ASC')
    .all();

  const topMentors = getMentorList()
    .sort((a, b) => b.stats.completedReviews - a.stats.completedReviews || (b.stats.avgQuality ?? -1) - (a.stats.avgQuality ?? -1))
    .slice(0, 5)
    .map((m) => ({
      id: m.id,
      name: m.name,
      title: m.title,
      company: m.company,
      stats: m.stats,
    }));

  const recentRequests = db
    .prepare(
      `SELECT r.id, r.title, r.status, r.created_at, d.name AS designer_name, m.name AS mentor_name
       FROM review_requests r JOIN users d ON d.id = r.designer_id JOIN users m ON m.id = r.mentor_id
       ORDER BY r.created_at DESC, r.id DESC LIMIT 5`
    )
    .all()
    .map((r) => ({
      type: 'request',
      text: `${r.designer_name} requested a review from ${r.mentor_name}`,
      detail: r.title,
      status: r.status,
      createdAt: r.created_at,
    }));

  const recentFeedback = db
    .prepare(
      `SELECT f.id, f.created_at, f.overall_rating, m.name AS mentor_name, d.name AS designer_name, r.title
       FROM feedback f JOIN users m ON m.id = f.mentor_id JOIN users d ON d.id = f.designer_id JOIN review_requests r ON r.id = f.request_id
       ORDER BY f.created_at DESC, f.id DESC LIMIT 5`
    )
    .all()
    .map((f) => ({
      type: 'feedback',
      text: `${f.mentor_name} shared feedback with ${f.designer_name}`,
      detail: f.title,
      status: `score:${f.overall_rating}`,
      createdAt: f.created_at,
    }));

  const recentUsers = db
    .prepare("SELECT id, name, role, created_at FROM users WHERE role IN ('designer','mentor') ORDER BY created_at DESC, id DESC LIMIT 5")
    .all()
    .map((u) => ({
      type: 'user',
      text: `${u.name} joined as a ${u.role}`,
      detail: '',
      status: 'joined',
      createdAt: u.created_at,
    }));

  const recentActivity = [...recentRequests, ...recentFeedback, ...recentUsers]
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    .slice(0, 8);

  res.json({ stats, categoryBreakdown, topMentors, recentActivity });
});

// GET /api/admin/users — every account with lightweight stats
router.get('/users', (req, res) => {
  const { role, search, status } = req.query;
  let rows = db.prepare('SELECT * FROM users ORDER BY id ASC').all();

  if (typeof role === 'string' && ['designer', 'mentor', 'admin'].includes(role)) {
    rows = rows.filter((u) => u.role === role);
  }
  if (typeof status === 'string' && status === 'suspended') rows = rows.filter((u) => !u.is_active);
  if (typeof status === 'string' && status === 'active') rows = rows.filter((u) => u.is_active);
  const term = typeof search === 'string' ? search.trim().toLowerCase() : '';
  if (term) {
    rows = rows.filter((u) => `${u.name} ${u.email} ${u.title} ${u.company}`.toLowerCase().includes(term));
  }

  const users = rows.map((row) => {
    let stats = {};
    if (row.role === 'designer') {
      stats = {
        portfolios: count('SELECT COUNT(*) AS c FROM portfolio_items WHERE user_id = ?', [row.id]),
        requests: count('SELECT COUNT(*) AS c FROM review_requests WHERE designer_id = ?', [row.id]),
        feedbackReceived: count('SELECT COUNT(*) AS c FROM feedback WHERE designer_id = ? AND is_hidden = 0', [row.id]),
      };
    } else if (row.role === 'mentor') {
      stats = getMentorStats(row.id);
    }
    return serializeUser(row, { email: true, stats });
  });

  res.json({ users });
});

const userUpdateSchema = z
  .object({
    isVerified: z.boolean({ invalid_type_error: 'isVerified must be true or false.' }).optional(),
    isActive: z.boolean({ invalid_type_error: 'isActive must be true or false.' }).optional(),
  })
  .refine((data) => data.isVerified !== undefined || data.isActive !== undefined, {
    message: 'Nothing to update.',
  });

// PATCH /api/admin/users/:id — verify mentors or suspend / reactivate accounts
router.patch(
  '/users/:id',
  validate(userUpdateSchema),
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) throw new HttpError(404, 'User not found.');
    const target = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    if (!target) throw new HttpError(404, 'User not found.');
    if (target.role === 'admin') throw new HttpError(400, 'Admin accounts cannot be modified from this panel.');
    if (target.id === req.user.id) throw new HttpError(400, 'You cannot modify your own account.');

    const { isVerified, isActive } = req.body;
    if (isVerified !== undefined && target.role !== 'mentor') {
      throw new HttpError(422, 'Please fix the highlighted fields and try again.', {
        isVerified: 'Only mentor accounts can be verified.',
      });
    }
    if (isVerified !== undefined) db.prepare('UPDATE users SET is_verified = ? WHERE id = ?').run(isVerified ? 1 : 0, id);
    if (isActive !== undefined) db.prepare('UPDATE users SET is_active = ? WHERE id = ?').run(isActive ? 1 : 0, id);

    const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    let stats = {};
    if (updated.role === 'designer') {
      stats = {
        portfolios: count('SELECT COUNT(*) AS c FROM portfolio_items WHERE user_id = ?', [id]),
        requests: count('SELECT COUNT(*) AS c FROM review_requests WHERE designer_id = ?', [id]),
        feedbackReceived: count('SELECT COUNT(*) AS c FROM feedback WHERE designer_id = ? AND is_hidden = 0', [id]),
      };
    } else if (updated.role === 'mentor') {
      stats = getMentorStats(id);
    }
    res.json({ user: serializeUser(updated, { email: true, stats }) });
  })
);

// GET /api/admin/portfolio — every portfolio item for content moderation
router.get('/portfolio', (req, res) => {
  const items = db
    .prepare(
      `SELECT p.*, u.name AS designer_name, u.title AS designer_title, u.location AS designer_location
       FROM portfolio_items p JOIN users u ON u.id = p.user_id
       ORDER BY p.id DESC`
    )
    .all()
    .map(serializePortfolio);
  res.json({ items });
});

const portfolioAdminSchema = z
  .object({
    isFlagged: z.boolean({ invalid_type_error: 'isFlagged must be true or false.' }).optional(),
    flagReason: z.string().trim().max(300, 'Reason is too long (300 characters max).').optional(),
    isPublic: z.boolean({ invalid_type_error: 'isPublic must be true or false.' }).optional(),
  })
  .refine((data) => data.isFlagged !== undefined || data.isPublic !== undefined, { message: 'Nothing to update.' });

// PATCH /api/admin/portfolio/:id — flag / unflag or hide / republish portfolio content
router.patch(
  '/portfolio/:id',
  validate(portfolioAdminSchema),
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) throw new HttpError(404, 'Portfolio project not found.');
    const item = db.prepare('SELECT * FROM portfolio_items WHERE id = ?').get(id);
    if (!item) throw new HttpError(404, 'Portfolio project not found.');
    const { isFlagged, flagReason, isPublic } = req.body;
    const now = new Date().toISOString();

    if (isFlagged !== undefined) {
      const reason = isFlagged ? flagReason || item.flag_reason || 'Flagged for review by the admin team.' : '';
      db.prepare('UPDATE portfolio_items SET is_flagged = ?, flag_reason = ?, updated_at = ? WHERE id = ?').run(
        isFlagged ? 1 : 0,
        reason,
        now,
        id
      );
    } else if (flagReason !== undefined && item.is_flagged) {
      db.prepare('UPDATE portfolio_items SET flag_reason = ?, updated_at = ? WHERE id = ?').run(flagReason, now, id);
    }
    if (isPublic !== undefined) {
      db.prepare('UPDATE portfolio_items SET is_public = ?, updated_at = ? WHERE id = ?').run(isPublic ? 1 : 0, now, id);
    }

    const updated = db
      .prepare(
        `SELECT p.*, u.name AS designer_name, u.title AS designer_title, u.location AS designer_location
         FROM portfolio_items p JOIN users u ON u.id = p.user_id WHERE p.id = ?`
      )
      .get(id);
    res.json({ item: serializePortfolio(updated) });
  })
);

// DELETE /api/admin/portfolio/:id — remove content that breaks platform guidelines
router.delete(
  '/portfolio/:id',
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) throw new HttpError(404, 'Portfolio project not found.');
    const item = db.prepare('SELECT * FROM portfolio_items WHERE id = ?').get(id);
    if (!item) throw new HttpError(404, 'Portfolio project not found.');
    db.prepare('DELETE FROM portfolio_items WHERE id = ?').run(id);
    removeUploadByUrl(item.image_url);
    res.json({ ok: true });
  })
);

// GET /api/admin/feedback — all feedback (including hidden) for quality monitoring
router.get('/feedback', (req, res) => {
  const rows = db
    .prepare(
      `SELECT f.*, r.title AS request_title,
        m.name AS mentor_name, d.name AS designer_name
       FROM feedback f
       JOIN review_requests r ON r.id = f.request_id
       JOIN users m ON m.id = f.mentor_id
       JOIN users d ON d.id = f.designer_id
       ORDER BY f.created_at DESC, f.id DESC`
    )
    .all();
  const feedback = rows.map((row) => ({
    id: row.id,
    requestId: row.request_id,
    requestTitle: row.request_title,
    mentor: { id: row.mentor_id, name: row.mentor_name },
    designer: { id: row.designer_id, name: row.designer_name },
    overallRating: row.overall_rating,
    qualityRating: row.quality_rating ?? null,
    strengths: row.strengths,
    comments: row.comments,
    suggestions: row.suggestions,
    resources: row.resources || '',
    qualityNote: row.quality_note || '',
    isHidden: !!row.is_hidden,
    createdAt: row.created_at,
  }));
  res.json({ feedback });
});

// PATCH /api/admin/feedback/:id — hide or restore feedback that does not meet quality standards
router.patch(
  '/feedback/:id',
  validate(
    z.object({
      isHidden: z.boolean({ invalid_type_error: 'isHidden must be true or false.' }),
    })
  ),
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) throw new HttpError(404, 'Feedback not found.');
    const fb = db.prepare('SELECT id FROM feedback WHERE id = ?').get(id);
    if (!fb) throw new HttpError(404, 'Feedback not found.');
    db.prepare('UPDATE feedback SET is_hidden = ? WHERE id = ?').run(req.body.isHidden ? 1 : 0, id);
    res.json({ ok: true, id, isHidden: req.body.isHidden });
  })
);

module.exports = router;
