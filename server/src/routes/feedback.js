const express = require('express');
const { z } = require('zod');
const db = require('../db');
const { serializePortfolio } = require('../helpers');
const { validate, asyncHandler, HttpError } = require('../middleware/errors');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

const createSchema = z.object({
  requestId: z.coerce.number({ invalid_type_error: 'Choose a review request.' }).int().positive('Choose a review request.'),
  overallRating: z.coerce
    .number({ invalid_type_error: 'Give the portfolio an overall score from 1 to 5.' })
    .int('Give the portfolio an overall score from 1 to 5.')
    .min(1, 'Give the portfolio an overall score from 1 to 5.')
    .max(5, 'Overall score must be between 1 and 5.'),
  strengths: z
    .string()
    .trim()
    .min(15, 'Share at least one specific strength (15+ characters).')
    .max(1200, 'Strengths section is too long (1,200 characters max).'),
  comments: z
    .string()
    .trim()
    .min(30, 'Write at least 30 characters of constructive feedback.')
    .max(4000, 'Feedback is too long (4,000 characters max).'),
  suggestions: z
    .string()
    .trim()
    .min(15, 'Add at least one actionable next step (15+ characters).')
    .max(2500, 'Suggestions section is too long (2,500 characters max).'),
  resources: z.string().trim().max(1000, 'Resources section is too long (1,000 characters max).').optional(),
});

const rateSchema = z.object({
  rating: z.coerce
    .number({ invalid_type_error: 'Choose a rating from 1 to 5 stars.' })
    .int()
    .min(1, 'Choose a rating from 1 to 5 stars.')
    .max(5, 'Choose a rating from 1 to 5 stars.'),
  note: z.string().trim().max(500, 'Note is too long (500 characters max).').optional(),
});

const BASE_QUERY = `
  SELECT f.*, r.title AS request_title, r.message AS request_message,
    m.name AS mentor_name, m.title AS mentor_title, m.company AS mentor_company,
    d.name AS designer_name, d.title AS designer_title
  FROM feedback f
  JOIN review_requests r ON r.id = f.request_id
  JOIN users m ON m.id = f.mentor_id
  JOIN users d ON d.id = f.designer_id
`;

