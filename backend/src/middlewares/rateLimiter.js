import { rateLimit } from 'express-rate-limit';
import { env } from '../config/env.js';

const message = { success: false, message: 'Too many requests, please try again later' };

/** General limit for all API routes. */
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 500,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message,
  skip: () => env.isTest,
});

/** Stricter limit for credential endpoints to slow down brute-force attempts. */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts, please try again in 15 minutes' },
  skip: () => env.isTest,
});
