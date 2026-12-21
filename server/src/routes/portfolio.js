const express = require('express');
const { z } = require('zod');
const db = require('../db');
const { serializePortfolio, publicUser, joinList, splitList } = require('../helpers');
const { validate, asyncHandler, HttpError } = require('../middleware/errors');
const { requireAuth, requireRole } = require('../middleware/auth');
const { uploadCover, verifyUploadedImage, removeUploadByUrl } = require('../middleware/upload');

const router = express.Router();

const CATEGORIES = [
  'UI/UX Design',
  'Architecture',
  'Branding',
  'Graphic Design',
  'Illustration',
  'Editorial Design',
  'Packaging',
  'Motion & 3D',
];

const listInput = z
  .union([z.string().max(300), z.array(z.string().max(60)).max(16)])
  .transform((v) => joinList(v));

const optionalUrl = z.union([z.literal(''), z.string().trim().max(300).url('Enter a valid URL including https://')]);

const baseFields = {
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(100, 'Title is too long'),
  category: z.enum(CATEGORIES, { errorMap: () => ({ message: 'Choose a category for this project.' }) }),
  description: z
    .string()
    .trim()
    .min(40, 'Describe the project in at least 40 characters (context, process and outcome).')
    .max(4000, 'Description is too long'),
  role: z.string().trim().max(80),
  tools: listInput,
  projectUrl: optionalUrl,
  year: z.union([z.literal(''), z.string().trim().regex(/^\d{4}([–-]\d{2,4})?$/, 'Use a year like 2025.')]),
  duration: z.string().trim().max(40),
  isPublic: z.union([z.boolean(), z.string()]).transform((v) => ['true', '1', 'on', 'yes'].includes(String(v).toLowerCase())),
};

const createSchema = z.object({
  title: baseFields.title,
  category: baseFields.category,
  description: baseFields.description,
  role: baseFields.role.optional(),
  tools: listInput.optional(),
  projectUrl: optionalUrl.optional(),
  year: baseFields.year.optional(),
  duration: baseFields.duration.optional(),
  isPublic: baseFields.isPublic.optional(),
});

const updateSchema = z.object({
  title: baseFields.title.optional(),
  category: baseFields.category.optional(),
  description: baseFields.description.optional(),
  role: baseFields.role.optional(),
  tools: listInput.optional(),
  projectUrl: optionalUrl.optional(),
  year: baseFields.year.optional(),
  duration: baseFields.duration.optional(),
  isPublic: baseFields.isPublic.optional(),
});

function getOwnedItem(req) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) throw new HttpError(404, 'Project not found.');
  const item = db.prepare('SELECT * FROM portfolio_items WHERE id = ?').get(id);
  if (!item) throw new HttpError(404, 'Project not found.');
  if (item.user_id !== req.user.id) throw new HttpError(403, 'You can only manage your own portfolio projects.');
  return item;
}

// GET /api/portfolio/mine — the signed-in designer's full portfolio (including drafts/private items)
router.get('/mine', requireAuth, requireRole('designer'), (req, res) => {
  const rows = db.prepare('SELECT * FROM portfolio_items WHERE user_id = ? ORDER BY id DESC').all(req.user.id);
  res.json({ items: rows.map(serializePortfolio) });
});

// POST /api/portfolio — add a project (multipart form with optional cover image)
router.post(
  '/',
  requireAuth,
  requireRole('designer'),
  uploadCover,
  verifyUploadedImage,
  validate(createSchema),
  asyncHandler(async (req, res) => {
    const d = req.body;
    const coverUrl = req.file ? `/uploads/${req.file.filename}` : null;
    const info = db
      .prepare(
        `INSERT INTO portfolio_items
          (user_id, title, category, description, role, tools, project_url, year, duration, image_url, is_public)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        req.user.id,
        d.title,
        d.category,
        d.description,
        d.role || '',
        d.tools || '',
        d.projectUrl || '',
        d.year || '',
        d.duration || '',
        coverUrl,
        d.isPublic === undefined ? 1 : d.isPublic ? 1 : 0
      );
    const row = db.prepare('SELECT * FROM portfolio_items WHERE id = ?').get(Number(info.lastInsertRowid));
    res.status(201).json({ item: serializePortfolio(row) });
  })
);

// PATCH /api/portfolio/:id — edit a project or replace its cover image
router.patch(
  '/:id',
  requireAuth,
  requireRole('designer'),
  uploadCover,
  verifyUploadedImage,
  validate(updateSchema),
  asyncHandler(async (req, res) => {
    const item = getOwnedItem(req);
    const d = req.body;
    const columnMap = {
      title: 'title',
      category: 'category',
      description: 'description',
      role: 'role',
      tools: 'tools',
      projectUrl: 'project_url',
      year: 'year',
      duration: 'duration',
      isPublic: 'is_public',
    };
    const sets = [];
    const values = [];
    for (const [key, column] of Object.entries(columnMap)) {
      if (d[key] !== undefined) {
        sets.push(`${column} = ?`);
        values.push(key === 'isPublic' ? (d[key] ? 1 : 0) : d[key]);
      }
    }
    if (req.file) {
      sets.push('image_url = ?');
      values.push(`/uploads/${req.file.filename}`);
    }
    if (sets.length) {
      sets.push('updated_at = ?');
      values.push(new Date().toISOString());
      values.push(item.id);
      db.prepare(`UPDATE portfolio_items SET ${sets.join(', ')} WHERE id = ?`).run(...values);
      if (req.file) removeUploadByUrl(item.image_url);
    }
    const updated = db.prepare('SELECT * FROM portfolio_items WHERE id = ?').get(item.id);
    res.json({ item: serializePortfolio(updated) });
  })
);

// DELETE /api/portfolio/:id
router.delete(
  '/:id',
  requireAuth,
  requireRole('designer'),
  asyncHandler(async (req, res) => {
    const item = getOwnedItem(req);
    db.prepare('DELETE FROM portfolio_items WHERE id = ?').run(item.id);
    removeUploadByUrl(item.image_url);
    res.json({ ok: true });
  })
);

// GET /api/portfolio/public/:userId — shareable public portfolio page (no auth required)
router.get(
  '/public/:userId',
  asyncHandler(async (req, res) => {
    const userId = Number(req.params.userId);
    if (!Number.isInteger(userId) || userId <= 0) throw new HttpError(404, 'Portfolio not found.');
    const user = db.prepare("SELECT * FROM users WHERE id = ? AND role = 'designer' AND is_active = 1").get(userId);
    if (!user) throw new HttpError(404, 'Portfolio not found.');

    const items = db
      .prepare(
        'SELECT * FROM portfolio_items WHERE user_id = ? AND is_public = 1 AND is_flagged = 0 ORDER BY id DESC'
      )
      .all(userId)
      .map(serializePortfolio);

    const score = db
      .prepare(
        `SELECT ROUND(AVG(f.overall_rating), 2) AS avg_score, COUNT(*) AS reviews, COUNT(DISTINCT f.mentor_id) AS mentors
         FROM feedback f
         WHERE f.designer_id = ? AND f.is_hidden = 0`
      )
      .get(userId);

    res.json({
      profile: publicUser(user),
      items,
      stats: {
        projects: items.length,
        completedReviews: score.reviews || 0,
        avgPortfolioScore: score.avg_score ?? null,
        mentorsWorkedWith: score.mentors || 0,
      },
    });
  })
);

module.exports = router;
module.exports.CATEGORIES = CATEGORIES;
