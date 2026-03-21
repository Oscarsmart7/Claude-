const request = require('supertest');
const app  = require('../../src/app');
const User = require('../../src/models/user');
const { signToken } = require('../../src/middleware/auth');

beforeEach(() => User._reset());
afterAll(() => User._reset());

const validBody = { name: 'Alice', email: 'alice@example.com', password: 'Secret1!' };

// ---------------------------------------------------------------------------
// POST /api/auth/register
// ---------------------------------------------------------------------------
describe('POST /api/auth/register', () => {
  test('201 with token and user on valid input', async () => {
    const res = await request(app).post('/api/auth/register').send(validBody);
    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe('alice@example.com');
    expect(res.body.user.passwordHash).toBeUndefined();
  });

  test('422 when name is missing', async () => {
    const res = await request(app).post('/api/auth/register').send({ ...validBody, name: '' });
    expect(res.status).toBe(422);
  });

  test('422 when email is invalid', async () => {
    const res = await request(app).post('/api/auth/register').send({ ...validBody, email: 'bad' });
    expect(res.status).toBe(422);
  });

  test('422 when password is too weak', async () => {
    const res = await request(app).post('/api/auth/register').send({ ...validBody, password: 'weak' });
    expect(res.status).toBe(422);
    expect(res.body.errors).toBeDefined();
  });

  test('409 on duplicate email', async () => {
    await request(app).post('/api/auth/register').send(validBody);
    const res = await request(app).post('/api/auth/register').send(validBody);
    expect(res.status).toBe(409);
  });
});

// ---------------------------------------------------------------------------
// POST /api/auth/login
// ---------------------------------------------------------------------------
describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    await request(app).post('/api/auth/register').send(validBody);
  });

  test('200 with token on correct credentials', async () => {
    const res = await request(app).post('/api/auth/login')
      .send({ email: validBody.email, password: validBody.password });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  test('401 on wrong password', async () => {
    const res = await request(app).post('/api/auth/login')
      .send({ email: validBody.email, password: 'WrongPass1!' });
    expect(res.status).toBe(401);
  });

  test('401 for a non-existent email', async () => {
    const res = await request(app).post('/api/auth/login')
      .send({ email: 'nobody@example.com', password: 'Secret1!' });
    expect(res.status).toBe(401);
  });

  test('400 when email field is absent', async () => {
    const res = await request(app).post('/api/auth/login').send({ password: 'Secret1!' });
    expect(res.status).toBe(400);
  });

  test('400 when password field is absent', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: validBody.email });
    expect(res.status).toBe(400);
  });
});

// ---------------------------------------------------------------------------
// GET /api/auth/me
// ---------------------------------------------------------------------------
describe('GET /api/auth/me', () => {
  test('200 with user data for a valid token', async () => {
    const reg = await request(app).post('/api/auth/register').send(validBody);
    const token = reg.body.token;
    const res = await request(app).get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.email).toBe(validBody.email);
    expect(res.body.passwordHash).toBeUndefined();
  });

  test('401 with no Authorization header', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  test('401 with an invalid token', async () => {
    const res = await request(app).get('/api/auth/me')
      .set('Authorization', 'Bearer bad.token');
    expect(res.status).toBe(401);
  });

  test('404 when the user has been deleted after the token was issued', async () => {
    const reg = await request(app).post('/api/auth/register').send(validBody);
    const { id } = reg.body.user;
    User.delete(id);
    const res = await request(app).get('/api/auth/me')
      .set('Authorization', `Bearer ${reg.body.token}`);
    expect(res.status).toBe(404);
  });
});
