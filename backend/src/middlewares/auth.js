import { userRepository } from '../repositories/index.js';
import { ApiError } from '../utils/ApiError.js';
import { verifyToken } from '../utils/token.js';

/**
 * Requires a valid "Authorization: Bearer <jwt>" header.
 * Attaches the authenticated user document to req.user.
 */
export async function protect(req, _res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) throw ApiError.unauthorized('Authentication required');

  const payload = verifyToken(token); // throws JsonWebTokenError / TokenExpiredError -> 401 in error handler

  const user = await userRepository.findOne({ _id: payload.sub });
  if (!user) throw ApiError.unauthorized('Account no longer exists');
  if ((payload.v ?? 0) !== (user.tokenVersion ?? 0)) {
    throw ApiError.unauthorized('Password was changed recently. Please log in again');
  }

  req.user = user;
  next();
}
