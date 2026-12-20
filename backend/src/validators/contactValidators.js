import { body, query } from 'express-validator';
import { CONTACT_PRIORITIES } from '../config/constants.js';
import { field, listQuery, PHONE_REGEX } from './common.js';

const contactRules = (partial) => [
  field('name', { partial, label: 'Name' }).isString().trim().isLength({ min: 1, max: 80 }).withMessage('Name must be 1–80 characters'),
  field('relationship', { partial, label: 'Relationship' }).isString().trim().isLength({ min: 1, max: 50 }).withMessage('Relationship must be 1–50 characters'),
  field('phone', { partial, label: 'Phone' }).isString().trim().matches(PHONE_REGEX).withMessage('Enter a valid phone number'),
  body('email').optional({ values: 'falsy' }).trim().toLowerCase().isEmail().withMessage('Enter a valid email address'),
  body('priority').optional().isIn(CONTACT_PRIORITIES).withMessage('Priority must be high, medium or low'),
  body('notes').optional().isString().trim().isLength({ max: 1000 }).withMessage('Notes are too long'),
];

export const createContactRules = contactRules(false);
export const updateContactRules = contactRules(true);
export const listContactRules = [...listQuery, query('priority').optional({ values: 'falsy' }).isIn(CONTACT_PRIORITIES)];
