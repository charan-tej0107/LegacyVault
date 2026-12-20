import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import { AVATAR_MIME_TYPES, DOCUMENT_MIME_TYPES } from '../config/constants.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { avatarsDir, documentsDir } from '../utils/files.js';

/**
 * Builds a multer instance that stores files under a random name and only
 * accepts the given MIME types, where the extension must also match the MIME type.
 */
function createUploader({ dir, allowed, maxSizeMb }) {
  fs.mkdirSync(dir, { recursive: true });

  const storage = multer.diskStorage({
    destination: dir,
    filename: (_req, file, cb) => {
      cb(null, `${crypto.randomUUID()}${path.extname(file.originalname).toLowerCase()}`);
    },
  });

  const fileFilter = (_req, file, cb) => {
    const extensions = allowed[file.mimetype];
    const ext = path.extname(file.originalname).toLowerCase();
    if (!extensions || !extensions.includes(ext)) {
      const list = [...new Set(Object.values(allowed).flat())].join(', ');
      return cb(ApiError.badRequest(`Unsupported file type. Allowed: ${list}`));
    }
    cb(null, true);
  };

  return multer({ storage, fileFilter, limits: { fileSize: maxSizeMb * 1024 * 1024, files: 1 } });
}

export const uploadDocument = createUploader({
  dir: documentsDir,
  allowed: DOCUMENT_MIME_TYPES,
  maxSizeMb: env.maxDocumentSizeMb,
}).single('file');

export const uploadAvatar = createUploader({
  dir: avatarsDir,
  allowed: AVATAR_MIME_TYPES,
  maxSizeMb: env.maxAvatarSizeMb,
}).single('avatar');
