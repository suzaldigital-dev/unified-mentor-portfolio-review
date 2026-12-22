const express = require('express');
const { z } = require('zod');
const db = require('../db');
const { serializePortfolio, joinList, splitList } = require('../helpers');
const { validate, asyncHandler, HttpError } = require('../middleware/errors');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

const STATUSES = ['pending', 'accepted', 'declined', 'completed', 'cancelled'];

const createSchema = z.object({
  mentorId: z.coerce
    .number({ invalid_type_error: 'Choose a mentor.' })
    .int('Choose a mentor.')
    .positive('Choose a mentor.'),
  title: z.string().trim().min(5, 'Give your request a clear title (at least 5 characters).').max(120, 'Title is too long'),
  message: z
    .string()
    .trim()
    .min(20, 'Tell your mentor what you need in at least 20 characters.')
    .max(1500, 'Message is too long (1,500 characters max).'),
  focusAreas: z
    .union([z.string().max(400), z.array(z.string().max(60)).max(8)])
    .optional()
    .transform((v) => joinList(v)),
  portfolioItemIds: z
    .array(z.coerce.number().int().positive(), {
      required_error: 'Choose at least one portfolio project to review.',
      invalid_type_error: 'Choose at least one portfolio project to review.',
    })
    .min(1, 'Choose at least one portfolio project to review.')
    .max(6, 'Choose up to 6 projects per request.'),
  followUpOf: z.union([z.coerce.number().int().positive(), z.null(), z.literal('')]).optional(),
});

const statusSchema = z.object({
  status: z.enum(['accepted', 'declined', 'cancelled'], {
    errorMap: () => ({ message: 'Choose a valid status update.' }),
  }),
  note: z.string().trim().max(500, 'Note is too long').optional(),
});

const BASE_QUERY = `
  SELECT r.*,
    d.name AS designer_name, d.title AS designer_title, d.location AS designer_location,
    m.name AS mentor_name, m.title AS mentor_title, m.company AS mentor_company,
    f.id AS feedback_id, f.overall_rating AS feedback_overall_rating, f.quality_rating AS feedback_quality_rating
  FROM review_requests r
  JOIN users d ON d.id = r.designer_id
  JOIN users m ON m.id = r.mentor_id
  LEFT JOIN feedback f ON f.request_id = r.id
`;

function getRequestItems(requestId) {
  return db
    .prepare(
      `SELECT p.* FROM request_items ri
       JOIN portfolio_items p ON p.id = ri.item_id
       WHERE ri.request_id = ?
       ORDER BY p.id ASC`
    )
    .all(requestId)
    .map(serializePortfolio);
}

function serializeRequest(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    message: row.message,
    focusAreas: splitList(row.focus_areas),
    status: row.status,
    mentorNote: row.mentor_note || '',
    followUpOf: row.follow_up_of || null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    designer: {
      id: row.designer_id,
      name: row.designer_name,
      title: row.designer_title || '',
      location: row.designer_location || '',
    },
    mentor: {
      id: row.mentor_id,
      name: row.mentor_name,
      title: row.mentor_title || '',
      company: row.mentor_company || '',
    },
    feedback: row.feedback_id
      ? {
          id: row.feedback_id,
          overallRating: row.feedback_overall_rating,
          qualityRating: row.feedback_quality_rating ?? null,
        }
      : null,
    items: getRequestItems(row.id),
  };
}

function getRequestById(id) {
  return serializeRequest(db.prepare(`${BASE_QUERY} WHERE r.id = ?`).get(id));
}

