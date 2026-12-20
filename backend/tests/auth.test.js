import { describe, expect, it } from 'vitest';
import { User } from '../src/models/index.js';
import { api, registerUser } from './helpers.js';

describe('Auth API', () => {
  it('registers a user, hashes the password and never returns it', async () => {
    const res = await api()
      .post('/api/auth/register')
      .send({ name: 'Jane', email: 'Jane@Example.com', password: 'Passw0rd!' })
      .expect(201);

    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeTypeOf('string');
    expect(res.body.data.user.email).toBe('jane@example.com');
    expect(res.body.data.user.password).toBeUndefined();

    const stored = await User.findOne({ email: 'jane@example.com' }).select('+password');
    expect(stored.password).not.toBe('Passw0rd!');
  });

  it('rejects a duplicate email with 409', async () => {
    await registerUser({ email: 'dup@example.com' });
    const res = await api()
      .post('/api/auth/register')
      .send({ name: 'Dup', email: 'dup@example.com', password: 'Passw0rd!' })
      .expect(409);
    expect(res.body).toEqual({ success: false, message: 'An account with this email already exists' });
  });

  it('validates email and password strength', async () => {
    const res = await api().post('/api/auth/register').send({ name: 'X', email: 'not-an-email', password: 'short' }).expect(400);
    expect(res.body.success).toBe(false);
    const fields = res.body.errors.map((e) => e.field);
    expect(fields).toEqual(expect.arrayContaining(['email', 'password']));
  });

  it('logs in with correct credentials and rejects wrong ones', async () => {
    const { user, password } = await registerUser();
    await api().post('/api/auth/login').send({ email: user.email, password }).expect(200);
    const bad = await api().post('/api/auth/login').send({ email: user.email, password: 'Wrong123' }).expect(401);
    expect(bad.body.message).toBe('Invalid email or password');
  });

  it('blocks NoSQL operator injection in login', async () => {
    await registerUser();
    const res = await api().post('/api/auth/login').send({ email: { $gt: '' }, password: { $gt: '' } }).expect(400);
    expect(res.body.success).toBe(false);
  });

  it('protects /me: requires a valid token', async () => {
    await api().get('/api/auth/me').expect(401);
    await api().get('/api/auth/me').set('Authorization', 'Bearer not.a.token').expect(401);
    const { auth, user } = await registerUser();
    const res = await api().get('/api/auth/me').set('Authorization', auth).expect(200);
    expect(res.body.data._id).toBe(user._id);
  });

  it('supports the mock forgot/reset password flow', async () => {
    const { user, auth } = await registerUser();
    const forgot = await api().post('/api/auth/forgot-password').send({ email: user.email }).expect(200);
    const { resetToken } = forgot.body.data;
    expect(resetToken).toBeTypeOf('string');

    await api().post('/api/auth/reset-password').send({ token: resetToken, password: 'NewPassw0rd' }).expect(200);
    await api().post('/api/auth/login').send({ email: user.email, password: 'NewPassw0rd' }).expect(200);
    // Sessions from before the reset are revoked.
    await api().get('/api/auth/me').set('Authorization', auth).expect(401);
    // Token is single-use.
    await api().post('/api/auth/reset-password').send({ token: resetToken, password: 'Another1x' }).expect(400);
  });

  it('does not reveal whether an email exists on forgot-password', async () => {
    const res = await api().post('/api/auth/forgot-password').send({ email: 'nobody@example.com' }).expect(200);
    expect(res.body.data).toBeNull();
  });

  it('changing the password immediately invalidates old tokens (no timing window)', async () => {
    const { auth, password } = await registerUser();
    const res = await api()
      .patch('/api/auth/change-password')
      .set('Authorization', auth)
      .send({ currentPassword: password, newPassword: 'Brand9New' })
      .expect(200);

    await api().get('/api/auth/me').set('Authorization', auth).expect(401);
    await api().get('/api/auth/me').set('Authorization', `Bearer ${res.body.data.token}`).expect(200);
  });
});
