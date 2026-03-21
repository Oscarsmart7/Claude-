/**
 * Centralised Express error-handling middleware.
 */

const logger = require('../utils/logger');

// Map of known error codes to HTTP status codes
const CODE_TO_STATUS = {
  DUPLICATE_EMAIL: 409,
  NOT_FOUND:       404,
  VALIDATION:      422,
  UNAUTHORISED:    401,
  FORBIDDEN:       403,
};

function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  const status = CODE_TO_STATUS[err.code] || err.status || 500;
  const isServerError = status >= 500;

  logger[isServerError ? 'error' : 'warn']('Request error', {
    method: req.method,
    url: req.url,
    status,
    message: err.message,
    ...(isServerError && { stack: err.stack }),
  });

  const body = {
    error: isServerError ? 'Internal server error' : err.message,
    ...(err.errors && { errors: err.errors }),
  };

  res.status(status).json(body);
}

module.exports = errorHandler;