// POST /api/requests — designer submits a portfolio review request to a mentor
router.post(
  '/',
  requireAuth,
  validate(createSchema),
  asyncHandler(async (req, res) => {
    if (req.user.role !== 'designer') {
      throw new HttpError(403, 'Only designers can request portfolio reviews.');
    }
    const data = req.body;
    const itemIds = [...new Set(data.portfolioItemIds)];

    let followUp = null;
    if (data.followUpOf) {
      followUp = db
        .prepare('SELECT * FROM review_requests WHERE id = ? AND designer_id = ?')
        .get(Number(data.followUpOf), req.user.id);
      if (!followUp) throw new HttpError(422, 'The review you are following up on could not be found.');
      if (followUp.status !== 'completed') {
        throw new HttpError(422, 'You can only send a follow-up after the first review is completed.', {
          followUpOf: 'You can only send a follow-up after the first review is completed.',
        });
      }
    }

    const mentorId = followUp ? followUp.mentor_id : data.mentorId;
    const mentor = db.prepare("SELECT * FROM users WHERE id = ? AND role = 'mentor' AND is_active = 1").get(mentorId);
    if (!mentor) {
      throw new HttpError(422, 'Please fix the highlighted fields and try again.', {
        mentorId: 'Choose an active mentor from the directory.',
      });
    }
    if (mentor.availability === 'closed') {
      throw new HttpError(422, `${mentor.name} is not accepting new requests right now.`, {
        mentorId: `${mentor.name} is not accepting new requests right now. Try another mentor.`,
      });
    }

    const placeholders = itemIds.map(() => '?').join(',');
    const owned = db
      .prepare(`SELECT id, user_id, is_flagged FROM portfolio_items WHERE id IN (${placeholders})`)
      .all(...itemIds);
    if (owned.length !== itemIds.length || owned.some((i) => i.user_id !== req.user.id || i.is_flagged)) {
      throw new HttpError(422, 'Please fix the highlighted fields and try again.', {
        portfolioItemIds: 'One or more selected projects are not available in your portfolio.',
      });
    }

    const now = new Date().toISOString();
    let requestId;
    db.exec('BEGIN');
    try {
      const info = db
        .prepare(
          `INSERT INTO review_requests (designer_id, mentor_id, title, message, focus_areas, status, follow_up_of, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, 'pending', ?, ?, ?)`
        )
        .run(req.user.id, mentorId, data.title, data.message, data.focusAreas || '', followUp ? followUp.id : null, now, now);
      requestId = Number(info.lastInsertRowid);
      const linkStmt = db.prepare('INSERT INTO request_items (request_id, item_id) VALUES (?, ?)');
      for (const itemId of itemIds) linkStmt.run(requestId, itemId);
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }

    res.status(201).json({ request: getRequestById(requestId) });
  })
);

// GET /api/requests — role-aware list
router.get(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    let rows;
    if (req.user.role === 'designer') {
      rows = db.prepare(`${BASE_QUERY} WHERE r.designer_id = ? ORDER BY r.created_at DESC, r.id DESC`).all(req.user.id);
    } else if (req.user.role === 'mentor') {
      rows = db.prepare(`${BASE_QUERY} WHERE r.mentor_id = ? ORDER BY r.created_at DESC, r.id DESC`).all(req.user.id);
    } else {
      rows = db.prepare(`${BASE_QUERY} ORDER BY r.created_at DESC, r.id DESC`).all();
    }
    const status = typeof req.query.status === 'string' ? req.query.status : '';
    let requests = rows.map(serializeRequest);
    if (status && STATUSES.includes(status)) requests = requests.filter((r) => r.status === status);
    res.json({ requests });
  })
);

// GET /api/requests/:id — only the designer, the assigned mentor, or an admin
router.get(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) throw new HttpError(404, 'Request not found.');
    const row = db.prepare(`${BASE_QUERY} WHERE r.id = ?`).get(id);
    if (!row) throw new HttpError(404, 'Request not found.');
    const user = req.user;
    const allowed =
      user.role === 'admin' || (user.role === 'designer' && row.designer_id === user.id) || (user.role === 'mentor' && row.mentor_id === user.id);
    if (!allowed) throw new HttpError(404, 'Request not found.');
    res.json({ request: serializeRequest(row) });
  })
);

// PATCH /api/requests/:id/status — mentor accepts/declines, designer cancels
router.patch(
  '/:id/status',
  requireAuth,
  validate(statusSchema),
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) throw new HttpError(404, 'Request not found.');
    const request = db.prepare('SELECT * FROM review_requests WHERE id = ?').get(id);
    if (!request) throw new HttpError(404, 'Request not found.');
    const { status, note } = req.body;
    const user = req.user;

    if (status === 'cancelled') {
      if (user.role !== 'designer' || request.designer_id !== user.id) {
        throw new HttpError(403, 'Only the designer who sent this request can cancel it.');
      }
      if (!['pending', 'accepted'].includes(request.status)) {
        throw new HttpError(409, `This request is already ${request.status} and cannot be cancelled.`);
      }
    } else {
      const isAssignedMentor = user.role === 'mentor' && request.mentor_id === user.id;
      const isAdmin = user.role === 'admin';
      if (!isAssignedMentor && !isAdmin) {
        throw new HttpError(403, 'Only the assigned mentor or an admin can respond to this request.');
      }
      if (request.status !== 'pending') {
        throw new HttpError(409, `This request has already been ${request.status}.`);
      }
    }

    const now = new Date().toISOString();
    db.prepare('UPDATE review_requests SET status = ?, mentor_note = ?, updated_at = ? WHERE id = ?').run(
      status,
      status === 'declined' ? note || '' : request.mentor_note || '',
      now,
      id
    );
    res.json({ request: getRequestById(id) });
  })
);

module.exports = router;
module.exports.getRequestById = getRequestById;
