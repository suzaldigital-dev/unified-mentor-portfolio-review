const db = require('../db');
const { publicUser, getMentorStats, splitList } = require('../helpers');

function getMentorList() {
  const rows = db.prepare("SELECT * FROM users WHERE role = 'mentor' AND is_active = 1 ORDER BY id").all();
  return rows.map((row) => {
    const stats = getMentorStats(row.id);
    return publicUser(row, { stats });
  });
}

function getMentorProfile(id) {
  const row = db.prepare("SELECT * FROM users WHERE id = ? AND role = 'mentor' AND is_active = 1").get(id);
  if (!row) return null;
  const stats = getMentorStats(row.id);
  const reviewsGiven = db
    .prepare(
      `SELECT f.id, f.overall_rating, f.quality_rating, f.created_at, r.title AS request_title, u.name AS designer_name
       FROM feedback f
       JOIN review_requests r ON r.id = f.request_id
       JOIN users u ON u.id = f.designer_id
       WHERE f.mentor_id = ? AND f.is_hidden = 0
       ORDER BY f.created_at DESC
       LIMIT 6`
    )
    .all(row.id)
    .map((f) => ({
      id: f.id,
      requestTitle: f.request_title,
      designerName: f.designer_name,
      overallRating: f.overall_rating,
      qualityRating: f.quality_rating,
      createdAt: f.created_at,
    }));
  return { ...publicUser(row, { stats }), reviewsGiven };
}

function filterAndSortMentors(mentors, { search = '', expertise = '', availability = '', sort = 'rating' } = {}) {
  const searchTerm = String(search).trim().toLowerCase();
  const wanted = splitList(expertise).map((e) => e.toLowerCase());
  let list = mentors.filter((m) => {
    if (searchTerm) {
      const haystack = [m.name, m.title, m.company, m.location, m.bio, ...m.expertise, ...m.skills]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(searchTerm)) return false;
    }
    if (wanted.length) {
      const areas = [...m.expertise, ...m.skills].map((e) => e.toLowerCase());
      const matches = wanted.some((w) => areas.some((a) => a.includes(w) || w.includes(a)));
      if (!matches) return false;
    }
    if (availability && availability !== 'all' && m.availability !== availability) return false;
    return true;
  });

  const byRating = (a, b) => (b.stats.avgQuality ?? -1) - (a.stats.avgQuality ?? -1) || b.stats.completedReviews - a.stats.completedReviews;
  if (sort === 'reviews') list = list.sort((a, b) => b.stats.completedReviews - a.stats.completedReviews || byRating(a, b));
  else if (sort === 'experience') list = list.sort((a, b) => b.experienceYears - a.experienceYears || byRating(a, b));
  else if (sort === 'name') list = list.sort((a, b) => a.name.localeCompare(b.name));
  else list = list.sort(byRating);
  return list;
}

module.exports = { getMentorList, getMentorProfile, filterAndSortMentors };
