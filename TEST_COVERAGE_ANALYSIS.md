# Test Coverage Analysis

## Current State

Running `npm test` (Jest + `--coverage`) against the three existing test files produces the following summary:

| Metric     | Current | Target |
|------------|---------|--------|
| Statements | **36.77 %** | 80 % |
| Branches   | **22.22 %** | 80 % |
| Functions  | **26.15 %** | 80 % |
| Lines      | **39.71 %** | 80 % |

All four global thresholds (currently set at 50 %) are failing.
There is also **1 failing test** caused by a wrong matcher (`toContain` used where `toContainEqual` is required).

---

## Coverage Breakdown by File

```
controllers/
  authController.js     64 % stmts | 60 % branch | 67 % funcs   ← partial
  productController.js   8 % stmts |  0 % branch |  0 % funcs   ← untested
  userController.js      8 % stmts |  0 % branch |  0 % funcs   ← untested

middleware/
  auth.js               27 % stmts | 29 % branch | 40 % funcs   ← partial
  errorHandler.js       38 % stmts |  0 % branch |  0 % funcs   ← partial
  validation.js         69 % stmts | 73 % branch | 50 % funcs   ← partial

models/
  product.js             6 % stmts |  0 % branch |  0 % funcs   ← untested
  user.js               51 % stmts | 12 % branch | 55 % funcs   ← partial

utils/
  helpers.js            45 % stmts | 41 % branch | 40 % funcs   ← partial
  logger.js             27 % stmts | 29 % branch |  0 % funcs   ← untested
  validators.js         40 % stmts | 29 % branch | 50 % funcs   ← partial
```

---

## Priority Areas for Improvement

### 1. Fix the Broken Test (Immediate)

**File:** `tests/unit/validators.test.js:36`

```js
// Bug: toContain does not accept asymmetric matchers for array elements
expect(r.errors).toContain(expect.stringMatching(/at least 8/i));

// Fix:
expect(r.errors).toContainEqual(expect.stringMatching(/at least 8/i));
```

This is a simple one-character change that unblocks CI immediately.

---

### 2. `productController.js` — 0 % coverage (High Priority)

This is the largest controller and is completely untested despite containing six distinct
functions and complex filtering/stock-adjustment logic.

**Recommended tests:**

| Scenario | Expected |
|---|---|
| `GET /api/products` — returns paginated list | 200 with `{ data, total, page, totalPages }` |
| `GET /api/products?category=electronics` | filters correctly |
| `GET /api/products?inStock=true` | excludes out-of-stock items |
| `GET /api/products?limit=101` | 400 limit-exceeded error |
| `GET /api/products/:id` — found | 200 with product |
| `GET /api/products/:id` — not found | 404 |
| `POST /api/products` — admin creates product | 201 |
| `POST /api/products` — non-admin | 403 |
| `POST /api/products` — invalid body | 422 |
| `PATCH /api/products/:id` — updates product | 200 |
| `PATCH /api/products/:id` — not found | 404 |
| `DELETE /api/products/:id` — deletes | 204 |
| `DELETE /api/products/:id` — not found | 404 |
| `POST /api/products/:id/stock` — valid delta | 200 with updated stock |
| `POST /api/products/:id/stock` — delta makes stock negative | 400 |
| `POST /api/products/:id/stock` — delta not a number | 400 |

---

### 3. `userController.js` — 0 % coverage (High Priority)

All four user-management endpoints are completely untested, including the authorization rules
that let users only edit themselves.

**Recommended tests:**

| Scenario | Expected |
|---|---|
| `GET /api/users` — admin | 200 paginated list |
| `GET /api/users` — non-admin | 403 |
| `GET /api/users` — no token | 401 |
| `GET /api/users/:id` — found | 200 |
| `GET /api/users/:id` — not found | 404 |
| `PATCH /api/users/:id` — user updates own profile | 200 |
| `PATCH /api/users/:id` — user tries to update another user | 403 |
| `PATCH /api/users/:id` — user tries to change own role | 403 |
| `PATCH /api/users/:id` — admin changes another user's role | 200 |
| `PATCH /api/users/:id` — duplicate email | 409 |
| `DELETE /api/users/:id` — user deletes own account | 204 |
| `DELETE /api/users/:id` — user tries to delete another | 403 |
| `DELETE /api/users/:id` — not found | 404 |

---

### 4. `middleware/auth.js` — 27 % coverage (High Priority)

`requireAuth` and `requireRole` are the security gate for the entire API, but they have
almost no dedicated tests.

**Recommended tests (unit, using mock req/res/next):**

| Scenario | Expected |
|---|---|
| `requireAuth` — missing Authorization header | 401 |
| `requireAuth` — header present but no "Bearer " prefix | 401 |
| `requireAuth` — valid token | calls `next()`, sets `req.user` |
| `requireAuth` — expired token | 401 `"Token has expired"` |
| `requireAuth` — tampered/invalid token | 401 `"Invalid token"` |
| `requireRole('admin')` — user has correct role | calls `next()` |
| `requireRole('admin')` — user has wrong role | 403 |
| `requireRole('admin')` — `req.user` is unset | 401 |
| `signToken` / `verifyToken` — round-trip | decoded payload matches input |

---

### 5. `models/product.js` — 6 % coverage (High Priority)

The `Product` model is completely untested. It contains several important methods with
boundary conditions.

**Recommended tests:**

