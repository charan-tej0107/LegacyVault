import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { afterAll, afterEach, beforeAll } from 'vitest';

// Uploaded files go to a throwaway temp folder, never the real uploads/ dir.
const uploadDir = fs.mkdtempSync(path.join(os.tmpdir(), 'legacyvault-test-'));
process.env.UPLOAD_DIR = uploadDir;

let mongod;

// Pin the MongoDB binary cache to backend/node_modules so it is found no matter
// which directory the tests are started from (e.g. `npm test` at the repo root).
const binaryDir = path.resolve(import.meta.dirname, '../node_modules/.cache/mongodb-memory-server');

beforeAll(async () => {
  mongod = await MongoMemoryServer.create({ binary: { downloadDir: binaryDir } });
  await mongoose.connect(mongod.getUri());
});

afterEach(async () => {
  const collections = await mongoose.connection.db.collections();
  await Promise.all(collections.map((c) => c.deleteMany({})));
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod?.stop();
  fs.rmSync(uploadDir, { recursive: true, force: true });
});
