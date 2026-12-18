import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { generateFeedback, getFeedback } from '../controllers/feedbackController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();
const reportLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { success: false, message: 'Too many report generation attempts. Wait and try again.' },
});

router.use(requireAuth);
router.post('/:interviewId/generate', reportLimiter, generateFeedback);
router.get('/:interviewId', getFeedback);

export default router;
