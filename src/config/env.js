import dotenv from 'dotenv';

/**
 * Loads environment variables and validates required configuration at startup.
 */
export const loadAndValidateEnv = () => {
  dotenv.config();

  const requiredVars = ['MONGODB_URI', 'JWT_SECRET'];
  const missing = requiredVars.filter(
    (key) => !process.env[key] || process.env[key].trim() === ''
  );

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variable(s): ${missing.join(', ')}`
    );
  }

  if (process.env.JWT_SECRET.length < 16) {
    throw new Error(
      'JWT_SECRET must be at least 16 characters long for adequate security'
    );
  }

  return {
    port: Number(process.env.PORT) || 5000,
    nodeEnv: process.env.NODE_ENV || 'development',
    mongodbUri: process.env.MONGODB_URI,
    jwtSecret: process.env.JWT_SECRET,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
    corsOrigin: process.env.CORS_ORIGIN || '*',
  };
};
