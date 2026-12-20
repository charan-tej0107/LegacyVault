import { body, query } from 'express-validator';
import { DOCUMENT_CATEGORIES } from '../config/constants.js';
import { field, listQuery, toStringArray } from './common.js';

const documentRules = (partial) => [
  field('title', { partial, label: 'Title' }).isString().trim().isLength({ min: 1, max: 120 }).withMessage('Title must be 1–120 characters'),
  field('category', { partial, label: 'Category' }).isIn(DOCUMENT_CATEGORIES).withMessage('Invalid category'),
  body('description').optional().isString().trim().isLength({ max: 1000 }).withMessage('Description is too long'),
  body('tags')
    .optional()
    .customSanitizer(toStringArray)
    .custom((tags) => tags.length <= 15 && tags.every((t) => t.length <= 30))
    .withMessage('Up to 15 tags, each at most 30 characters'),
  body('expiryDate')
    // Multipart forms send "" to clear the date.
    .customSanitizer((v) => (v === '' || v === 'null' ? null : v))
    .optional({ values: 'null' })
    .isISO8601()
    .withMessage('Expiry date must be a valid date')
    .toDate(),
];

export const createDocumentRules = documentRules(false);
export const updateDocumentRules = documentRules(true);

export const listDocumentRules = [
  ...listQuery,
  query('category').optional({ values: 'falsy' }).isIn(DOCUMENT_CATEGORIES).withMessage('Invalid category'),
  query('expiry').optional({ values: 'falsy' }).isIn(['expired', 'expiring']).withMessage('expiry must be "expired" or "expiring"'),
];
