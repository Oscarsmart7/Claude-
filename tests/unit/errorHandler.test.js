const errorHandler = require('../../src/middleware/errorHandler');

function mockReq(overrides = {}) {
  return { method: 'GET', url: '/test', ...overrides };
}

function mockRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json   = jest.fn().mockReturnValue(res);
  return res;
}

describe('errorHandler()', () => {
  test('maps DUPLICATE_EMAIL code to 409', () => {
    const err = Object.assign(new Error('Email already in use'), { code: 'DUPLICATE_EMAIL' });
    const res = mockRes();
    errorHandler(err, mockReq(), res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ error: 'Email already in use' }));
  });

  test('maps NOT_FOUND code to 404', () => {
    const err = Object.assign(new Error('Not found'), { code: 'NOT_FOUND' });
    const res = mockRes();
    errorHandler(err, mockReq(), res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(404);
  });

  test('maps VALIDATION code to 422', () => {
    const err = Object.assign(new Error('Bad input'), { code: 'VALIDATION' });
    const res = mockRes();
    errorHandler(err, mockReq(), res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(422);
  });

  test('maps UNAUTHORISED code to 401', () => {
    const err = Object.assign(new Error('Unauthorized'), { code: 'UNAUTHORISED' });
    const res = mockRes();
    errorHandler(err, mockReq(), res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(401);
  });

  test('maps FORBIDDEN code to 403', () => {
    const err = Object.assign(new Error('Forbidden'), { code: 'FORBIDDEN' });
    const res = mockRes();
    errorHandler(err, mockReq(), res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(403);
  });

  test('falls back to err.status when code is unrecognised', () => {
    const err = Object.assign(new Error('Custom'), { status: 418 });
    const res = mockRes();
    errorHandler(err, mockReq(), res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(418);
  });

  test('returns 500 when no code or status is present', () => {
    const err = new Error('Boom');
    const res = mockRes();
    errorHandler(err, mockReq(), res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('masks 5xx message as "Internal server error"', () => {
    const err = new Error('Secret internals');
    const res = mockRes();
    errorHandler(err, mockReq(), res, jest.fn());
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ error: 'Internal server error' }),
    );
  });

  test('includes errors array in response when err.errors is set', () => {
    const err = Object.assign(new Error('Bad input'), {
      code: 'VALIDATION',
      errors: ['field A is required', 'field B is invalid'],
    });
    const res = mockRes();
    errorHandler(err, mockReq(), res, jest.fn());
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ errors: ['field A is required', 'field B is invalid'] }),
    );
  });
});
