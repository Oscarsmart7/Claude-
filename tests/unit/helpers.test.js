const {
  paginate,
  deepClone,
  throttle,
  formatCurrency,
  generateToken,
  safeJsonParse,
  flattenObject,
} = require('../../src/utils/helpers');

// ---------------------------------------------------------------------------
// paginate
// ---------------------------------------------------------------------------
describe('paginate()', () => {
  const items = Array.from({ length: 25 }, (_, i) => i + 1);

  test('returns first page with correct data', () => {
    const result = paginate(items, 1, 10);
    expect(result.data).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(result.total).toBe(25);
    expect(result.page).toBe(1);
    expect(result.totalPages).toBe(3);
  });

  test('returns last page (partial)', () => {
    const result = paginate(items, 3, 10);
    expect(result.data).toEqual([21, 22, 23, 24, 25]);
  });

  test('handles an empty array', () => {
    const result = paginate([], 1, 10);
    expect(result.data).toEqual([]);
    expect(result.total).toBe(0);
    expect(result.totalPages).toBe(0);
  });

  test('uses default page=1 and limit=10', () => {
    const result = paginate(items);
    expect(result.page).toBe(1);
    expect(result.data).toHaveLength(10);
  });

  test('throws TypeError when items is not an array', () => {
    expect(() => paginate('not-array')).toThrow(TypeError);
  });

  test('throws RangeError when page < 1', () => {
    expect(() => paginate(items, 0)).toThrow(RangeError);
  });

  test('throws RangeError when limit < 1', () => {
    expect(() => paginate(items, 1, 0)).toThrow(RangeError);
  });

  test('returns empty data array for a page beyond totalPages', () => {
    const result = paginate(items, 99, 10);
    expect(result.data).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// deepClone
// ---------------------------------------------------------------------------
describe('deepClone()', () => {
  test('clones a nested object', () => {
    const obj = { a: { b: { c: 42 } }, d: [1, 2, 3] };
    const clone = deepClone(obj);
    expect(clone).toEqual(obj);
    expect(clone).not.toBe(obj);
    expect(clone.a).not.toBe(obj.a);
  });

  test('returns primitives unchanged', () => {
    expect(deepClone(42)).toBe(42);
    expect(deepClone('hello')).toBe('hello');
    expect(deepClone(null)).toBeNull();
  });

  test('clones a Date object as a new Date', () => {
    const d = new Date('2024-01-01');
    const clone = deepClone(d);
    expect(clone).toEqual(d);
    expect(clone).not.toBe(d);
    expect(clone instanceof Date).toBe(true);
  });

  test('clones a top-level array', () => {
    const arr = [1, [2, 3], { x: 4 }];
    const clone = deepClone(arr);
    expect(clone).toEqual(arr);
    expect(clone).not.toBe(arr);
    expect(clone[1]).not.toBe(arr[1]);
  });

  test('mutations to the clone do not affect the original', () => {
    const obj = { nested: { val: 1 } };
    const clone = deepClone(obj);
    clone.nested.val = 99;
    expect(obj.nested.val).toBe(1);
  });
});

// ---------------------------------------------------------------------------
// throttle
// ---------------------------------------------------------------------------
describe('throttle()', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  test('calls the function on the first invocation', () => {
    const fn = jest.fn(() => 'result');
    const throttled = throttle(fn, 100);
    expect(throttled()).toBe('result');
    expect(fn).toHaveBeenCalledTimes(1);
  });

  test('suppresses a second call within the wait window', () => {
    const fn = jest.fn();
    const throttled = throttle(fn, 100);
    throttled();
    jest.advanceTimersByTime(50);
    throttled();
    expect(fn).toHaveBeenCalledTimes(1);
  });

  test('allows a second call after the wait window has elapsed', () => {
    const fn = jest.fn();
    const throttled = throttle(fn, 100);
    throttled();
    jest.advanceTimersByTime(150);
    throttled();
    expect(fn).toHaveBeenCalledTimes(2);
  });

  test('passes arguments through to the wrapped function', () => {
    const fn = jest.fn();
    const throttled = throttle(fn, 100);
    throttled('a', 'b');
    expect(fn).toHaveBeenCalledWith('a', 'b');
  });
});

// ---------------------------------------------------------------------------
// formatCurrency
// ---------------------------------------------------------------------------
describe('formatCurrency()', () => {
  test('formats a USD amount with default options', () => {
    expect(formatCurrency(9.99)).toBe('$9.99');
  });

  test('formats zero as $0.00', () => {
    expect(formatCurrency(0)).toBe('$0.00');
  });

  test('formats a non-USD currency', () => {
    const result = formatCurrency(10, 'EUR', 'de-DE');
    expect(result).toMatch(/10/);
    expect(result).toMatch(/€|EUR/);
  });

  test('throws TypeError for NaN', () => {
    expect(() => formatCurrency(NaN)).toThrow(TypeError);
  });

  test('throws TypeError for a non-number', () => {
    expect(() => formatCurrency('ten')).toThrow(TypeError);
  });
});

// ---------------------------------------------------------------------------
// generateToken
// ---------------------------------------------------------------------------
describe('generateToken()', () => {
  test('returns a string of the requested length', () => {
    expect(generateToken(16)).toHaveLength(16);
  });

  test('defaults to length 32', () => {
    expect(generateToken()).toHaveLength(32);
  });

  test('contains only alphanumeric characters', () => {
    const token = generateToken(128);
    expect(/^[A-Za-z0-9]+$/.test(token)).toBe(true);
  });

  test('two consecutive calls produce different tokens', () => {
    expect(generateToken()).not.toBe(generateToken());
  });
});

// ---------------------------------------------------------------------------
// safeJsonParse
// ---------------------------------------------------------------------------
describe('safeJsonParse()', () => {
  test('parses valid JSON object', () => {
    expect(safeJsonParse('{"x":1}')).toEqual({ x: 1 });
  });

  test('parses valid JSON array', () => {
    expect(safeJsonParse('[1,2,3]')).toEqual([1, 2, 3]);
  });

  test('parses JSON primitives (number)', () => {
    expect(safeJsonParse('42')).toBe(42);
  });

  test('parses JSON boolean', () => {
    expect(safeJsonParse('true')).toBe(true);
  });

  test('returns null for invalid JSON by default', () => {
    expect(safeJsonParse('bad json')).toBeNull();
  });

  test('returns the custom defaultValue on parse failure', () => {
    expect(safeJsonParse('!!!', 'fallback')).toBe('fallback');
  });
});

// ---------------------------------------------------------------------------
// flattenObject
// ---------------------------------------------------------------------------
describe('flattenObject()', () => {
  test('flattens a shallow object unchanged', () => {
    expect(flattenObject({ a: 1, b: 2 })).toEqual({ a: 1, b: 2 });
  });

  test('flattens a deeply nested object using dot notation', () => {
    const result = flattenObject({ a: { b: { c: 42 } } });
    expect(result).toEqual({ 'a.b.c': 42 });
  });

  test('does not flatten array values', () => {
    const result = flattenObject({ list: [1, 2, 3] });
    expect(result).toEqual({ list: [1, 2, 3] });
  });

  test('handles mixed nested and flat fields', () => {
    const result = flattenObject({ x: 1, y: { z: 2 } });
    expect(result).toEqual({ x: 1, 'y.z': 2 });
  });

  test('handles null values at leaves', () => {
    const result = flattenObject({ a: { b: null } });
    expect(result).toEqual({ 'a.b': null });
  });
});
