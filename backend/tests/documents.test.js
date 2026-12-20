import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Document } from '../src/models/index.js';
import { documentPath } from '../src/utils/files.js';
import { api, pdfBuffer, registerUser } from './helpers.js';

const upload = (auth, fields = {}, file = { buffer: pdfBuffer, name: 'passport.pdf' }) => {
  const req = api().post('/api/documents').set('Authorization', auth);
  for (const [k, v] of Object.entries({ title: 'Passport', category: 'identity', ...fields })) req.field(k, v);
  if (file) req.attach('file', file.buffer, file.name);
  return req;
};

describe('Documents API', () => {
  it('uploads a document with metadata and stores the file', async () => {
    const { auth } = await registerUser();
    const res = await upload(auth, { tags: 'travel, id', expiryDate: '2030-01-01', description: 'Main passport' }).expect(201);

    const doc = res.body.data;
    expect(doc.title).toBe('Passport');
    expect(doc.tags).toEqual(['travel', 'id']);
    expect(doc.file.originalName).toBe('passport.pdf');
    expect(doc.file.storedName).toBeUndefined(); // internal name is never exposed

    const stored = await Document.findById(doc._id);
    expect(fs.existsSync(documentPath(stored.file.storedName))).toBe(true);
  });

  it('rejects disallowed file types and missing files', async () => {
    const { auth } = await registerUser();
    const bad = await upload(auth, {}, { buffer: Buffer.from('MZ'), name: 'virus.exe' }).expect(400);
    expect(bad.body.message).toMatch(/Unsupported file type/);
    const missing = await upload(auth, {}, null).expect(400);
    expect(missing.body.message).toBe('A file is required');
  });

  it('validates fields and removes the uploaded file when validation fails', async () => {
    const { auth } = await registerUser();
    const res = await upload(auth, { category: 'spaceships' }).expect(400);
    expect(res.body.errors[0].field).toBe('category');
    expect(await Document.countDocuments()).toBe(0);
  });

  it('lists with search, category filter, sorting and pagination', async () => {
    const { auth } = await registerUser();
    await upload(auth, { title: 'Passport', category: 'identity' });
    await upload(auth, { title: 'Health Policy', category: 'insurance' });
    await upload(auth, { title: 'Car Policy', category: 'insurance' });

    const search = await api().get('/api/documents?q=policy&sort=title').set('Authorization', auth).expect(200);
    expect(search.body.data.map((d) => d.title)).toEqual(['Car Policy', 'Health Policy']);

    const filtered = await api().get('/api/documents?category=identity').set('Authorization', auth).expect(200);
    expect(filtered.body.data).toHaveLength(1);

    const paged = await api().get('/api/documents?limit=2&page=2').set('Authorization', auth).expect(200);
    expect(paged.body.data).toHaveLength(1);
    expect(paged.body.pagination).toMatchObject({ page: 2, limit: 2, total: 3, totalPages: 2 });
  });

  it('treats empty filter params as "no filter" (regression: UI sends category=)', async () => {
    const { auth } = await registerUser();
    await upload(auth);
    const res = await api().get('/api/documents?category=&expiry=&q=').set('Authorization', auth).expect(200);
    expect(res.body.data).toHaveLength(1);
    await api().get('/api/documents?category=spaceships').set('Authorization', auth).expect(400);
  });

  it('returns 400 for an invalid id and 404 for another user’s document', async () => {
    const owner = await registerUser();
    const intruder = await registerUser();
    const { body } = await upload(owner.auth).expect(201);

    await api().get('/api/documents/not-an-id').set('Authorization', owner.auth).expect(400);
    const res = await api().get(`/api/documents/${body.data._id}`).set('Authorization', intruder.auth).expect(404);
    expect(res.body.message).toBe('Document not found');
    await api().delete(`/api/documents/${body.data._id}`).set('Authorization', intruder.auth).expect(404);
  });

  it('streams the file only to its owner', async () => {
    const { auth } = await registerUser();
    const { body } = await upload(auth).expect(201);
    const res = await api().get(`/api/documents/${body.data._id}/file`).set('Authorization', auth).expect(200);
    expect(res.headers['content-type']).toBe('application/pdf');
    expect(Buffer.from(res.body).toString()).toContain('%PDF');
  });

  it('updates metadata, replaces the file and deletes the old one', async () => {
    const { auth } = await registerUser();
    const { body } = await upload(auth).expect(201);
    const before = await Document.findById(body.data._id);

    const res = await api()
      .patch(`/api/documents/${body.data._id}`)
      .set('Authorization', auth)
      .field('title', 'Passport (renewed)')
      .field('expiryDate', '')
      .attach('file', Buffer.from('%PDF-1.4 new'), 'new.pdf')
      .expect(200);

    expect(res.body.data.title).toBe('Passport (renewed)');
    expect(res.body.data.expiryDate).toBeNull();
    expect(res.body.data.file.originalName).toBe('new.pdf');
    expect(fs.existsSync(documentPath(before.file.storedName))).toBe(false);
  });

  it('deletes the document and its file', async () => {
    const { auth } = await registerUser();
    const { body } = await upload(auth).expect(201);
    const stored = await Document.findById(body.data._id);

    await api().delete(`/api/documents/${body.data._id}`).set('Authorization', auth).expect(200);
    expect(await Document.findById(body.data._id)).toBeNull();
    expect(fs.existsSync(documentPath(stored.file.storedName))).toBe(false);
  });
});
