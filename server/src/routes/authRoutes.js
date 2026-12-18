import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { changePassword, getCurrentUser, login, logout, register } from '../controllers/authController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { success: false, message: 'Too many authentication attempts. Please try again later.' },
});

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.post('/logout', logout);
router.post('/change-password', authLimiter, requireAuth, changePassword);
router.get('/me', requireAuth, getCurrentUser);

export default router;
