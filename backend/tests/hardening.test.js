import fs from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { QUERY_TIMEOUT_MS } from '../src/config/mongoose.js';
import { errorHandler } from '../src/middlewares/errorHandler.js';
import { Document, User } from '../src/models/index.js';
import { LOCK_MS, MAX_FAILED_LOGINS } from '../src/services/authService.js';
import { documentsDir } from '../src/utils/files.js';
import { api, pdfBuffer, registerUser } from './helpers.js';

// Fixes for the three gaps found in the Code0 production-readiness review (see README).

const filesOnDisk = () => (fs.existsSync(documentsDir) ? fs.readdirSync(documentsDir).length : 0);
const exeBytes = Buffer.concat([Buffer.from('MZ'), Buffer.alloc(64)]); // Windows executable header + NULs

const uploadDoc = (auth, buffer, name) =>
  api()
    .post('/api/documents')
    .set('Authorization', auth)
    .field('title', 'Passport')
    .field('category', 'identity')
    .attach('file', buffer, name);

const login = (email, password) => api().post('/api/auth/login').send({ email, password });

describe('Upload content checks', () => {
  it('rejects a file whose contents do not match its declared type, and removes it from disk', async () => {
    const { auth } = await registerUser();
    const before = filesOnDisk();

    const res = await uploadDoc(auth, exeBytes, 'passport.pdf').expect(400);
    expect(res.body.message).toMatch(/contents don't match/);
    expect(await Document.countDocuments()).toBe(0);
    expect(filesOnDisk()).toBe(before);
  });

  it('accepts real files of each kind and refuses binary data disguised as text', async () => {
    const { auth } = await registerUser();
    const samples = [
      [pdfBuffer, 'a.pdf'],
      [Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0x10]), 'a.jpg'],
      [Buffer.from('89504e470d0a1a0a0000', 'hex'), 'a.png'],
      [Buffer.concat([Buffer.from('RIFF'), Buffer.alloc(4), Buffer.from('WEBPVP8 ')]), 'a.webp'],
      [Buffer.from('Policy number: 12345\nRenewal: March\n'), 'a.txt'],
      [Buffer.from('d0cf11e0a1b11ae10000', 'hex'), 'a.doc'],
      [Buffer.from('504b030414000600', 'hex'), 'a.docx'],
    ];
    for (const [buffer, name] of samples) await uploadDoc(auth, buffer, name).expect(201);

    await uploadDoc(auth, exeBytes, 'notes.txt').expect(400);
    await uploadDoc(auth, Buffer.alloc(0), 'empty.pdf').expect(400);
  });

  it('keeps the original file when a replacement upload is fake', async () => {
    const { auth } = await registerUser();
    const { body } = await uploadDoc(auth, pdfBuffer, 'passport.pdf').expect(201);

    await api()
      .patch(`/api/documents/${body.data._id}`)
      .set('Authorization', auth)
      .attach('file', exeBytes, 'new.pdf')
      .expect(400);

    const file = await api().get(`/api/documents/${body.data._id}/file`).set('Authorization', auth).expect(200);
    expect(Buffer.from(file.body).toString()).toContain('%PDF');
  });

  it('checks profile photos too', async () => {
    const { auth } = await registerUser();
    const res = await api()
      .put('/api/profile/avatar')
      .set('Authorization', auth)
      .attach('avatar', Buffer.from('<script>alert(1)</script>'), 'me.png')
      .expect(400);
    expect(res.body.message).toMatch(/contents don't match/);
  });
});

describe('Per-account login lockout', () => {
  it(`locks an account after ${MAX_FAILED_LOGINS} wrong passwords, even for the right password`, async () => {
    const { user, password } = await registerUser();
    for (let i = 0; i < MAX_FAILED_LOGINS; i += 1) await login(user.email, 'Wrong-pass1').expect(401);

    const locked = await login(user.email, password).expect(429);
    expect(locked.body.message).toMatch(/Too many failed login attempts/);
  });

  it('does not affect other accounts', async () => {
    const victim = await registerUser();
    const other = await registerUser();
    for (let i = 0; i < MAX_FAILED_LOGINS; i += 1) await login(victim.user.email, 'Wrong-pass1');

    await login(other.user.email, other.password).expect(200);
  });

  it('counts only consecutive failures: a successful login resets the counter', async () => {
    const { user, password } = await registerUser();
    for (let i = 0; i < MAX_FAILED_LOGINS - 1; i += 1) await login(user.email, 'Wrong-pass1');
    await login(user.email, password).expect(200);
    for (let i = 0; i < MAX_FAILED_LOGINS - 1; i += 1) await login(user.email, 'Wrong-pass1');

    await login(user.email, password).expect(200);
  });

  it('unlocks after the lock period, and a password reset lifts the lock early', async () => {
    const { user, password } = await registerUser();
    await User.updateOne({ _id: user._id }, { lockUntil: new Date(Date.now() - 1000) });
    await login(user.email, password).expect(200);

    await User.updateOne({ _id: user._id }, { lockUntil: new Date(Date.now() + LOCK_MS) });
    await login(user.email, password).expect(429);
    const forgot = await api().post('/api/auth/forgot-password').send({ email: user.email }).expect(200);
    await api()
      .post('/api/auth/reset-password')
      .send({ token: forgot.body.data.resetToken, password: 'BrandNew1pass' })
      .expect(200);
    await login(user.email, 'BrandNew1pass').expect(200);
  });

  it('never returns the lockout fields to the client', async () => {
    const { auth } = await registerUser();
    const res = await api().get('/api/auth/me').set('Authorization', auth).expect(200);
    expect(res.body.data).not.toHaveProperty('failedLoginAttempts');
    expect(res.body.data).not.toHaveProperty('lockUntil');
  });
});

describe('Database timeouts', () => {
  it('gives every query and aggregation a server-side time limit', async () => {
    const query = User.findOne({});
    await query.exec();
    expect(query.getOptions().maxTimeMS).toBe(QUERY_TIMEOUT_MS);

    const aggregation = Document.aggregate([{ $match: {} }]);
    await aggregation.exec();
    expect(aggregation.options.maxTimeMS).toBe(QUERY_TIMEOUT_MS);
  });

  it('keeps a time limit that a query sets itself', async () => {
    const query = User.find({}).maxTimeMS(500);
    await query.exec();
    expect(query.getOptions().maxTimeMS).toBe(500);
  });

  it('turns a timed-out query into a 503 instead of a generic 500', async () => {
    const res = { status: vi.fn().mockReturnThis(), json: vi.fn() };
    const timeout = Object.assign(new Error('operation exceeded time limit'), { code: 50, codeName: 'MaxTimeMSExpired' });

    await errorHandler(timeout, { method: 'GET', originalUrl: '/api/documents' }, res);

    expect(res.status).toHaveBeenCalledWith(503);
    expect(res.json.mock.calls[0][0].message).toMatch(/took too long/);
  });
});
