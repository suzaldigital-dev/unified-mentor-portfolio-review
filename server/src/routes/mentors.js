const express = require('express');
const { getMentorList, getMentorProfile, filterAndSortMentors } = require('../services/directory');

const router = express.Router();

// GET /api/mentors?search=&expertise=&availability=&sort=
router.get('/', (req, res) => {
  const { search, expertise, availability, sort } = req.query;
  const mentors = filterAndSortMentors(getMentorList(), {
    search: typeof search === 'string' ? search.slice(0, 80) : '',
    expertise: typeof expertise === 'string' ? expertise.slice(0, 200) : '',
    availability: typeof availability === 'string' ? availability.slice(0, 20) : '',
    sort: typeof sort === 'string' ? sort.slice(0, 20) : 'rating',
  });
  res.json({ mentors });
});

router.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(404).json({ error: 'Mentor not found.' });
  const mentor = getMentorProfile(id);
  if (!mentor) return res.status(404).json({ error: 'Mentor not found.' });
  return res.json({ mentor });
});

module.exports = router;
