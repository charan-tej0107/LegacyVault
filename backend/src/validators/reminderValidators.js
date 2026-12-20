import { body, query } from 'express-validator';
import { REMINDER_CATEGORIES, REMINDER_PRIORITIES, REMINDER_STATUSES } from '../config/constants.js';
import { field, listQuery } from './common.js';

const reminderRules = (partial) => [
  field('title', { partial, label: 'Title' }).isString().trim().isLength({ min: 1, max: 120 }).withMessage('Title must be 1–120 characters'),
  field('dueDate', { partial, label: 'Due date' }).isISO8601().withMessage('Due date must be a valid date').toDate(),
  body('priority').optional().isIn(REMINDER_PRIORITIES).withMessage('Priority must be low, medium or high'),
  body('category').optional().isIn(REMINDER_CATEGORIES).withMessage('Invalid category'),
  body('notes').optional().isString().trim().isLength({ max: 1000 }).withMessage('Notes are too long'),
  body('status').optional().isIn(REMINDER_STATUSES).withMessage('Status must be pending or completed'),
];

export const createReminderRules = reminderRules(false);
export const updateReminderRules = reminderRules(true);
export const listReminderRules = [
  ...listQuery,
  query('status').optional({ values: 'falsy' }).isIn(REMINDER_STATUSES),
  query('priority').optional({ values: 'falsy' }).isIn(REMINDER_PRIORITIES),
  query('category').optional({ values: 'falsy' }).isIn(REMINDER_CATEGORIES),
];
