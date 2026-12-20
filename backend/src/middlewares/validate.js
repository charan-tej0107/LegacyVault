import { validationResult } from 'express-validator';
import { ApiError } from '../utils/ApiError.js';

/**
 * Runs after a chain of express-validator rules and converts any failures into
 * a 400 response: { success: false, message, errors: [{ field, message }] }.
 */
export function validate(req, _res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const errors = result.array({ onlyFirstError: true }).map((e) => ({ field: e.path, message: e.msg }));
  throw ApiError.badRequest(errors[0]?.message || 'Validation failed', errors);
}

/** Helper so routes read as: router.post('/', ...withValidation(rules), handler) */
export const withValidation = (rules) => [...rules, validate];
