/**
 * Input validation utilities.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_MIN = 8;

/**
 * Validates an email address.
 * @returns {{ valid: boolean, error?: string }}
 */
function validateEmail(email) {
  if (typeof email !== 'string' || email.trim() === '') {
    return { valid: false, error: 'Email is required' };
  }
  if (!EMAIL_RE.test(email.trim())) {
    return { valid: false, error: 'Invalid email format' };
  }
  return { valid: true };
}

/**
 * Validates a password against strength rules.
 * Must be >= 8 chars, contain at least one uppercase, one digit, one special char.
 * @returns {{ valid: boolean, errors: string[] }}
 */
function validatePassword(password) {
  const errors = [];
  if (typeof password !== 'string') {
    return { valid: false, errors: ['Password must be a string'] };
  }
  if (password.length < PASSWORD_MIN) {
    errors.push(`Password must be at least ${PASSWORD_MIN} characters`);
  }
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  if (!/[0-9]/.test(password)) {
    errors.push('Password must contain at least one digit');
  }
  if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password)) {
    errors.push('Password must contain at least one special character');
  }
  return { valid: errors.length === 0, errors };
}

/**
 * Validates product data.
 * @param {{ name?: any, price?: any, stock?: any, category?: any }} data
 * @returns {{ valid: boolean, errors: string[] }}
 */
function validateProduct(data) {
  const errors = [];

  if (!data.name || typeof data.name !== 'string' || data.name.trim().length < 2) {
    errors.push('Product name must be at least 2 characters');
  }

  const price = Number(data.price);
  if (isNaN(price) || price < 0) {
    errors.push('Price must be a non-negative number');
  }

  if (data.stock !== undefined) {
    const stock = Number(data.stock);
    if (!Number.isInteger(stock) || stock < 0) {
      errors.push('Stock must be a non-negative integer');
    }
  }

  const allowedCategories = ['electronics', 'clothing', 'food', 'books', 'other'];
  if (data.category && !allowedCategories.includes(data.category)) {
    errors.push(`Category must be one of: ${allowedCategories.join(', ')}`);
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Validates pagination query params.
 * @returns {{ valid: boolean, page: number, limit: number, error?: string }}
 */
function validatePaginationParams(query) {
  let page = parseInt(query.page, 10);
  let limit = parseInt(query.limit, 10);

  if (isNaN(page) || page < 1) page = 1;
  if (isNaN(limit) || limit < 1) limit = 10;
  if (limit > 100) {
    return { valid: false, page, limit, error: 'limit cannot exceed 100' };
  }

  return { valid: true, page, limit };
}

module.exports = { validateEmail, validatePassword, validateProduct, validatePaginationParams };
