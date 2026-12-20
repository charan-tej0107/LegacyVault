import multer from 'multer';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { removeFile } from '../utils/files.js';
import { logger } from '../utils/logger.js';

/** Map known library errors to an ApiError with a user-friendly message. */
function normalizeError(err) {
  if (err instanceof ApiError) return err;

  if (err.name === 'CastError') return ApiError.badRequest(`Invalid ${err.path}: ${err.value}`);

  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
    return ApiError.badRequest('Validation failed', errors);
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    const message = field === 'email' ? 'An account with this email already exists' : `Duplicate value for ${field}`;
    return ApiError.conflict(message);
  }

  if (err.name === 'TokenExpiredError') return ApiError.unauthorized('Session expired. Please log in again');
  if (err.name === 'JsonWebTokenError') return ApiError.unauthorized('Invalid authentication token');

  if (err instanceof multer.MulterError) {
    const message = err.code === 'LIMIT_FILE_SIZE' ? 'File is too large' : err.message;
    return ApiError.badRequest(message);
  }

  // A query hit QUERY_TIMEOUT_MS (config/mongoose.js), or the database could not be reached in time.
  if (err.code === 50 || err.codeName === 'MaxTimeMSExpired' || err.name === 'MongoServerSelectionError') {
    return new ApiError(503, 'The database took too long to respond. Please try again.');
  }

  if (err.type === 'entity.parse.failed') return ApiError.badRequest('Malformed JSON body');
  if (err.type === 'entity.too.large') return new ApiError(413, 'Request body is too large');

  return null;
}

// eslint-disable-next-line no-unused-vars
export async function errorHandler(err, req, res, _next) {
  // If a file was uploaded before the request failed, don't leave it orphaned on disk.
  if (req.file?.path) await removeFile(req.file.path);

  const apiError = normalizeError(err);
  const statusCode = apiError?.statusCode ?? 500;

  if (statusCode >= 500) {
    logger.error(`${req.method} ${req.originalUrl} - ${err.message}`, { stack: err.stack });
  }

  const body = {
    success: false,
    message: apiError?.message ?? (env.isProduction ? 'Something went wrong' : err.message),
  };
  if (apiError?.errors) body.errors = apiError.errors;

  res.status(statusCode).json(body);
}

export function notFound(req, _res, next) {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}
