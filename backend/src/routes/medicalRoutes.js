import { Router } from 'express';
import { medicalController } from '../controllers/medicalController.js';
import { protect } from '../middlewares/auth.js';
import { withValidation as v } from '../middlewares/validate.js';
import { medicalRules } from '../validators/medicalValidators.js';

// One medical profile per user, so routes are not id-based.
const router = Router();
router.use(protect);
router.get('/', medicalController.get);
router.put('/', ...v(medicalRules), medicalController.upsert);
router.delete('/', medicalController.remove);

export default router;
