/**
 * JWT authentication middleware.
 */

const jwt = require('jsonwebtoken');

const SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-production';
const EXPIRY = process.env.JWT_EXPIRY || '1h';

/**
 * Signs a JWT payload.
 */
function signToken(payload) {
  return jwt.sign(payload, SECRET, { expiresIn: EXPIRY });
}

/**
 * Verifies a JWT string; throws on invalid/expired.
 */
function verifyToken(token) {
  return jwt.verify(token, SECRET);
}

/**
 * Express middleware: requires a valid Bearer token.
 * Attaches the decoded payload to req.user.
 */
function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing or malformed Authorization header' });
  }

  const token = header.slice(7);
  try {
    req.user = verifyToken(token);
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token has expired' });
    }
    return res.status(401).json({ error: 'Invalid token' });
  }
}

/**
 * Express middleware: requires the authenticated user to have a specific role.
 */
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Not authenticated' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
}

module.exports = { signToken, verifyToken, requireAuth, requireRole };
