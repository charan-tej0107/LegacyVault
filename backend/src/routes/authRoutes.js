import { Router } from 'express';
import { authController } from '../controllers/authController.js';
import { protect } from '../middlewares/auth.js';
import { authLimiter } from '../middlewares/rateLimiter.js';
import { withValidation as v } from '../middlewares/validate.js';
import * as rules from '../validators/authValidators.js';

const router = Router();

router.post('/register', authLimiter, ...v(rules.registerRules), authController.register);
router.post('/login', authLimiter, ...v(rules.loginRules), authController.login);
router.post('/forgot-password', authLimiter, ...v(rules.forgotPasswordRules), authController.forgotPassword);
router.post('/reset-password', authLimiter, ...v(rules.resetPasswordRules), authController.resetPassword);
router.post('/logout', protect, authController.logout);
router.get('/me', protect, authController.me);
router.patch('/change-password', protect, ...v(rules.changePasswordRules), authController.changePassword);

export default router;
