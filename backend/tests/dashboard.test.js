import { describe, expect, it } from 'vitest';
import { Contact, Document, Instruction, Notification, Reminder, User } from '../src/models/index.js';
import { api, pdfBuffer, registerUser } from './helpers.js';

const uploadDoc = (auth, title, category, expiryDate) => {
  const req = api().post('/api/documents').set('Authorization', auth).field('title', title).field('category', category);
  if (expiryDate) req.field('expiryDate', expiryDate);
  return req.attach('file', pdfBuffer, 'doc.pdf').expect(201);
};

describe('Legacy Readiness Score', () => {
  it('starts at 0 with suggestions and rises as the vault is filled', async () => {
    const { auth } = await registerUser();
    const empty = await api().get('/api/dashboard/readiness').set('Authorization', auth).expect(200);
    expect(empty.body.data.score).toBe(0);
    expect(empty.body.data.suggestions.length).toBe(8);

    await uploadDoc(auth, 'Passport', 'identity');
    await api().post('/api/contacts').set('Authorization', auth).send({ name: 'A', relationship: 'B', phone: '9123456789' });

    const after = await api().get('/api/dashboard/readiness').set('Authorization', auth).expect(200);
    // identity (15) + 1/5 documents (2) + 1/2 contacts (8)
    expect(after.body.data.score).toBe(25);
    expect(after.body.data.checks.find((c) => c.key === 'identity').done).toBe(true);
  });

  it('reaches 100 when every check is complete', async () => {
    const { auth } = await registerUser();
    await api().patch('/api/profile').set('Authorization', auth).send({ phone: '9123456789', address: '1 Main St' });
    await uploadDoc(auth, 'Passport', 'identity');
    await uploadDoc(auth, 'Policy', 'insurance');
    await uploadDoc(auth, 'Degree', 'education');
    await uploadDoc(auth, 'Deed', 'property');
    await uploadDoc(auth, 'Report', 'medical');
    await api().put('/api/medical').set('Authorization', auth).send({ bloodGroup: 'A+', allergies: ['Dust'], doctors: [{ name: 'Dr' }] });
    for (const name of ['A', 'B']) {
      await api().post('/api/contacts').set('Authorization', auth).send({ name, relationship: 'x', phone: '9123456789' });
    }
    await api().post('/api/reminders').set('Authorization', auth).send({ title: 'R', dueDate: '2030-01-01' });
    await api().post('/api/instructions').set('Authorization', auth).send({ title: 'I', content: 'c' });

    const res = await api().get('/api/dashboard/readiness').set('Authorization', auth).expect(200);
    expect(res.body.data.score).toBe(100);
    expect(res.body.data.suggestions).toEqual([]);
  });
});

describe('Dashboard summary', () => {
  it('returns stats, charts and upcoming expiries', async () => {
    const { auth } = await registerUser();
    const soon = new Date(Date.now() + 10 * 86400000).toISOString();
    const past = new Date(Date.now() - 10 * 86400000).toISOString();
    await uploadDoc(auth, 'Policy', 'insurance', soon);
    await uploadDoc(auth, 'Old ID', 'identity', past);

    const { body } = await api().get('/api/dashboard').set('Authorization', auth).expect(200);
    const data = body.data;
    expect(data.stats.documents).toBe(2);
    expect(data.stats.expiredDocuments).toBe(1);
    expect(data.stats.storage.usedBytes).toBe(pdfBuffer.length * 2);
    expect(data.charts.categories).toHaveLength(8);
    expect(data.charts.monthlyUploads).toHaveLength(6);
    expect(data.charts.monthlyUploads.at(-1).count).toBe(2);
    expect(data.charts.expiring.find((b) => b.label === 'Expired').count).toBe(1);
    expect(data.upcomingExpiries[0]).toMatchObject({ title: 'Policy', daysLeft: 10 });
    expect(data.recentActivity[0].message).toBe('Uploaded "Old ID"'); // newest first
  });
});

