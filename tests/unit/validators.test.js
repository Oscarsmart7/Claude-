const { validateEmail, validatePassword } = require('../../src/utils/validators');

// NOTE: validateProduct and validatePaginationParams are NOT tested here.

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
  });

  // Missing: non-string input (e.g. null, number)
  // Missing: email with leading/trailing spaces
  // Missing: email with multiple @ signs
});

describe('validatePassword()', () => {
  test('accepts a strong password', () => {
    const r = validatePassword('Str0ng!Pass');
    expect(r.valid).toBe(true);
    expect(r.errors).toHaveLength(0);
  });

  test('rejects a too-short password', () => {
    const r = validatePassword('Ab1!');
    expect(r.valid).toBe(false);
    expect(r.errors).toContain(expect.stringMatching(/at least 8/i));
  });

  test('rejects a password with no uppercase', () => {
    const r = validatePassword('str0ng!pass');
    expect(r.valid).toBe(false);
    expect(r.errors.some(e => /uppercase/i.test(e))).toBe(true);
  });

  // Missing: non-string input
  // Missing: missing digit
  // Missing: missing special character
  // Missing: all rules violated simultaneously
});
