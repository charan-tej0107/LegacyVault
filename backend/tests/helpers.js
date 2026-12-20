import request from 'supertest';
import { createApp } from '../src/app.js';

export const app = createApp();
export const api = () => request(app);

let counter = 0;

/** Registers a fresh user and returns { token, user, auth } where auth is the header value. */
export async function registerUser(overrides = {}) {
  counter += 1;
  const payload = {
    name: 'Test User',
    email: `user${counter}-${Date.now()}@example.com`,
    password: 'Passw0rd!',
    ...overrides,
  };
  const res = await api().post('/api/auth/register').send(payload).expect(201);
  return { ...res.body.data, password: payload.password, auth: `Bearer ${res.body.data.token}` };
}

export const pdfBuffer = Buffer.from('%PDF-1.4\n% test file\n');
