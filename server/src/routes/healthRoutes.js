import { Router } from 'express';
import mongoose from 'mongoose';
import { isAIConfigured } from '../services/aiService.js';

const router = Router();

router.get('/', (_req, res) => {
  const databaseStates = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  const database = databaseStates[mongoose.connection.readyState] || 'unknown';

  res.status(200).json({
    success: true,
    message: 'InterviewAI API is running',
    database,
    aiConfigured: isAIConfigured(),
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString(),
  });
});

export default router;
