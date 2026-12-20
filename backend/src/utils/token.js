import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

/** `v` is the user's tokenVersion; tokens with an outdated version are rejected. */
export const signToken = (user) =>
  jwt.sign({ sub: String(user._id), v: user.tokenVersion ?? 0 }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });

export const verifyToken = (token) => jwt.verify(token, env.jwtSecret);

/** Password-reset tokens are stored hashed so a DB leak cannot be used to reset accounts. */
export const hashResetToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

export const generateResetToken = () => {
  const token = crypto.randomBytes(32).toString('hex');
  return { token, hashed: hashResetToken(token) };
};
