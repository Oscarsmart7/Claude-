const request = require('supertest');
const app = require('../../src/app');
const User = require('../../src/models/user');

beforeEach(() => User._reset());
afterAll(() => User._reset());

describe('POST /api/auth/register', () => {
  const validBody = { name: 'Alice', email: 'alice@example.com', password: 'Secret1!' };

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

  // Missing: 409 on duplicate email
  // Missing: 422 on weak password (each individual rule)
});

describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    await request(app).post('/api/auth/register')
      .send({ name: 'Bob', email: 'bob@example.com', password: 'Secret1!' });
  });

  test('200 with token on correct credentials', async () => {
    const res = await request(app).post('/api/auth/login')
      .send({ email: 'bob@example.com', password: 'Secret1!' });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  test('401 on wrong password', async () => {
    const res = await request(app).post('/api/auth/login')
      .send({ email: 'bob@example.com', password: 'WrongPass1!' });
    expect(res.status).toBe(401);
  });

  // Missing: 400 when email or password field is absent
  // Missing: 401 for non-existent email
  // Missing: GET /api/auth/me - success path
  // Missing: GET /api/auth/me - no token / expired token
});
