/**
 * Express middleware factories for validating request bodies.
 */

const { validateEmail, validatePassword, validateProduct } = require('../utils/validators');

function validateRegistration(req, res, next) {
  const { name, email, password } = req.body;

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    return res.status(422).json({ error: 'Name must be at least 2 characters' });
  }

  const emailResult = validateEmail(email);
  if (!emailResult.valid) {
    return res.status(422).json({ error: emailResult.error });
  }

  const pwResult = validatePassword(password);
  if (!pwResult.valid) {
    return res.status(422).json({ error: 'Invalid password', errors: pwResult.errors });
  }

  next();
}

function validateProductBody(req, res, next) {
  const result = validateProduct(req.body);
  if (!result.valid) {
    return res.status(422).json({ error: 'Validation failed', errors: result.errors });
  }
  next();
}

module.exports = { validateRegistration, validateProductBody };
