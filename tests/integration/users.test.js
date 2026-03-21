const request = require('supertest');
const app  = require('../../src/app');
const User = require('../../src/models/user');
const { signToken } = require('../../src/middleware/auth');

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
async function createUser(overrides = {}) {
  return User.create({
    name: 'Test User',
    email: `user${Date.now()}@example.com`,
    password: 'Secret1!',
    role: 'user',
    ...overrides,
  });
}

function authHeader(token) {
  return { Authorization: `Bearer ${token}` };
}

beforeEach(() => User._reset());
afterAll(() => User._reset());

// ---------------------------------------------------------------------------
// GET /api/users  (admin only)
// ---------------------------------------------------------------------------
describe('GET /api/users', () => {
  test('admin gets a paginated list', async () => {
    await createUser({ email: 'a@test.com' });
    await createUser({ email: 'b@test.com' });
    const adminToken = signToken({ id: 99, role: 'admin' });

    const res = await request(app)
      .get('/api/users')
      .set(authHeader(adminToken));
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThanOrEqual(2);
    expect(res.body.total).toBeDefined();
  });

  test('non-admin gets 403', async () => {
    const u = await createUser();
    const token = signToken({ id: u.id, role: 'user' });
    const res = await request(app).get('/api/users').set(authHeader(token));
    expect(res.status).toBe(403);
  });

  test('unauthenticated request gets 401', async () => {
    const res = await request(app).get('/api/users');
    expect(res.status).toBe(401);
  });

  test('filters by role query param', async () => {
    await createUser({ email: 'admin1@test.com', role: 'admin' });
    await createUser({ email: 'user1@test.com',  role: 'user'  });
    const adminToken = signToken({ id: 99, role: 'admin' });

    const res = await request(app)
      .get('/api/users?role=admin')
      .set(authHeader(adminToken));
    expect(res.status).toBe(200);
    expect(res.body.data.every(u => u.role === 'admin')).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// GET /api/users/:id
// ---------------------------------------------------------------------------
describe('GET /api/users/:id', () => {
  test('returns the user when found', async () => {
    const u = await createUser({ email: 'found@test.com' });
    const token = signToken({ id: u.id, role: 'user' });
    const res = await request(app)
      .get(`/api/users/${u.id}`)
      .set(authHeader(token));
    expect(res.status).toBe(200);
    expect(res.body.email).toBe('found@test.com');
    expect(res.body.passwordHash).toBeUndefined();
  });

  test('returns 404 for non-existent user', async () => {
    const token = signToken({ id: 1, role: 'user' });
    const res = await request(app)
      .get('/api/users/9999')
      .set(authHeader(token));
    expect(res.status).toBe(404);
  });
});

// ---------------------------------------------------------------------------
// PATCH /api/users/:id
// ---------------------------------------------------------------------------
describe('PATCH /api/users/:id', () => {
  test('user can update their own profile', async () => {
    const u = await createUser({ email: 'self@test.com' });
    const token = signToken({ id: u.id, role: 'user' });
    const res = await request(app)
      .patch(`/api/users/${u.id}`)
      .set(authHeader(token))
      .send({ name: 'Updated Name' });
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Updated Name');
  });

  test('user cannot update another user', async () => {
    const u1 = await createUser({ email: 'u1@test.com' });
    const u2 = await createUser({ email: 'u2@test.com' });
    const token = signToken({ id: u1.id, role: 'user' });
    const res = await request(app)
      .patch(`/api/users/${u2.id}`)
      .set(authHeader(token))
      .send({ name: 'Hacker' });
    expect(res.status).toBe(403);
  });

  test('non-admin user cannot change their own role', async () => {
    const u = await createUser({ email: 'norole@test.com' });
    const token = signToken({ id: u.id, role: 'user' });
    const res = await request(app)
      .patch(`/api/users/${u.id}`)
      .set(authHeader(token))
      .send({ role: 'admin' });
    expect(res.status).toBe(403);
  });

  test('admin can change another user\'s role', async () => {
    const u = await createUser({ email: 'promote@test.com' });
    const adminToken = signToken({ id: 99, role: 'admin' });
    const res = await request(app)
      .patch(`/api/users/${u.id}`)
      .set(authHeader(adminToken))
      .send({ role: 'admin' });
    expect(res.status).toBe(200);
    expect(res.body.role).toBe('admin');
  });

  test('returns 404 when user does not exist', async () => {
    const adminToken = signToken({ id: 99, role: 'admin' });
    const res = await request(app)
      .patch('/api/users/9999')
      .set(authHeader(adminToken))
      .send({ name: 'Ghost' });
    expect(res.status).toBe(404);
  });

  test('returns 409 when updating to a duplicate email', async () => {
    const u1 = await createUser({ email: 'taken@test.com' });
    const u2 = await createUser({ email: 'mine@test.com'  });
    const adminToken = signToken({ id: 99, role: 'admin' });
    const res = await request(app)
      .patch(`/api/users/${u2.id}`)
      .set(authHeader(adminToken))
      .send({ email: 'taken@test.com' });
    expect(res.status).toBe(409);
  });
});

// ---------------------------------------------------------------------------
// DELETE /api/users/:id
// ---------------------------------------------------------------------------
describe('DELETE /api/users/:id', () => {
  test('user can delete their own account', async () => {
    const u = await createUser({ email: 'delete-me@test.com' });
    const token = signToken({ id: u.id, role: 'user' });
    const res = await request(app)
      .delete(`/api/users/${u.id}`)
      .set(authHeader(token));
    expect(res.status).toBe(204);
    expect(User.findById(u.id)).toBeNull();
  });

  test('user cannot delete another user', async () => {
    const u1 = await createUser({ email: 'del1@test.com' });
    const u2 = await createUser({ email: 'del2@test.com' });
    const token = signToken({ id: u1.id, role: 'user' });
    const res = await request(app)
      .delete(`/api/users/${u2.id}`)
      .set(authHeader(token));
    expect(res.status).toBe(403);
  });

  test('admin can delete any user', async () => {
    const u = await createUser({ email: 'victim@test.com' });
    const adminToken = signToken({ id: 99, role: 'admin' });
    const res = await request(app)
      .delete(`/api/users/${u.id}`)
      .set(authHeader(adminToken));
    expect(res.status).toBe(204);
  });

  test('returns 404 when user does not exist', async () => {
    const adminToken = signToken({ id: 99, role: 'admin' });
    const res = await request(app)
      .delete('/api/users/9999')
      .set(authHeader(adminToken));
    expect(res.status).toBe(404);
  });
});
