const path = require('node:path');
const crypto = require('node:crypto');
const fs = require('node:fs');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const isProd = process.env.NODE_ENV === 'production';
const isTest = process.env.NODE_ENV === 'test';
const isVercel = Boolean(process.env.VERCEL);

let jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret) {
  if (isProd) {
    jwtSecret = crypto.randomBytes(48).toString('hex');
    console.warn('[warn] JWT_SECRET is not set. A random secret was generated, so sessions reset when the server restarts.');
  } else {
    jwtSecret = 'dev-only-secret-unified-mentor-change-me';
  }
}

// Vercel functions have a read-only project directory; only /tmp is writable at runtime.
const uploadsDir =
  process.env.UPLOADS_DIR || (isVercel ? path.join('/tmp', 'unified-mentor', 'uploads') : path.join(__dirname, '..', 'uploads'));
fs.mkdirSync(uploadsDir, { recursive: true });

const clientDist = path.join(__dirname, '..', '..', 'client', 'dist');

module.exports = {
  isProd,
  isTest,
  isVercel,
  jwtSecret,
  uploadsDir,
  clientDist,
  cookieName: 'um_session',
  port: Number(process.env.PORT) || 5000,
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
};
