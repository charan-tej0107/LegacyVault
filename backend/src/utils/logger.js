import fs from 'node:fs';
import path from 'node:path';
import { env } from '../config/env.js';

/**
 * Minimal logger: writes to the console and appends to logs/app.log.
 * Silent during tests to keep test output readable.
 */
let fileStream = null;
if (!env.isTest) {
  fs.mkdirSync(env.logDir, { recursive: true });
  fileStream = fs.createWriteStream(path.join(env.logDir, 'app.log'), { flags: 'a' });
}

function write(level, message, meta) {
  if (env.isTest) return;
  const line = `[${new Date().toISOString()}] ${level.toUpperCase()} ${message}${meta ? ` ${JSON.stringify(meta)}` : ''}`;
  (level === 'error' ? console.error : console.log)(line);
  fileStream?.write(`${line}\n`);
}

export const logger = {
  info: (message, meta) => write('info', message, meta),
  warn: (message, meta) => write('warn', message, meta),
  error: (message, meta) => write('error', message, meta),
  /** Stream adapter so morgan HTTP logs go through the same logger. */
  stream: { write: (message) => write('http', message.trim()) },
};