describe('Global search, activity and notifications', () => {
  it('searches across modules and only within the user’s own data', async () => {
    const me = await registerUser();
    const other = await registerUser();
    await uploadDoc(me.auth, 'Insurance policy', 'insurance');
    await api().post('/api/reminders').set('Authorization', me.auth).send({ title: 'Renew insurance', dueDate: '2030-01-01' });
    await uploadDoc(other.auth, 'Insurance (not mine)', 'insurance');

    const res = await api().get('/api/search?q=insur').set('Authorization', me.auth).expect(200);
    expect(res.body.data.documents.map((d) => d.title)).toEqual(['Insurance policy']);
    expect(res.body.data.reminders).toHaveLength(1);
  });

  it('treats regex characters in search as plain text', async () => {
    const { auth } = await registerUser();
    await api().get('/api/search?q=(.*)+').set('Authorization', auth).expect(200);
    await api().get('/api/documents?q=[a-').set('Authorization', auth).expect(200);
  });

  it('logs activity newest-first and creates notifications', async () => {
    const { auth } = await registerUser();
    await api().post('/api/contacts').set('Authorization', auth).send({ name: 'First', relationship: 'x', phone: '9123456789' });
    await api().post('/api/contacts').set('Authorization', auth).send({ name: 'Second', relationship: 'x', phone: '9123456789' });

    const activity = await api().get('/api/activity').set('Authorization', auth).expect(200);
    expect(activity.body.data[0].message).toContain('Second');

    const notes = await api().get('/api/notifications').set('Authorization', auth).expect(200);
    expect(notes.body.data.unreadCount).toBeGreaterThanOrEqual(2);
    await api().patch('/api/notifications/read-all').set('Authorization', auth).expect(200);
    const after = await api().get('/api/notifications').set('Authorization', auth).expect(200);
    expect(after.body.data.unreadCount).toBe(0);
  });

  it('respects the in-app notification preference', async () => {
    const { auth, user } = await registerUser();
    await api().patch('/api/profile/preferences').set('Authorization', auth).send({ notifications: { inApp: false } }).expect(200);
    const before = await Notification.countDocuments({ user: user._id });
    await api().post('/api/contacts').set('Authorization', auth).send({ name: 'A', relationship: 'x', phone: '9123456789' });
    expect(await Notification.countDocuments({ user: user._id })).toBe(before);
  });
});

describe('Profile & account', () => {
  it('updates profile fields and rejects an email that is taken', async () => {
    const taken = await registerUser();
    const { auth } = await registerUser();
    const res = await api().patch('/api/profile').set('Authorization', auth).send({ name: 'New Name', timezone: 'Asia/Kolkata' }).expect(200);
    expect(res.body.data).toMatchObject({ name: 'New Name', timezone: 'Asia/Kolkata' });
    await api().patch('/api/profile').set('Authorization', auth).send({ email: taken.user.email }).expect(409);
  });

  it('uploads an avatar and serves it', async () => {
    const { auth } = await registerUser();
    const png = Buffer.from('89504e470d0a1a0a', 'hex');
    const res = await api().put('/api/profile/avatar').set('Authorization', auth).attach('avatar', png, 'me.png').expect(200);
    expect(res.body.data.avatarUrl).toMatch(/^\/uploads\/avatars\/.+\.png$/);
    await api().get(res.body.data.avatarUrl).expect(200);
  });

  it('deletes the account and all owned data after password confirmation', async () => {
    const { auth, user, password } = await registerUser();
    await uploadDoc(auth, 'Passport', 'identity');
    await api().post('/api/contacts').set('Authorization', auth).send({ name: 'A', relationship: 'x', phone: '9123456789' });
    await api().post('/api/reminders').set('Authorization', auth).send({ title: 'R', dueDate: '2030-01-01' });
    await api().post('/api/instructions').set('Authorization', auth).send({ title: 'I', content: 'c' });

    await api().delete('/api/profile').set('Authorization', auth).send({ password: 'wrong' }).expect(400);
    await api().delete('/api/profile').set('Authorization', auth).send({ password }).expect(200);

    const owned = { user: user._id };
    const counts = await Promise.all([Document, Contact, Reminder, Instruction].map((M) => M.countDocuments(owned)));
    expect(counts).toEqual([0, 0, 0, 0]);
    expect(await User.findById(user._id)).toBeNull();
    await api().get('/api/auth/me').set('Authorization', auth).expect(401);
  });
});

describe('Errors', () => {
  it('returns consistent JSON for unknown routes and malformed JSON', async () => {
    const notFound = await api().get('/api/nope').expect(404);
    expect(notFound.body).toEqual({ success: false, message: 'Route not found: GET /api/nope' });

    const malformed = await api().post('/api/auth/login').set('Content-Type', 'application/json').send('{"email":').expect(400);
    expect(malformed.body).toEqual({ success: false, message: 'Malformed JSON body' });
  });
});
