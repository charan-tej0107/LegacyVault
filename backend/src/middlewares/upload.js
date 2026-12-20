import crypto from 'node:crypto';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import multer from 'multer';
import { AVATAR_MIME_TYPES, DOCUMENT_MIME_TYPES } from '../config/constants.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { avatarsDir, documentsDir } from '../utils/files.js';

const SNIFF_BYTES = 8192;

const startsWith = (buf, bytes, offset = 0) => bytes.every((b, i) => buf[offset + i] === b);
const ascii = (text) => [...Buffer.from(text, 'latin1')];

/**
 * Checks the file's first bytes ("magic numbers") against its declared MIME type.
 * The browser chooses the MIME type and the name, so neither proves what the file is.
 */
const CONTENT_CHECKS = {
  'application/pdf': (b) => b.subarray(0, 1024).includes('%PDF-'),
  'image/jpeg': (b) => startsWith(b, [0xff, 0xd8, 0xff]),
  'image/png': (b) => startsWith(b, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  'image/webp': (b) => startsWith(b, ascii('RIFF')) && startsWith(b, ascii('WEBP'), 8),
  'application/msword': (b) => startsWith(b, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]),
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': (b) =>
    startsWith(b, [0x50, 0x4b, 0x03, 0x04]),
  // Plain text has no signature; binary files (executables, archives) contain NUL bytes early on.
  'text/plain': (b) => !b.includes(0),
};

async function readHead(filePath) {
  const handle = await fsp.open(filePath, 'r');
  try {
    const buffer = Buffer.alloc(SNIFF_BYTES);
    const { bytesRead } = await handle.read(buffer, 0, SNIFF_BYTES, 0);
    return buffer.subarray(0, bytesRead);
  } finally {
    await handle.close();
  }
}

/** Runs after multer has saved the file. A mismatch throws; the error handler then deletes the file. */
async function verifyContent(req, _res, next) {
  if (!req.file) return next();
  const check = CONTENT_CHECKS[req.file.mimetype];
  const head = await readHead(req.file.path);
  if (!check || head.length === 0 || !check(head)) {
    throw ApiError.badRequest("The file's contents don't match its type. Upload a real PDF, image, text or Word file.");
  }
  next();
}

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

// Each export is [save the file, then check its contents]; Express accepts an array of middlewares.
export const uploadDocument = [
  createUploader({ dir: documentsDir, allowed: DOCUMENT_MIME_TYPES, maxSizeMb: env.maxDocumentSizeMb }).single('file'),
  verifyContent,
];

export const uploadAvatar = [
  createUploader({ dir: avatarsDir, allowed: AVATAR_MIME_TYPES, maxSizeMb: env.maxAvatarSizeMb }).single('avatar'),
  verifyContent,
];