| Scenario | Expected |
|---|---|
| `Product.create()` — creates and returns product | `id`, `name`, `price`, `stock` set |
| `Product.findById()` — existing | returns product |
| `Product.findById()` — non-existing | returns `null` |
| `Product.findAll()` — no filters | all products |
| `Product.findAll({ category })` | filtered by category |
| `Product.findAll({ minPrice, maxPrice })` | filtered by price range |
| `Product.findAll({ inStock: true })` | only stock > 0 |
| `Product.update()` — existing | returns updated product |
| `Product.update()` — non-existing | returns `null` |
| `Product.delete()` — existing | returns `true` |
| `Product.delete()` — non-existing | returns `false` |
| `product.adjustStock(+5)` | increases stock |
| `product.adjustStock(-N)` where result < 0 | throws `RangeError` |
| `product.applyDiscount(10)` | reduces price by 10 % |
| `product.applyDiscount(-1)` | throws `RangeError` |
| `product.applyDiscount(101)` | throws `RangeError` |

---

### 6. `utils/helpers.js` — 45 % coverage (Medium Priority)

`throttle`, `formatCurrency`, `generateToken`, and `flattenObject` are completely untested.
The tested functions (`paginate`, `deepClone`, `safeJsonParse`) are only partially covered.

**Missing test cases:**

| Function | Missing scenarios |
|---|---|
| `paginate` | `page < 1` → RangeError; `limit < 1` → RangeError; empty array; default arg values |
| `deepClone` | `Date` objects; top-level arrays; arrays nested within objects |
| `safeJsonParse` | custom `defaultValue`; JSON arrays; JSON primitives |
| `throttle` | first call fires; second call within window is suppressed; call after window fires again |
| `formatCurrency` | USD default; non-USD currency; NaN input throws TypeError |
| `generateToken` | returns string of correct length; only alphanumeric characters |
| `flattenObject` | shallow object; deeply nested object; array values kept flat |

---

### 7. `utils/validators.js` — 40 % coverage (Medium Priority)

`validateProduct` and `validatePaginationParams` have **zero** tests.

**Recommended tests:**

| Function | Scenario | Expected |
|---|---|---|
| `validateProduct` | valid data | `{ valid: true, errors: [] }` |
| `validateProduct` | name too short | error includes name message |
| `validateProduct` | negative price | error includes price message |
| `validateProduct` | non-integer stock | error includes stock message |
| `validateProduct` | invalid category | error includes category message |
| `validateProduct` | multiple errors at once | all errors returned |
| `validatePaginationParams` | valid `?page=2&limit=5` | `{ valid: true, page: 2, limit: 5 }` |
| `validatePaginationParams` | `limit=101` | `{ valid: false, error: '...' }` |
| `validatePaginationParams` | missing params | defaults to page=1, limit=10 |
| `validatePaginationParams` | non-numeric strings | defaults gracefully |
| `validateEmail` | null input | `{ valid: false }` |
| `validateEmail` | email with spaces | trims and validates |
| `validatePassword` | non-string | `{ valid: false }` |
| `validatePassword` | missing digit | error |
| `validatePassword` | missing special char | error |

---

### 8. `middleware/errorHandler.js` — 38 % coverage (Medium Priority)

The central error handler's branch logic (status code mapping, 5xx vs 4xx log level, `err.errors`
serialisation) is untested.

**Recommended tests:**

| Scenario | Expected |
|---|---|
| Error with `code: 'DUPLICATE_EMAIL'` | 409 response |
| Error with `code: 'NOT_FOUND'` | 404 response |
| Error with no recognised code | 500 response |
| 5xx error | response body says `"Internal server error"` (not the real message) |
| Error with `err.errors` array | included in response body |

---

### 9. `utils/logger.js` — 27 % coverage (Low Priority)

The logger is a thin wrapper but its level-filtering and stderr-routing logic is untested.

**Recommended tests:**

| Scenario | Expected |
|---|---|
| `logger.info(msg)` with `LOG_LEVEL=info` | writes to stdout |
| `logger.debug(msg)` with `LOG_LEVEL=info` | suppressed (no write) |
| `logger.error(msg)` | writes to stderr |
| Output is valid JSON with `timestamp`, `level`, `message` |  |
| Meta fields merged into log entry | |

---

### 10. `authController.js` — Missing Edge Cases (Low Priority)

Coverage is reasonable at 64 %, but the following branches are uncovered (lines 11, 20, 25,
36–46):

| Scenario | Expected |
|---|---|
| `POST /api/auth/register` — duplicate email | 409 |
| `POST /api/auth/login` — missing email field | 400 |
| `POST /api/auth/login` — missing password field | 400 |
| `POST /api/auth/login` — email does not exist | 401 |
| `GET /api/auth/me` — valid token, user exists | 200 |
| `GET /api/auth/me` — user deleted after token issued | 404 |

---

## Suggested Implementation Order

1. **Fix broken test** — `toContain` → `toContainEqual` (5 minutes)
2. **`middleware/auth.js` unit tests** — security-critical, fast to write with mocks
3. **`productController.js` integration tests** — highest impact on coverage numbers
4. **`userController.js` integration tests** — covers authorisation rules
5. **`models/product.js` unit tests** — validates core business logic
6. **`utils/validators.js`** — cover `validateProduct` + `validatePaginationParams`
7. **`utils/helpers.js`** — cover remaining four utility functions
8. **`middleware/errorHandler.js`** — cover status-code mapping
9. **`authController.js`** — fill remaining edge cases
10. **`utils/logger.js`** — low risk, defer if needed

Completing items 1–6 should bring all metrics above the 80 % target.
