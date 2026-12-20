import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middlewares/errorHandler.js';
import { apiLimiter } from './middlewares/rateLimiter.js';
import { mongoSanitize } from './middlewares/sanitize.js';
import { apiRouter } from './routes/index.js';
import { avatarsDir } from './utils/files.js';
import { logger } from './utils/logger.js';

/** Builds the Express app. Kept separate from server.js so tests can import it without listening. */
export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Security headers. The frontend may be on another site (Vercel), so avatar images
  // must be loadable cross-origin; everything else is JSON behind CORS + JWT.
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(cors({ origin: env.clientUrls, credentials: true }));
  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: false, limit: '100kb' }));
  app.use(mongoSanitize);
  if (!env.isTest) app.use(morgan(env.isProduction ? 'combined' : 'dev', { stream: logger.stream }));

  // Profile photos are public-by-URL (random file names). Vault documents are NOT
  // served statically; they go through the authenticated /api/documents/:id/file route.
  app.use('/uploads/avatars', express.static(avatarsDir, { maxAge: '7d', fallthrough: false }));

  app.use('/api', apiLimiter, apiRouter);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
