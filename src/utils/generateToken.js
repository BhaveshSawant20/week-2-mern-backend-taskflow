import jwt from 'jsonwebtoken';

/**
 * Generates a signed JWT for an authenticated user.
 * @param {string} userId - MongoDB user ObjectId string
 * @returns {string} Signed JWT token
 */
export const generateToken = (userId) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET environment variable is not configured');
  }

  return jwt.sign({ id: userId }, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });
};
