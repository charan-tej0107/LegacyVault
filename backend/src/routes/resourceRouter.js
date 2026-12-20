import { Router } from 'express';
import { protect } from '../middlewares/auth.js';
import { withValidation as v } from '../middlewares/validate.js';
import { idParam } from '../validators/common.js';

/** Standard authenticated CRUD routes for a resource controller. */
export function resourceRouter(controller, rules) {
  const router = Router();
  router.use(protect);
  router.get('/', ...v(rules.list), controller.list);
  router.post('/', ...v(rules.create), controller.create);
  router.get('/:id', ...v(idParam), controller.get);
  router.patch('/:id', ...v([...idParam, ...rules.update]), controller.update);
  router.delete('/:id', ...v(idParam), controller.remove);
  return router;
}
