import rateLimit from 'express-rate-limit';

/**
 * Rate limiter for authentication endpoints to protect against brute-force attacks.
 * Disabled in the automated test environment to avoid interfering with test suites.
 */
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  handler: (_req, res) => {
    res.status(429).json({
      success: false,
      message: 'Too many authentication requests. Please try again later.',
      errors: [],
    });
  },
});
