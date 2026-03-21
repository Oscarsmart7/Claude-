const { paginate, deepClone, safeJsonParse } = require('../../src/utils/helpers');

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

  test('throws TypeError when items is not an array', () => {
    expect(() => paginate('not-array')).toThrow(TypeError);
  });

  // Missing: page < 1 throws RangeError
  // Missing: limit < 1 throws RangeError
  // Missing: empty array
  // Missing: default page/limit values
});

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

  // Missing: Date objects
  // Missing: arrays at top level
  // Missing: deeply nested arrays-within-objects
});

describe('safeJsonParse()', () => {
  test('parses valid JSON', () => {
    expect(safeJsonParse('{"x":1}')).toEqual({ x: 1 });
  });

  test('returns null for invalid JSON by default', () => {
    expect(safeJsonParse('bad json')).toBeNull();
  });

  // Missing: custom defaultValue
  // Missing: parsing JSON arrays
  // Missing: parsing JSON primitives (numbers, booleans)
});
