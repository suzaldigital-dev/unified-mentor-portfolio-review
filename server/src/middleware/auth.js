const jwt = require('jsonwebtoken');
const { jwtSecret, cookieName, isProd } = require('../config');
const db = require('../db');

const COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

function cookieOptions() {
  const secure = process.env.COOKIE_SECURE === 'true' || (isProd && process.env.COOKIE_SECURE !== 'false');
  return { httpOnly: true, sameSite: 'lax', secure, path: '/', maxAge: COOKIE_MAX_AGE };
}

function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, jwtSecret, { expiresIn: '7d' });
}

function setSessionCookie(res, token) {
  res.cookie(cookieName, token, cookieOptions());
}

function clearSessionCookie(res) {
  const { maxAge, ...opts } = cookieOptions();
  res.clearCookie(cookieName, opts);
}

function requireAuth(req, res, next) {
  let token = req.cookies?.[cookieName];
  if (!token) {
    const header = req.headers.authorization;
    if (header && header.startsWith('Bearer ')) token = header.slice(7);
  }
  if (!token) return res.status(401).json({ error: 'Please sign in to continue.' });

  try {
    const payload = jwt.verify(token, jwtSecret);
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(payload.sub);
    if (!user) {
      clearSessionCookie(res);
      return res.status(401).json({ error: 'Your session is no longer valid. Please sign in again.' });
    }
    if (!user.is_active) {
      return res.status(403).json({ error: 'This account has been suspended. Please contact the admin.' });
    }
    req.user = user;
    return next();
  } catch {
    clearSessionCookie(res);
    return res.status(401).json({ error: 'Your session has expired. Please sign in again.' });
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Please sign in to continue.' });
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'You do not have permission to perform this action.' });
    }
    return next();
  };
}

module.exports = {
  signToken,
  setSessionCookie,
  clearSessionCookie,
  requireAuth,
  requireRole,
};