function getFeedbackItems(requestId) {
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

function serializeFeedback(row, includeItems = false) {
  if (!row) return null;
  const fb = {
    id: row.id,
    requestId: row.request_id,
    overallRating: row.overall_rating,
    strengths: row.strengths,
    comments: row.comments,
    suggestions: row.suggestions,
    resources: row.resources || '',
    qualityRating: row.quality_rating ?? null,
    qualityNote: row.quality_note || '',
    ratedAt: row.rated_at || null,
    isHidden: !!row.is_hidden,
    createdAt: row.created_at,
    request: { id: row.request_id, title: row.request_title },
    mentor: {
      id: row.mentor_id,
      name: row.mentor_name,
      title: row.mentor_title || '',
      company: row.mentor_company || '',
    },
    designer: {
      id: row.designer_id,
      name: row.designer_name,
      title: row.designer_title || '',
    },
  };
  if (includeItems) fb.items = getFeedbackItems(row.request_id);
  return fb;
}

function getFeedbackById(id, includeItems = false) {
  return serializeFeedback(db.prepare(`${BASE_QUERY} WHERE f.id = ?`).get(id), includeItems);
}

// POST /api/feedback — a mentor (or admin reviewer) submits structured feedback for an accepted request
router.post(
  '/',
  requireAuth,
  validate(createSchema),
  asyncHandler(async (req, res) => {
    if (req.user.role !== 'mentor' && req.user.role !== 'admin') {
      throw new HttpError(403, 'Only mentors and admins can review student projects.');
    }
    const data = req.body;
    const request = db.prepare('SELECT * FROM review_requests WHERE id = ?').get(data.requestId);
    if (!request) throw new HttpError(404, 'Review request not found.');
    if (req.user.role === 'mentor' && request.mentor_id !== req.user.id) {
      throw new HttpError(403, 'You can only give feedback on requests assigned to you.');
    }
    if (request.status === 'pending') {
      throw new HttpError(409, 'Accept the review request before sharing your feedback.');
    }
    if (request.status === 'declined') throw new HttpError(409, 'This request was declined and cannot be reviewed.');
    if (request.status === 'cancelled') throw new HttpError(409, 'This request was cancelled by the designer.');
    if (request.status === 'completed') {
      throw new HttpError(409, 'Feedback has already been submitted for this request.');
    }

    const now = new Date().toISOString();
    let feedbackId;
    db.exec('BEGIN');
    try {
      const info = db
        .prepare(
          `INSERT INTO feedback (request_id, mentor_id, designer_id, overall_rating, strengths, comments, suggestions, resources, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          request.id,
          req.user.id,
          request.designer_id,
          data.overallRating,
          data.strengths,
          data.comments,
          data.suggestions,
          data.resources || '',
          now
        );
      feedbackId = Number(info.lastInsertRowid);
      db.prepare("UPDATE review_requests SET status = 'completed', updated_at = ? WHERE id = ?").run(now, request.id);
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }

    res.status(201).json({ feedback: getFeedbackById(feedbackId, true) });
  })
);

// GET /api/feedback — role-aware list
router.get(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    let rows;
    if (req.user.role === 'designer') {
      rows = db.prepare(`${BASE_QUERY} WHERE f.designer_id = ? AND f.is_hidden = 0 ORDER BY f.created_at DESC, f.id DESC`).all(req.user.id);
    } else if (req.user.role === 'mentor') {
      rows = db.prepare(`${BASE_QUERY} WHERE f.mentor_id = ? AND f.is_hidden = 0 ORDER BY f.created_at DESC, f.id DESC`).all(req.user.id);
    } else {
      rows = db.prepare(`${BASE_QUERY} ORDER BY f.created_at DESC, f.id DESC`).all();
    }
    res.json({ feedback: rows.map((row) => serializeFeedback(row, false)) });
  })
);

// GET /api/feedback/:id — full feedback with the reviewed portfolio items
router.get(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) throw new HttpError(404, 'Feedback not found.');
    const row = db.prepare(`${BASE_QUERY} WHERE f.id = ?`).get(id);
    if (!row) throw new HttpError(404, 'Feedback not found.');
    const user = req.user;
    const isAdmin = user.role === 'admin';
    const involved = row.designer_id === user.id || row.mentor_id === user.id;
    if (!isAdmin && !involved) throw new HttpError(404, 'Feedback not found.');
    if (row.is_hidden && !isAdmin) throw new HttpError(404, 'Feedback not found.');
    res.json({ feedback: serializeFeedback(row, true) });
  })
);

// POST /api/feedback/:id/rate — designer rates the quality of the feedback they received
router.post(
  '/:id/rate',
  requireAuth,
  validate(rateSchema),
  asyncHandler(async (req, res) => {
    if (req.user.role !== 'designer') {
      throw new HttpError(403, 'Only the designer who received the feedback can rate it.');
    }
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) throw new HttpError(404, 'Feedback not found.');
    const row = db.prepare('SELECT * FROM feedback WHERE id = ?').get(id);
    if (!row || row.is_hidden) throw new HttpError(404, 'Feedback not found.');
    if (row.designer_id !== req.user.id) {
      throw new HttpError(403, 'Only the designer who received the feedback can rate it.');
    }
    const now = new Date().toISOString();
    db.prepare('UPDATE feedback SET quality_rating = ?, quality_note = ?, rated_at = ? WHERE id = ?').run(
      req.body.rating,
      req.body.note || '',
      now,
      id
    );
    res.json({ feedback: getFeedbackById(id, true) });
  })
);

module.exports = router;
