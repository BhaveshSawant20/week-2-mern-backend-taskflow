/**
 * Wraps async Express route handlers to forward rejected promises to the error middleware.
 * @param {Function} fn - Async Express controller/middleware function
 * @returns {Function} Wrapped Express handler
 */
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
