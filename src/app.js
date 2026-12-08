import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { errorHandler, notFoundHandler } from './middleware/error.middleware.js';
import apiRoutes from './routes/index.js';

/**
 * Builds and configures the Express application instance.
 * Exported without binding a port so automated tests can mount it directly.
 */
export const createApp = () => {
  const app = express();

  // Trust first proxy when deployed behind Render, Railway, or similar reverse proxies
  app.set('trust proxy', 1);

  // Security headers
  app.use(helmet());

  // CORS configuration
  const rawOrigins = process.env.CORS_ORIGIN || '*';
  const allowedOrigins = rawOrigins
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  const allowAll = allowedOrigins.length === 0 || allowedOrigins.includes('*');

  app.use(
    cors({
      origin: allowAll ? '*' : allowedOrigins,
      credentials: !allowAll,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  // Body parsing with size limits
  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: true, limit: '100kb' }));

  // API routes
  app.use('/api', apiRoutes);

  // 404 & centralized error handlers
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};

export default createApp();
