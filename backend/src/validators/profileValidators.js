import { body } from 'express-validator';
import { LANGUAGES, THEMES } from '../config/constants.js';
import { PHONE_REGEX } from './common.js';

export const updateProfileRules = [
  body('name').optional().isString().trim().isLength({ min: 1, max: 80 }).withMessage('Name must be 1–80 characters'),
  body('email').optional().trim().toLowerCase().isEmail().withMessage('Enter a valid email address'),
  body('phone')
    .optional()
    .isString()
    .trim()
    .custom((v) => v === '' || PHONE_REGEX.test(v))
    .withMessage('Enter a valid phone number'),
  body('address').optional().isString().trim().isLength({ max: 300 }).withMessage('Address is too long'),
  body('timezone').optional().isString().trim().isLength({ min: 1, max: 60 }).withMessage('Invalid timezone'),
  body('language').optional().isIn(LANGUAGES).withMessage('Unsupported language'),
];

export const preferencesRules = [
  body('theme').optional().isIn(THEMES).withMessage('Theme must be light, dark or system'),
  body('notifications.inApp').optional().isBoolean().toBoolean(),
  body('notifications.reminderAlerts').optional().isBoolean().toBoolean(),
  body('notifications.weeklySummary').optional().isBoolean().toBoolean(),
];

export const deleteAccountRules = [body('password').notEmpty().withMessage('Password is required to delete your account')];
