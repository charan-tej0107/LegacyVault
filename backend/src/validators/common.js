import { body, param, query } from 'express-validator';

export const PHONE_REGEX = /^\+?[\d\s()-]{7,20}$/;

export const idParam = [param('id').isMongoId().withMessage('Invalid id')];

/** Shared list query rules: page, limit, q, sort. */
export const listQuery = [
  query('page').optional().isInt({ min: 1 }).withMessage('page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('limit must be between 1 and 50'),
  query('q').optional().isString().trim().isLength({ max: 100 }).withMessage('Search term is too long'),
  query('sort').optional().isString().isLength({ max: 30 }),
];

/**
 * Returns a body() chain that is required on create and optional on update,
 * so create/update rules can share one definition.
 */
export const field = (name, { partial, label = name } = {}) =>
  partial
    ? body(name).optional()
    : body(name).exists({ values: 'falsy' }).withMessage(`${label} is required`).bail();

/** Accepts an array or a comma-separated string (from multipart forms) and returns a clean array. */
export const toStringArray = (value) => {
  const list = Array.isArray(value) ? value : String(value ?? '').split(',');
  return list.map((v) => String(v).trim()).filter(Boolean);
};

export const strongPassword = (name, label = 'Password') =>
  body(name)
    .isString()
    .isLength({ min: 8, max: 128 })
    .withMessage(`${label} must be at least 8 characters`)
    .bail()
    .matches(/[A-Za-z]/)
    .withMessage(`${label} must contain a letter`)
    .matches(/\d/)
    .withMessage(`${label} must contain a number`);
