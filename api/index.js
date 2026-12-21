// Vercel serverless entry point for Unified Mentor — Portfolio Review & Creative Mentorship Platform.
// vercel.json rewrites every request here; Express handles /api, /uploads and the built SPA.
//
// On Vercel the project directory is read-only, so config.js / db.js automatically place the
// SQLite database and uploads under /tmp/unified-mentor. Each cold start re-seeds the demo data.
const { seedDatabase } = require('../server/src/seed');

seedDatabase();

const app = require('../server/src/app');

module.exports = app;
