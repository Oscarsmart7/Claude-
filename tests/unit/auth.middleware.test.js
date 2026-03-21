const { signToken, verifyToken, requireAuth, requireRole } = require('../../src/middleware/auth');

// ---------------------------------------------------------------------------
// signToken / verifyToken round-trip
// ---------------------------------------------------------------------------
describe('signToken() / verifyToken()', () => {
  test('round-trips a payload correctly', () => {
    const payload = { id: 1, email: 'a@b.com', role: 'user' };
    const token = signToken(payload);
    const decoded = verifyToken(token);
    expect(decoded.id).toBe(1);
    expect(decoded.email).toBe('a@b.com');
    expect(decoded.role).toBe('user');
  });

  test('verifyToken throws on a tampered token', () => {
    const token = signToken({ id: 1 });
    expect(() => verifyToken(token + 'tampered')).toThrow();
  });

  test('verifyToken throws on a completely invalid string', () => {
    expect(() => verifyToken('not.a.token')).toThrow();
  });
});

// ---------------------------------------------------------------------------
// Helper: build minimal mock req / res / next
// ---------------------------------------------------------------------------
function mockRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json   = jest.fn().mockReturnValue(res);
  return res;
}

// ---------------------------------------------------------------------------
// requireAuth
// ---------------------------------------------------------------------------
describe('requireAuth()', () => {
  test('calls next() and sets req.user when token is valid', () => {
    const token = signToken({ id: 7, role: 'user' });
    const req  = { headers: { authorization: `Bearer ${token}` } };
    const res  = mockRes();
    const next = jest.fn();

    requireAuth(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(req.user.id).toBe(7);
  });

  test('returns 401 when Authorization header is missing', () => {
    const req  = { headers: {} };
    const res  = mockRes();
    const next = jest.fn();

    requireAuth(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test('returns 401 when header does not start with "Bearer "', () => {
    const req  = { headers: { authorization: 'Token abc123' } };
    const res  = mockRes();
    const next = jest.fn();

    requireAuth(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test('returns 401 with "Invalid token" for a tampered token', () => {
    const req  = { headers: { authorization: 'Bearer bad.token.here' } };
    const res  = mockRes();
    const next = jest.fn();

    requireAuth(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ error: 'Invalid token' }));
  });

  test('returns 401 with "Token has expired" for an expired token', () => {
    const jwt = require('jsonwebtoken');
    const secret = process.env.JWT_SECRET || 'dev-secret-change-in-production';
    const expired = jwt.sign({ id: 1 }, secret, { expiresIn: -1 });

    const req  = { headers: { authorization: `Bearer ${expired}` } };
    const res  = mockRes();
    const next = jest.fn();

    requireAuth(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ error: 'Token has expired' }));
  });
});

// ---------------------------------------------------------------------------
// requireRole
// ---------------------------------------------------------------------------
describe('requireRole()', () => {
  function reqWithRole(role) {
    return { user: { id: 1, role } };
  }

  test('calls next() when user has the required role', () => {
    const middleware = requireRole('admin');
    const next = jest.fn();
    middleware(reqWithRole('admin'), mockRes(), next);
    expect(next).toHaveBeenCalledTimes(1);
  });

  test('returns 403 when user has a different role', () => {
    const middleware = requireRole('admin');
    const res  = mockRes();
    const next = jest.fn();
    middleware(reqWithRole('user'), res, next);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  test('returns 401 when req.user is not set', () => {
    const middleware = requireRole('admin');
    const res  = mockRes();
    const next = jest.fn();
    middleware({ /* no user */ }, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
  });

  test('accepts multiple allowed roles', () => {
    const middleware = requireRole('admin', 'moderator');
    const next = jest.fn();
    middleware(reqWithRole('moderator'), mockRes(), next);
    expect(next).toHaveBeenCalledTimes(1);
  });
});
