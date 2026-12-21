const express = require('express');
const db = require('../db');
const { serializePortfolio } = require('../helpers');
const { getMentorList } = require('../services/directory');

const router = express.Router();

// GET /api/public/discover — public landing page content
router.get('/discover', (req, res) => {
  const stats = {
    designers: db.prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'designer' AND is_active = 1").get().c,
    mentors: db.prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'mentor' AND is_active = 1").get().c,
    reviewsCompleted: db.prepare('SELECT COUNT(*) AS c FROM feedback WHERE is_hidden = 0').get().c,
    portfolios: db.prepare('SELECT COUNT(*) AS c FROM portfolio_items WHERE is_public = 1 AND is_flagged = 0').get().c,
  };

  const mentors = getMentorList()
    .sort(
      (a, b) =>
        (b.stats.avgQuality ?? -1) - (a.stats.avgQuality ?? -1) || b.stats.completedReviews - a.stats.completedReviews
    )
    .slice(0, 3)
    .map((m) => {
      const { ...rest } = m;
      return rest;
    });

  const portfolios = db
    .prepare(
      `SELECT p.*, u.name AS designer_name, u.title AS designer_title, u.location AS designer_location
       FROM portfolio_items p
       JOIN users u ON u.id = p.user_id
       WHERE p.is_public = 1 AND p.is_flagged = 0 AND u.is_active = 1 AND u.role = 'designer'
       ORDER BY p.id ASC
       LIMIT 6`
    )
    .all()
    .map(serializePortfolio);

  res.json({ stats, featuredMentors: mentors, featuredPortfolios: portfolios });
});

module.exports = router;
