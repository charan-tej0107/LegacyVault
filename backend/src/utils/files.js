import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env.js';
import { logger } from './logger.js';

export const documentsDir = path.join(env.uploadRoot, 'documents');
export const avatarsDir = path.join(env.uploadRoot, 'avatars');

/** Delete a file, ignoring "not found" so cleanup is always safe to call. */
export async function removeFile(filePath) {
  if (!filePath) return;
  try {
    await fs.unlink(filePath);
  } catch (err) {
    if (err.code !== 'ENOENT') logger.warn(`Could not delete file ${filePath}`, { error: err.message });
  }
}

export const documentPath = (storedName) => path.join(documentsDir, path.basename(storedName));
export const avatarPath = (storedName) => path.join(avatarsDir, path.basename(storedName));
