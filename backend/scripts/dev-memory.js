/**
 * Runs the API against an in-memory MongoDB with demo data, so the app can be
 * tried without installing MongoDB. Data is lost when the process stops.
 *   npm run dev:memory
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MongoMemoryServer } from 'mongodb-memory-server';

// Cache the MongoDB binary inside backend/node_modules regardless of the current
// working directory, so the one-time download is shared with the test suite.
const serverRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const mongod = await MongoMemoryServer.create({
  binary: { downloadDir: path.join(serverRoot, 'node_modules/.cache/mongodb-memory-server') },
});
process.env.MONGO_URI = mongod.getUri('legacyvault');

const { env } = await import('../src/config/env.js');
const { connectDB } = await import('../src/config/db.js');
const { createApp } = await import('../src/app.js');
const { seedDemoData, DEMO_EMAIL, DEMO_PASSWORD } = await import('./seed.js');

await connectDB(env.mongoUri);
await seedDemoData();

createApp().listen(env.port, () => {
  console.log(`\nLegacyVault API (in-memory DB) on http://localhost:${env.port}`);
  console.log(`Demo login: ${DEMO_EMAIL} / ${DEMO_PASSWORD}\n`);
});

const stop = async () => {
  await mongod.stop();
  process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
