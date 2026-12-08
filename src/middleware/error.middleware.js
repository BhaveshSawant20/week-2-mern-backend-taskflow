import { ApiError } from '../utils/ApiError.js';

/**
 * Handles requests to undefined routes with a standardized 404 error.
 */
export const notFoundHandler = (req, _res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

/**
 * Centralized Express error-handling middleware.
 * Normalizes operational, validation, database, and JWT errors without leaking sensitive details.
 */
export const errorHandler = (err, _req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let errors = Array.isArray(err.errors) ? err.errors : [];

  // Malformed JSON payload from express.json()
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    message = 'Malformed JSON in request body';
    errors = [];
  }

  // Invalid MongoDB ObjectId
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path || 'resource'} ID format`;
    errors = [];
  }

  // Mongoose schema validation error
  if (err.name === 'ValidationError') {
    statusCode = 422;
    message = 'Validation failed';
    errors = Object.values(err.errors).map((valErr) => ({
      field: valErr.path,
      message: valErr.message,
    }));
  }

  // MongoDB duplicate key error
  if (err.code === 11000) {
    statusCode = 409;
    const duplicateField = Object.keys(err.keyValue || {})[0] || 'field';
    message = `A record with this ${duplicateField} already exists`;
    errors = [
      {
        field: duplicateField,
        message: `${duplicateField} must be unique`,
      },
    ];
  }

  // JWT errors if thrown outside auth middleware
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid authentication token';
    errors = [];
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Authentication token has expired';
    errors = [];
  }

  // Prevent exposing internal server errors or stack traces in production
  if (statusCode >= 500) {
    if (process.env.NODE_ENV !== 'test') {
      console.error('[Server Error]', err);
    }
    if (process.env.NODE_ENV === 'production') {
      message = 'Internal server error';
      errors = [];
    }
  }

  return res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
};
