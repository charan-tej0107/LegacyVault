import { body } from 'express-validator';
import { strongPassword } from './common.js';

const email = body('email').trim().toLowerCase().isEmail().withMessage('Enter a valid email address');

export const registerRules = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 80 }).withMessage('Name is too long'),
  email,
  strongPassword('password'),
];

export const loginRules = [email, body('password').notEmpty().withMessage('Password is required')];

export const forgotPasswordRules = [email];

export const resetPasswordRules = [
  body('token').isString().notEmpty().withMessage('Reset token is required'),
  strongPassword('password'),
];

export const changePasswordRules = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  strongPassword('newPassword', 'New password').custom((value, { req }) => {
    if (value === req.body.currentPassword) throw new Error('New password must be different from the current one');
    return true;
  }),
];
