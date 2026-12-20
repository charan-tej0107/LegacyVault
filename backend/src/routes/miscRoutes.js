import { Router } from 'express';
import { query } from 'express-validator';
import { ENTITY_TYPES } from '../config/constants.js';
import {
  activityController,
  dashboardController,
  notificationController,
  searchController,
} from '../controllers/miscControllers.js';
import { protect } from '../middlewares/auth.js';
import { withValidation as v } from '../middlewares/validate.js';
import { idParam, listQuery } from '../validators/common.js';

export const activityRoutes = Router()
  .use(protect)
  .get('/', ...v([...listQuery, query('entityType').optional({ values: 'falsy' }).isIn(ENTITY_TYPES)]), activityController.list);

export const notificationRoutes = Router()
  .use(protect)
  .get('/', notificationController.list)
  .patch('/read-all', notificationController.markAllRead)
  .patch('/:id/read', ...v(idParam), notificationController.markRead)
  .delete('/', notificationController.clear);

export const dashboardRoutes = Router()
  .use(protect)
  .get('/', dashboardController.summary)
  .get('/readiness', dashboardController.readiness);

export const searchRoutes = Router()
  .use(protect)
  .get('/', ...v([query('q').optional().isString().trim().isLength({ max: 100 })]), searchController.search);
