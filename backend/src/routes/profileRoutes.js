import { Router } from 'express';
import { profileController } from '../controllers/profileController.js';
import { protect } from '../middlewares/auth.js';
import { uploadAvatar } from '../middlewares/upload.js';
import { withValidation as v } from '../middlewares/validate.js';
import * as rules from '../validators/profileValidators.js';

const router = Router();
router.use(protect);
router.get('/', profileController.get);
router.patch('/', ...v(rules.updateProfileRules), profileController.update);
router.put('/avatar', uploadAvatar, profileController.updateAvatar);
router.delete('/avatar', profileController.removeAvatar);
router.patch('/preferences', ...v(rules.preferencesRules), profileController.updatePreferences);
router.delete('/', ...v(rules.deleteAccountRules), profileController.deleteAccount);

export default router;
