import { body, query } from 'express-validator';
import { INSTRUCTION_CATEGORIES } from '../config/constants.js';
import { field, listQuery } from './common.js';

const instructionRules = (partial) => [
  field('title', { partial, label: 'Title' }).isString().trim().isLength({ min: 1, max: 120 }).withMessage('Title must be 1–120 characters'),
  body('category').optional().isIn(INSTRUCTION_CATEGORIES).withMessage('Invalid category'),
  field('content', { partial, label: 'Content' }).isString().isLength({ min: 1, max: 20000 }).withMessage('Content must be 1–20,000 characters'),
  body('pinned').optional().isBoolean().withMessage('pinned must be true or false').toBoolean(),
];

export const createInstructionRules = instructionRules(false);
export const updateInstructionRules = instructionRules(true);
export const listInstructionRules = [...listQuery, query('category').optional({ values: 'falsy' }).isIn(INSTRUCTION_CATEGORIES)];
