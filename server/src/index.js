const db = require('./db');
const app = require('./app');
const { port } = require('./config');
const { seedDatabase } = require('./seed');

const userCount = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
if (userCount === 0) {
  seedDatabase();
  console.log('[seed] Empty database detected — seeded demo data and portfolio artwork.');
}

app.listen(port, () => {
  console.log(`[server] Portfolio Review API running at http://localhost:${port}`);
});
