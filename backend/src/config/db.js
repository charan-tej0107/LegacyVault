import mongoose, { CONNECTION_OPTIONS } from './mongoose.js';
import { logger } from '../utils/logger.js';

export async function connectDB(uri) {
  if (!uri) throw new Error('MONGO_URI is not defined. Add it to backend/.env or run `npm run dev:memory`.');
  await mongoose.connect(uri, CONNECTION_OPTIONS);
  logger.info(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
}

export async function disconnectDB() {
  await mongoose.disconnect();
}
