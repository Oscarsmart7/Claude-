const Product = require('../../src/models/product');

beforeEach(() => Product._reset());

// ---------------------------------------------------------------------------
// create / findById / findAll / delete
// ---------------------------------------------------------------------------
describe('Product.create()', () => {
  test('creates and returns a product with an auto-incremented id', () => {
    const p = Product.create({ name: 'Widget', price: 9.99, stock: 5, category: 'other' });
    expect(p.id).toBe(1);
    expect(p.name).toBe('Widget');
    expect(p.price).toBe(9.99);
    expect(p.stock).toBe(5);
    expect(p.category).toBe('other');
  });

  test('trims whitespace from name', () => {
    const p = Product.create({ name: '  Gadget  ', price: 1 });
    expect(p.name).toBe('Gadget');
  });

  test('defaults stock to 0 when not supplied', () => {
    const p = Product.create({ name: 'NoStock', price: 5 });
    expect(p.stock).toBe(0);
  });

  test('defaults category to "other" when not supplied', () => {
    const p = Product.create({ name: 'NoCat', price: 5 });
    expect(p.category).toBe('other');
  });

  test('assigns incrementing ids across multiple products', () => {
    const a = Product.create({ name: 'A', price: 1 });
    const b = Product.create({ name: 'B', price: 2 });
    expect(b.id).toBe(a.id + 1);
  });
});

describe('Product.findById()', () => {
  test('returns the product when it exists', () => {
    const p = Product.create({ name: 'X', price: 1 });
    expect(Product.findById(p.id)).toBe(p);
  });

  test('returns null for an unknown id', () => {
    expect(Product.findById(9999)).toBeNull();
  });

  test('coerces string ids to numbers', () => {
    const p = Product.create({ name: 'Y', price: 1 });
    expect(Product.findById(String(p.id))).toBe(p);
  });
});

describe('Product.findAll()', () => {
  beforeEach(() => {
    Product.create({ name: 'Laptop',  price: 999,  stock: 3,  category: 'electronics' });
    Product.create({ name: 'T-Shirt', price: 19.99, stock: 0,  category: 'clothing'    });
    Product.create({ name: 'Novel',   price: 12.99, stock: 10, category: 'books'       });
  });

  test('returns all products with no filters', () => {
    expect(Product.findAll()).toHaveLength(3);
  });

  test('filters by category', () => {
    const result = Product.findAll({ category: 'electronics' });
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Laptop');
  });

  test('filters by minPrice', () => {
    const result = Product.findAll({ minPrice: 100 });
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Laptop');
  });

  test('filters by maxPrice', () => {
    const result = Product.findAll({ maxPrice: 15 });
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Novel');
  });

  test('filters to in-stock items only', () => {
    const result = Product.findAll({ inStock: true });
    expect(result).toHaveLength(2);
    expect(result.every(p => p.stock > 0)).toBe(true);
  });

  test('combines multiple filters', () => {
    const result = Product.findAll({ inStock: true, maxPrice: 20 });
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Novel');
  });
});

describe('Product.update()', () => {
  test('updates name, price, stock, and category', () => {
    const p = Product.create({ name: 'Old', price: 1, stock: 1, category: 'other' });
    const updated = Product.update(p.id, { name: 'New', price: 2, stock: 5, category: 'books' });
    expect(updated.name).toBe('New');
    expect(updated.price).toBe(2);
    expect(updated.stock).toBe(5);
    expect(updated.category).toBe('books');
  });

  test('returns null for a non-existent id', () => {
    expect(Product.update(9999, { name: 'Ghost' })).toBeNull();
  });

  test('partial update does not overwrite other fields', () => {
    const p = Product.create({ name: 'Keep', price: 5, stock: 2 });
    Product.update(p.id, { price: 10 });
    expect(p.name).toBe('Keep');
    expect(p.stock).toBe(2);
  });
});

describe('Product.delete()', () => {
  test('returns true and removes the product', () => {
    const p = Product.create({ name: 'Del', price: 1 });
    expect(Product.delete(p.id)).toBe(true);
    expect(Product.findById(p.id)).toBeNull();
  });

  test('returns false for a non-existent id', () => {
    expect(Product.delete(9999)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// instance methods
// ---------------------------------------------------------------------------
describe('product.adjustStock()', () => {
  test('increases stock by a positive delta', () => {
    const p = Product.create({ name: 'S', price: 1, stock: 10 });
    p.adjustStock(5);
    expect(p.stock).toBe(15);
  });

  test('decreases stock by a negative delta', () => {
    const p = Product.create({ name: 'S', price: 1, stock: 10 });
    p.adjustStock(-3);
    expect(p.stock).toBe(7);
  });

  test('returns the product instance (chainable)', () => {
    const p = Product.create({ name: 'S', price: 1, stock: 5 });
    expect(p.adjustStock(1)).toBe(p);
  });

  test('throws RangeError when resulting stock would be negative', () => {
    const p = Product.create({ name: 'S', price: 1, stock: 2 });
    expect(() => p.adjustStock(-10)).toThrow(RangeError);
  });

  test('allows delta that brings stock exactly to 0', () => {
    const p = Product.create({ name: 'S', price: 1, stock: 5 });
    p.adjustStock(-5);
    expect(p.stock).toBe(0);
  });
});

describe('product.applyDiscount()', () => {
  test('reduces price by the given percentage', () => {
    const p = Product.create({ name: 'D', price: 100 });
    p.applyDiscount(10);
    expect(p.price).toBe(90);
  });

  test('rounds to 2 decimal places', () => {
    const p = Product.create({ name: 'D', price: 9.99 });
    p.applyDiscount(10);
    expect(p.price).toBe(8.99);  // 9.99 * 0.9 = 8.991 → 8.99
  });

  test('0% discount leaves price unchanged', () => {
    const p = Product.create({ name: 'D', price: 50 });
    p.applyDiscount(0);
    expect(p.price).toBe(50);
  });

  test('100% discount sets price to 0', () => {
    const p = Product.create({ name: 'D', price: 50 });
    p.applyDiscount(100);
    expect(p.price).toBe(0);
  });

  test('throws RangeError for discount below 0', () => {
    const p = Product.create({ name: 'D', price: 50 });
    expect(() => p.applyDiscount(-1)).toThrow(RangeError);
  });

  test('throws RangeError for discount above 100', () => {
    const p = Product.create({ name: 'D', price: 50 });
    expect(() => p.applyDiscount(101)).toThrow(RangeError);
  });

  test('returns the product instance (chainable)', () => {
    const p = Product.create({ name: 'D', price: 50 });
    expect(p.applyDiscount(10)).toBe(p);
  });
});
