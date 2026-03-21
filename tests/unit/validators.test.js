const {
  validateEmail,
  validatePassword,
  validateProduct,
  validatePaginationParams,
} = require('../../src/utils/validators');

// ---------------------------------------------------------------------------
// validateEmail
// ---------------------------------------------------------------------------
describe('validateEmail()', () => {
  test('accepts a valid email', () => {
    expect(validateEmail('user@example.com')).toEqual({ valid: true });
  });

  test('rejects an empty string', () => {
    const r = validateEmail('');
    expect(r.valid).toBe(false);
    expect(r.error).toMatch(/required/i);
  });

  test('rejects an email without @', () => {
    const r = validateEmail('notanemail');
    expect(r.valid).toBe(false);
    expect(r.error).toMatch(/invalid/i);
  });

  test('rejects null input', () => {
    const r = validateEmail(null);
    expect(r.valid).toBe(false);
    expect(r.error).toMatch(/required/i);
  });

  test('rejects numeric input', () => {
    const r = validateEmail(42);
    expect(r.valid).toBe(false);
  });

  test('accepts email with leading/trailing spaces (trims before validation)', () => {
    // Our validator trims, so spaces alone should not invalidate a good email
    const r = validateEmail('  user@example.com  ');
    expect(r.valid).toBe(true);
  });

  test('rejects email with multiple @ signs', () => {
    const r = validateEmail('a@@b.com');
    expect(r.valid).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// validatePassword
// ---------------------------------------------------------------------------
describe('validatePassword()', () => {
  test('accepts a strong password', () => {
    const r = validatePassword('Str0ng!Pass');
    expect(r.valid).toBe(true);
    expect(r.errors).toHaveLength(0);
  });

  test('rejects a too-short password', () => {
    const r = validatePassword('Ab1!');
    expect(r.valid).toBe(false);
    expect(r.errors).toContainEqual(expect.stringMatching(/at least 8/i));
  });

  test('rejects a password with no uppercase', () => {
    const r = validatePassword('str0ng!pass');
    expect(r.valid).toBe(false);
    expect(r.errors.some(e => /uppercase/i.test(e))).toBe(true);
  });

  test('rejects a password with no digit', () => {
    const r = validatePassword('Stronggg!');
    expect(r.valid).toBe(false);
    expect(r.errors.some(e => /digit/i.test(e))).toBe(true);
  });

  test('rejects a password with no special character', () => {
    const r = validatePassword('Str0ngPass');
    expect(r.valid).toBe(false);
    expect(r.errors.some(e => /special/i.test(e))).toBe(true);
  });

  test('rejects non-string input', () => {
    const r = validatePassword(12345678);
    expect(r.valid).toBe(false);
    expect(r.errors).toContainEqual(expect.stringMatching(/string/i));
  });

  test('returns all errors when all rules are violated', () => {
    const r = validatePassword('bad');
    expect(r.valid).toBe(false);
    expect(r.errors.length).toBeGreaterThanOrEqual(3);
  });
});

// ---------------------------------------------------------------------------
// validateProduct
// ---------------------------------------------------------------------------
describe('validateProduct()', () => {
  const valid = { name: 'Widget', price: 9.99, stock: 10, category: 'electronics' };

  test('accepts valid product data', () => {
    const r = validateProduct(valid);
    expect(r.valid).toBe(true);
    expect(r.errors).toHaveLength(0);
  });

  test('rejects name shorter than 2 characters', () => {
    const r = validateProduct({ ...valid, name: 'A' });
    expect(r.valid).toBe(false);
    expect(r.errors.some(e => /name/i.test(e))).toBe(true);
  });

  test('rejects missing name', () => {
    const r = validateProduct({ ...valid, name: undefined });
    expect(r.valid).toBe(false);
  });

  test('rejects negative price', () => {
    const r = validateProduct({ ...valid, price: -1 });
    expect(r.valid).toBe(false);
    expect(r.errors.some(e => /price/i.test(e))).toBe(true);
  });

  test('rejects non-numeric price', () => {
    const r = validateProduct({ ...valid, price: 'free' });
    expect(r.valid).toBe(false);
  });

  test('accepts price of 0 (free product)', () => {
    const r = validateProduct({ ...valid, price: 0 });
    expect(r.valid).toBe(true);
  });

  test('rejects fractional stock', () => {
    const r = validateProduct({ ...valid, stock: 1.5 });
    expect(r.valid).toBe(false);
    expect(r.errors.some(e => /stock/i.test(e))).toBe(true);
  });

  test('rejects negative stock', () => {
    const r = validateProduct({ ...valid, stock: -3 });
    expect(r.valid).toBe(false);
  });

  test('allows undefined stock (optional field)', () => {
    const { stock, ...noStock } = valid;
    const r = validateProduct(noStock);
    expect(r.valid).toBe(true);
  });

  test('rejects an invalid category', () => {
    const r = validateProduct({ ...valid, category: 'weapons' });
    expect(r.valid).toBe(false);
    expect(r.errors.some(e => /category/i.test(e))).toBe(true);
  });

  test('allows undefined category (optional field)', () => {
    const { category, ...noCat } = valid;
    const r = validateProduct(noCat);
    expect(r.valid).toBe(true);
  });

  test('returns multiple errors when multiple fields are invalid', () => {
    const r = validateProduct({ name: 'X', price: -1, stock: -1, category: 'bad' });
    expect(r.valid).toBe(false);
    expect(r.errors.length).toBeGreaterThanOrEqual(3);
  });
});

// ---------------------------------------------------------------------------
// validatePaginationParams
// ---------------------------------------------------------------------------
describe('validatePaginationParams()', () => {
  test('returns parsed page and limit for valid query', () => {
    const r = validatePaginationParams({ page: '2', limit: '5' });
    expect(r).toEqual({ valid: true, page: 2, limit: 5 });
  });

  test('defaults to page=1, limit=10 when params are missing', () => {
    const r = validatePaginationParams({});
    expect(r).toEqual({ valid: true, page: 1, limit: 10 });
  });

  test('defaults page to 1 when value is less than 1', () => {
    const r = validatePaginationParams({ page: '0', limit: '5' });
    expect(r.page).toBe(1);
  });

  test('defaults limit to 10 when value is less than 1', () => {
    const r = validatePaginationParams({ page: '1', limit: '0' });
    expect(r.limit).toBe(10);
  });

  test('rejects limit > 100', () => {
    const r = validatePaginationParams({ page: '1', limit: '101' });
    expect(r.valid).toBe(false);
    expect(r.error).toMatch(/100/);
  });

  test('handles non-numeric strings gracefully', () => {
    const r = validatePaginationParams({ page: 'abc', limit: 'xyz' });
    expect(r.valid).toBe(true);
    expect(r.page).toBe(1);
    expect(r.limit).toBe(10);
  });

  test('accepts limit exactly equal to 100', () => {
    const r = validatePaginationParams({ page: '1', limit: '100' });
    expect(r.valid).toBe(true);
    expect(r.limit).toBe(100);
  });
});
