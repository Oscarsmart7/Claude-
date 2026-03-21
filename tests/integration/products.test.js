const request = require('supertest');
const app     = require('../../src/app');
const Product = require('../../src/models/product');
const User    = require('../../src/models/user');
const { signToken } = require('../../src/middleware/auth');

// Tokens minted directly so we don't need real DB users for admin checks
const adminToken = signToken({ id: 99, email: 'admin@test.com', role: 'admin' });
const userToken  = signToken({ id: 98, email: 'user@test.com',  role: 'user'  });

function authHeader(token) {
  return { Authorization: `Bearer ${token}` };
}

beforeEach(() => {
  Product._reset();
  User._reset();
});

afterAll(() => {
  Product._reset();
  User._reset();
});

// ---------------------------------------------------------------------------
// GET /api/products
// ---------------------------------------------------------------------------
describe('GET /api/products', () => {
  beforeEach(() => {
    Product.create({ name: 'Laptop',  price: 999,  stock: 5,  category: 'electronics' });
    Product.create({ name: 'T-Shirt', price: 19.99, stock: 0,  category: 'clothing'    });
    Product.create({ name: 'Novel',   price: 12.99, stock: 20, category: 'books'       });
  });

  test('returns paginated list of all products', async () => {
    const res = await request(app).get('/api/products');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(3);
    expect(res.body.total).toBe(3);
    expect(res.body.page).toBe(1);
    expect(res.body.totalPages).toBe(1);
  });

  test('filters by category', async () => {
    const res = await request(app).get('/api/products?category=electronics');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].name).toBe('Laptop');
  });

  test('filters to in-stock items only', async () => {
    const res = await request(app).get('/api/products?inStock=true');
    expect(res.status).toBe(200);
    expect(res.body.data.every(p => p.stock > 0)).toBe(true);
    expect(res.body.data).toHaveLength(2);
  });

  test('filters by minPrice', async () => {
    const res = await request(app).get('/api/products?minPrice=20');
    expect(res.status).toBe(200);
    expect(res.body.data.every(p => p.price >= 20)).toBe(true);
  });

  test('filters by maxPrice', async () => {
    const res = await request(app).get('/api/products?maxPrice=15');
    expect(res.status).toBe(200);
    expect(res.body.data.every(p => p.price <= 15)).toBe(true);
  });

  test('returns 400 when limit exceeds 100', async () => {
    const res = await request(app).get('/api/products?limit=101');
    expect(res.status).toBe(400);
  });

  test('paginates correctly', async () => {
    const res = await request(app).get('/api/products?page=1&limit=2');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(2);
    expect(res.body.totalPages).toBe(2);
  });
});

// ---------------------------------------------------------------------------
// GET /api/products/:id
// ---------------------------------------------------------------------------
describe('GET /api/products/:id', () => {
  test('returns the product when it exists', async () => {
    const p = Product.create({ name: 'Gadget', price: 49.99, stock: 3 });
    const res = await request(app).get(`/api/products/${p.id}`);
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Gadget');
  });

  test('returns 404 for a non-existent product', async () => {
    const res = await request(app).get('/api/products/9999');
    expect(res.status).toBe(404);
  });
});

// ---------------------------------------------------------------------------
// POST /api/products
// ---------------------------------------------------------------------------
describe('POST /api/products', () => {
  const body = { name: 'Widget', price: 5.99, stock: 100, category: 'other' };

  test('admin can create a product', async () => {
    const res = await request(app)
      .post('/api/products')
      .set(authHeader(adminToken))
      .send(body);
    expect(res.status).toBe(201);
    expect(res.body.name).toBe('Widget');
    expect(res.body.id).toBeDefined();
  });

  test('non-admin user gets 403', async () => {
    const res = await request(app)
      .post('/api/products')
      .set(authHeader(userToken))
      .send(body);
    expect(res.status).toBe(403);
  });

  test('unauthenticated request gets 401', async () => {
    const res = await request(app).post('/api/products').send(body);
    expect(res.status).toBe(401);
  });

  test('invalid body gets 422', async () => {
    const res = await request(app)
      .post('/api/products')
      .set(authHeader(adminToken))
      .send({ name: 'X', price: -1 }); // fails validation
    expect(res.status).toBe(422);
  });
});

