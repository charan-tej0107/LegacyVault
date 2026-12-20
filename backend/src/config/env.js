import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Always load backend/.env, whatever directory the process was started from.
dotenv.config({ path: path.resolve(__dirname, '../../.env'), quiet: true });
const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';

if (isProduction && !process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET must be set in production');
}

/**
 * Centralised, typed access to environment configuration.
 * Every other module reads config from here instead of process.env.
 */
export const env = {
  nodeEnv,
  isProduction,
  isTest: nodeEnv === 'test',
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI,
  jwtSecret: process.env.JWT_SECRET || 'legacyvault-dev-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  // Comma-separated list of allowed frontend origins, e.g. https://legacyvault.vercel.app,http://localhost:5173
  clientUrls: (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((u) => u.trim().replace(/\/+$/, ''))
    .filter(Boolean),
  uploadRoot: process.env.UPLOAD_DIR ? path.resolve(process.env.UPLOAD_DIR) : path.resolve(__dirname, '../../uploads'),
  logDir: path.resolve(__dirname, '../../logs'),
  maxDocumentSizeMb: Number(process.env.MAX_DOCUMENT_SIZE_MB) || 10,
  maxAvatarSizeMb: 2,
  storageQuotaMb: Number(process.env.STORAGE_QUOTA_MB) || 1024,
};
