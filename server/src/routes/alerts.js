const express = require('express');
const { z } = require('zod');
const db = require('../db');
const { validate, asyncHandler, HttpError } = require('../middleware/errors');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

const ALERT_PRESETS = {
  selected: {
    title: 'Your project has been selected',
    message: 'Congratulations! Your project has been selected. Keep an eye on your dashboard for the next steps.',
  },
  enhancement: {
    title: 'Enhancement needed on your project',
    message: 'Your project needs a few enhancements before it is ready. Review the feedback and update your case study.',
  },
  general: {
    title: 'New update from your mentor',
    message: 'You have a new update from your mentor. Check your review requests for details.',
  },
};

const createSchema = z.object({
  studentId: z.coerce
    .number({ invalid_type_error: 'Choose a student.' })
    .int('Choose a student.')
    .positive('Choose a student.'),
  requestId: z
    .union([z.coerce.number().int().positive(), z.null()])
    .optional()
    .transform((v) => v ?? null),
  type: z.enum(['selected', 'enhancement', 'general'], {
    errorMap: () => ({ message: 'Choose whether the project was selected, needs enhancement, or is a general update.' }),
  }),
  title: z.string().trim().max(120, 'Title is too long (120 characters max).').optional(),
  message: z.string().trim().max(1000, 'Message is too long (1,000 characters max).').optional(),
});

const BASE_QUERY = `
  SELECT a.*,
    s.name AS student_name, s.title AS student_title,
    u.name AS sender_name, u.role AS sender_role, u.title AS sender_title,
    r.title AS request_title
  FROM alerts a
  JOIN users s ON s.id = a.student_id
  JOIN users u ON u.id = a.sender_id
  LEFT JOIN review_requests r ON r.id = a.request_id
`;

function serializeAlert(row) {
  if (!row) return null;
  return {
    id: row.id,
    type: row.type,
    title: row.title,
    message: row.message,
    isRead: !!row.is_read,
    createdAt: row.created_at,
    student: { id: row.student_id, name: row.student_name, title: row.student_title || '' },
    sender: { id: row.sender_id, name: row.sender_name, role: row.sender_role, title: row.sender_title || '' },
    request: row.request_id ? { id: row.request_id, title: row.request_title || '' } : null,
  };
}

// GET /api/alerts — students see only their own alerts; mentors see alerts they sent; admins see all
router.get(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const user = req.user;
    let rows;
    if (user.role === 'designer') {
      rows = db.prepare(`${BASE_QUERY} WHERE a.student_id = ? ORDER BY a.created_at DESC, a.id DESC`).all(user.id);
    } else if (user.role === 'mentor') {
      rows = db.prepare(`${BASE_QUERY} WHERE a.sender_id = ? ORDER BY a.created_at DESC, a.id DESC`).all(user.id);
    } else {
      rows = db.prepare(`${BASE_QUERY} ORDER BY a.created_at DESC, a.id DESC`).all();
    }
    const alerts = rows.map(serializeAlert);
    const unread = user.role === 'designer' ? alerts.filter((a) => !a.isRead).length : 0;
    res.json({ alerts, unread });
  })
);

// POST /api/alerts — only mentors and admins can send alerts to students
router.post(
  '/',
  requireAuth,
  requireRole('mentor', 'admin'),
  validate(createSchema),
  asyncHandler(async (req, res) => {
    const sender = req.user;
    const { studentId, requestId, type } = req.body;

    const student = db.prepare("SELECT * FROM users WHERE id = ? AND role = 'designer' AND is_active = 1").get(studentId);
    if (!student) {
      throw new HttpError(422, 'Please fix the highlighted fields and try again.', {
        studentId: 'Choose an active student account.',
      });
    }

    if (requestId) {
      const request = db.prepare('SELECT * FROM review_requests WHERE id = ?').get(requestId);
      if (!request || request.designer_id !== student.id) {
        throw new HttpError(422, 'Please fix the highlighted fields and try again.', {
          requestId: 'That review request does not belong to the selected student.',
        });
      }
      if (sender.role === 'mentor' && request.mentor_id !== sender.id) {
        throw new HttpError(403, 'You can only send alerts about requests assigned to you.');
      }
    } else if (sender.role === 'mentor') {
      const linked = db
        .prepare('SELECT 1 AS ok FROM review_requests WHERE designer_id = ? AND mentor_id = ? LIMIT 1')
        .get(student.id, sender.id);
      if (!linked) {
        throw new HttpError(403, 'You can only send alerts to students who have requested a review from you.');
      }
    }

    const preset = ALERT_PRESETS[type];
    const title = req.body.title && req.body.title.length >= 3 ? req.body.title : preset.title;
    const message = req.body.message && req.body.message.length >= 5 ? req.body.message : preset.message;
    const now = new Date().toISOString();

    const info = db
      .prepare(
        `INSERT INTO alerts (student_id, sender_id, request_id, type, title, message, is_read, created_at)
         VALUES (?, ?, ?, ?, ?, ?, 0, ?)`
      )
      .run(student.id, sender.id, requestId || null, type, title, message, now);

    const row = db.prepare(`${BASE_QUERY} WHERE a.id = ?`).get(Number(info.lastInsertRowid));
    res.status(201).json({ alert: serializeAlert(row) });
  })
);

// POST /api/alerts/read-all — a student marks all of their own alerts as read
router.post(
  '/read-all',
  requireAuth,
  requireRole('designer'),
  asyncHandler(async (req, res) => {
    db.prepare('UPDATE alerts SET is_read = 1 WHERE student_id = ? AND is_read = 0').run(req.user.id);
    res.json({ ok: true });
  })
);

// PATCH /api/alerts/:id/read — a student marks one of their own alerts as read
router.patch(
  '/:id/read',
  requireAuth,
  requireRole('designer'),
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) throw new HttpError(404, 'Alert not found.');
    const alert = db.prepare('SELECT * FROM alerts WHERE id = ?').get(id);
    if (!alert || alert.student_id !== req.user.id) throw new HttpError(404, 'Alert not found.');
    db.prepare('UPDATE alerts SET is_read = 1 WHERE id = ?').run(id);
    const row = db.prepare(`${BASE_QUERY} WHERE a.id = ?`).get(id);
    res.json({ alert: serializeAlert(row) });
  })
);

module.exports = router;
module.exports.ALERT_PRESETS = ALERT_PRESETS;
