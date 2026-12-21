const db = require('./db');

function parseList(value) {
  if (Array.isArray(value)) return value.map((v) => String(v).trim()).filter(Boolean);
  if (typeof value === 'string') {
    return value
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

function uniqueList(value, limit = 12) {
  const seen = new Set();
  const out = [];
  for (const raw of parseList(value)) {
    const clean = raw.replace(/\s+/g, ' ').slice(0, 48);
    const key = clean.toLowerCase();
    if (!clean || seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
    if (out.length >= limit) break;
  }
  return out;
}

function joinList(value, limit = 12) {
  return uniqueList(value, limit).join(', ');
}

function splitList(str) {
  return str ? String(str).split(',').map((s) => s.trim()).filter(Boolean) : [];
}

function toBool(value, fallback = false) {
  if (value === undefined || value === null || value === '') return fallback;
  if (typeof value === 'boolean') return value;
  return ['1', 'true', 'on', 'yes'].includes(String(value).toLowerCase());
}

function serializeUser(row, opts = {}) {
  if (!row) return null;
  const user = {
    id: row.id,
    name: row.name,
    role: row.role,
    title: row.title || '',
    bio: row.bio || '',
    location: row.location || '',
    domain: row.domain || '',
    experienceYears: row.experience_years || 0,
    skills: splitList(row.skills),
    expertise: splitList(row.expertise),
    company: row.company || '',
    availability: row.availability || 'open',
    responseTime: row.response_time || '',
    portfolioUrl: row.portfolio_url || '',
    linkedinUrl: row.linkedin_url || '',
    isActive: !!row.is_active,
    isVerified: !!row.is_verified,
    createdAt: row.created_at,
  };
  if (opts.email || row.role === 'admin') user.email = row.email;
  if (opts.stats) user.stats = opts.stats;
  return user;
}

function publicUser(row, opts = {}) {
  const user = serializeUser(row, opts);
  if (opts.email) user.email = row.email;
  return user;
}

function serializePortfolio(row) {
  if (!row) return null;
  const item = {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    category: row.category,
    description: row.description,
    role: row.role || '',
    tools: splitList(row.tools),
    projectUrl: row.project_url || '',
    year: row.year || '',
    duration: row.duration || '',
    coverUrl: row.image_url || null,
    isPublic: !!row.is_public,
    isFlagged: !!row.is_flagged,
    flagReason: row.flag_reason || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
  if (row.designer_name) {
    item.designer = {
      id: row.user_id,
      name: row.designer_name,
      title: row.designer_title || '',
      location: row.designer_location || '',
    };
  }
  return item;
}

function getMentorStats(mentorId) {
  const row = db
    .prepare(
      `SELECT
       (SELECT COUNT(*) FROM feedback f WHERE f.mentor_id = ? AND f.is_hidden = 0) AS completed_reviews,
       (SELECT ROUND(AVG(f.quality_rating), 2) FROM feedback f WHERE f.mentor_id = ? AND f.quality_rating IS NOT NULL AND f.is_hidden = 0) AS avg_quality,
       (SELECT ROUND(AVG(f.overall_rating), 2) FROM feedback f WHERE f.mentor_id = ? AND f.is_hidden = 0) AS avg_score,
       (SELECT COUNT(*) FROM review_requests r WHERE r.mentor_id = ? AND r.status IN ('pending','accepted')) AS active_requests`
    )
    .get(mentorId, mentorId, mentorId, mentorId);
  return {
    completedReviews: row?.completed_reviews || 0,
    avgQuality: row?.avg_quality ?? null,
    avgPortfolioScore: row?.avg_score ?? null,
    activeRequests: row?.active_requests || 0,
  };
}

module.exports = {
  parseList,
  uniqueList,
  joinList,
  splitList,
  toBool,
  serializeUser,
  publicUser,
  serializePortfolio,
  getMentorStats,
};
