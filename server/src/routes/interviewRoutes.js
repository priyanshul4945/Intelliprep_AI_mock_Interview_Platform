import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { createInterview, endInterview, getInterview, listInterviews, saveAnswer, startInterview } from '../controllers/interviewController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();
const aiActionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { success: false, message: 'Too many AI interview requests. Wait a few minutes and try again.' },
});

router.use(requireAuth);
router.route('/').post(createInterview).get(listInterviews);
router.get('/:id', getInterview);
router.post('/:id/start', aiActionLimiter, startInterview);
router.post('/:id/answer', aiActionLimiter, saveAnswer);
router.post('/:id/end', endInterview);

export default router;
