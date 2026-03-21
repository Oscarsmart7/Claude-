/**
 * General-purpose utility helpers.
 */

/**
 * Paginates an array.
 * @param {Array} items
 * @param {number} page  - 1-based page number
 * @param {number} limit - items per page
 * @returns {{ data: Array, total: number, page: number, totalPages: number }}
 */
function paginate(items, page = 1, limit = 10) {
  if (!Array.isArray(items)) throw new TypeError('items must be an array');
  if (page < 1) throw new RangeError('page must be >= 1');
  if (limit < 1) throw new RangeError('limit must be >= 1');

  const total = items.length;
  const totalPages = Math.ceil(total / limit);
  const start = (page - 1) * limit;
  const data = items.slice(start, start + limit);

  return { data, total, page, totalPages };
}

/**
 * Deep-clones a plain object or array (no circular references).
 */
function deepClone(obj) {
  if (obj === null || typeof obj !== 'object') return obj;
  if (obj instanceof Date) return new Date(obj.getTime());
  if (Array.isArray(obj)) return obj.map(deepClone);
  return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, deepClone(v)]));
}

/**
 * Returns a throttled version of fn that fires at most once per `wait` ms.
 */
function throttle(fn, wait) {
  let lastCall = 0;
  return function (...args) {
    const now = Date.now();
    if (now - lastCall >= wait) {
      lastCall = now;
      return fn.apply(this, args);
    }
  };
}

/**
 * Formats a number as a currency string.
 * @param {number} amount
 * @param {string} currency - ISO 4217 code, default 'USD'
 * @param {string} locale   - BCP 47 locale, default 'en-US'
 */
function formatCurrency(amount, currency = 'USD', locale = 'en-US') {
  if (typeof amount !== 'number' || isNaN(amount)) {
    throw new TypeError('amount must be a number');
  }
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amount);
}

/**
 * Generates a random alphanumeric token of a given length.
 */
function generateToken(length = 32) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let token = '';
  for (let i = 0; i < length; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token;
}

/**
 * Safely parses JSON; returns defaultValue on parse failure.
 */
function safeJsonParse(str, defaultValue = null) {
  try {
    return JSON.parse(str);
  } catch {
    return defaultValue;
  }
}

/**
 * Flattens a nested object into dot-notation keys.
 * e.g. { a: { b: 1 } } => { 'a.b': 1 }
 */
function flattenObject(obj, prefix = '') {
  return Object.entries(obj).reduce((acc, [key, value]) => {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      Object.assign(acc, flattenObject(value, fullKey));
    } else {
      acc[fullKey] = value;
    }
    return acc;
  }, {});
}

module.exports = {
  paginate,
  deepClone,
  throttle,
  formatCurrency,
  generateToken,
  safeJsonParse,
  flattenObject,
};
