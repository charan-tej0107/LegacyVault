import { Router } from 'express';
import { documentController } from '../controllers/documentController.js';
import { protect } from '../middlewares/auth.js';
import { uploadDocument } from '../middlewares/upload.js';
import { withValidation as v } from '../middlewares/validate.js';
import { idParam } from '../validators/common.js';
import * as rules from '../validators/documentValidators.js';

const router = Router();
router.use(protect);

// Multipart routes: multer runs first so req.body is populated before validation.
router.get('/', ...v(rules.listDocumentRules), documentController.list);
router.post('/', uploadDocument, ...v(rules.createDocumentRules), documentController.create);
router.get('/:id', ...v(idParam), documentController.get);
router.get('/:id/file', ...v(idParam), documentController.file);
router.patch('/:id', uploadDocument, ...v([...idParam, ...rules.updateDocumentRules]), documentController.update);
router.delete('/:id', ...v(idParam), documentController.remove);

export default router;
