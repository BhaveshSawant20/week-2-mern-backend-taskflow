import { Router } from 'express';
import mongoose from 'mongoose';
import authRoutes from './auth.routes.js';
import noteRoutes from './note.routes.js';
import taskRoutes from './task.routes.js';
import { sendResponse } from '../utils/sendResponse.js';

const router = Router();

const DB_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

router.get('/health', (_req, res) => {
  const dbState = DB_STATES[mongoose.connection.readyState] || 'unknown';
  return sendResponse(res, 200, 'TaskFlow API is healthy', {
    status: 'ok',
    environment: process.env.NODE_ENV || 'development',
    database: dbState,
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/tasks', taskRoutes);
router.use('/notes', noteRoutes);

export default router;