// ---------------------------------------------------------------------------
// PATCH /api/products/:id
// ---------------------------------------------------------------------------
describe('PATCH /api/products/:id', () => {
  test('admin can update a product', async () => {
    const p = Product.create({ name: 'Old', price: 1, stock: 1 });
    const res = await request(app)
      .patch(`/api/products/${p.id}`)
      .set(authHeader(adminToken))
      .send({ name: 'New', price: 2 });
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('New');
    expect(res.body.price).toBe(2);
  });

  test('returns 404 for non-existent product', async () => {
    const res = await request(app)
      .patch('/api/products/9999')
      .set(authHeader(adminToken))
      .send({ name: 'Ghost' });
    expect(res.status).toBe(404);
  });

  test('non-admin gets 403', async () => {
    const p = Product.create({ name: 'Item', price: 5, stock: 1 });
    const res = await request(app)
      .patch(`/api/products/${p.id}`)
      .set(authHeader(userToken))
      .send({ name: 'Nope' });
    expect(res.status).toBe(403);
  });
});

// ---------------------------------------------------------------------------
// DELETE /api/products/:id
// ---------------------------------------------------------------------------
describe('DELETE /api/products/:id', () => {
  test('admin can delete a product', async () => {
    const p = Product.create({ name: 'Bye', price: 1, stock: 0 });
    const res = await request(app)
      .delete(`/api/products/${p.id}`)
      .set(authHeader(adminToken));
    expect(res.status).toBe(204);
    expect(Product.findById(p.id)).toBeNull();
  });

  test('returns 404 for a non-existent product', async () => {
    const res = await request(app)
      .delete('/api/products/9999')
      .set(authHeader(adminToken));
    expect(res.status).toBe(404);
  });

  test('non-admin gets 403', async () => {
    const p = Product.create({ name: 'Safe', price: 1, stock: 0 });
    const res = await request(app)
      .delete(`/api/products/${p.id}`)
      .set(authHeader(userToken));
    expect(res.status).toBe(403);
  });
});

// ---------------------------------------------------------------------------
// POST /api/products/:id/stock
// ---------------------------------------------------------------------------
describe('POST /api/products/:id/stock', () => {
  test('admin can increase stock', async () => {
    const p = Product.create({ name: 'Sock', price: 1, stock: 10 });
    const res = await request(app)
      .post(`/api/products/${p.id}/stock`)
      .set(authHeader(adminToken))
      .send({ delta: 5 });
    expect(res.status).toBe(200);
    expect(res.body.stock).toBe(15);
  });

  test('admin can decrease stock', async () => {
    const p = Product.create({ name: 'Sock', price: 1, stock: 10 });
    const res = await request(app)
      .post(`/api/products/${p.id}/stock`)
      .set(authHeader(adminToken))
      .send({ delta: -3 });
    expect(res.status).toBe(200);
    expect(res.body.stock).toBe(7);
  });

  test('returns 400 when delta would make stock negative', async () => {
    const p = Product.create({ name: 'Sock', price: 1, stock: 2 });
    const res = await request(app)
      .post(`/api/products/${p.id}/stock`)
      .set(authHeader(adminToken))
      .send({ delta: -10 });
    expect(res.status).toBe(400);
  });

  test('returns 400 when delta is not a number', async () => {
    const p = Product.create({ name: 'Sock', price: 1, stock: 5 });
    const res = await request(app)
      .post(`/api/products/${p.id}/stock`)
      .set(authHeader(adminToken))
      .send({ delta: 'many' });
    expect(res.status).toBe(400);
  });

  test('returns 404 for non-existent product', async () => {
    const res = await request(app)
      .post('/api/products/9999/stock')
      .set(authHeader(adminToken))
      .send({ delta: 1 });
    expect(res.status).toBe(404);
  });
});
