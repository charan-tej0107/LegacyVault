import { describe, expect, it } from 'vitest';
import { ActivityLog } from '../src/models/index.js';
import { api, registerUser } from './helpers.js';

describe('Trusted Circle (contacts)', () => {
  it('runs the full CRUD + search workflow', async () => {
    const { auth } = await registerUser();
    const created = await api()
      .post('/api/contacts')
      .set('Authorization', auth)
      .send({ name: 'Priya', relationship: 'Spouse', phone: '+91 99887 66554', email: 'priya@example.com', priority: 'high' })
      .expect(201);
    const id = created.body.data._id;

    await api().post('/api/contacts').set('Authorization', auth).send({ name: 'Rahul', relationship: 'Brother', phone: '9123456789' }).expect(201);

    const search = await api().get('/api/contacts?q=spouse').set('Authorization', auth).expect(200);
    expect(search.body.data).toHaveLength(1);

    const updated = await api().patch(`/api/contacts/${id}`).set('Authorization', auth).send({ priority: 'low' }).expect(200);
    expect(updated.body.data.priority).toBe('low');
    expect(updated.body.data.name).toBe('Priya'); // partial update keeps other fields

    await api().delete(`/api/contacts/${id}`).set('Authorization', auth).expect(200);
    await api().get(`/api/contacts/${id}`).set('Authorization', auth).expect(404);
  });

  it('validates required fields, phone and email', async () => {
    const { auth } = await registerUser();
    const res = await api()
      .post('/api/contacts')
      .set('Authorization', auth)
      .send({ name: '', relationship: 'Friend', phone: 'abc', email: 'bad' })
      .expect(400);
    const fields = res.body.errors.map((e) => e.field);
    expect(fields).toEqual(expect.arrayContaining(['name', 'phone', 'email']));
  });

  it('ignores fields that are not part of the schema (mass assignment)', async () => {
    const victim = await registerUser();
    const attacker = await registerUser();
    const res = await api()
      .post('/api/contacts')
      .set('Authorization', attacker.auth)
      .send({ name: 'X', relationship: 'Y', phone: '9123456789', user: victim.user._id })
      .expect(201);
    expect(res.body.data.user).toBe(attacker.user._id);
  });
});

describe('Reminders', () => {
  it('marks a reminder completed, sets completedAt and logs the activity', async () => {
    const { auth, user } = await registerUser();
    const { body } = await api()
      .post('/api/reminders')
      .set('Authorization', auth)
      .send({ title: 'Passport renewal', dueDate: '2030-05-01', priority: 'high', category: 'passport' })
      .expect(201);

    const done = await api().patch(`/api/reminders/${body.data._id}`).set('Authorization', auth).send({ status: 'completed' }).expect(200);
    expect(done.body.data.completedAt).toBeTruthy();

    const reopened = await api().patch(`/api/reminders/${body.data._id}`).set('Authorization', auth).send({ status: 'pending' }).expect(200);
    expect(reopened.body.data.completedAt).toBeNull();

    const actions = (await ActivityLog.find({ user: user._id, entityType: 'reminder' })).map((a) => a.action);
    expect(actions).toEqual(expect.arrayContaining(['created', 'completed', 'updated']));
  });

  it('filters by status and rejects invalid dates', async () => {
    const { auth } = await registerUser();
    await api().post('/api/reminders').set('Authorization', auth).send({ title: 'A', dueDate: '2030-01-01' }).expect(201);
    await api().post('/api/reminders').set('Authorization', auth).send({ title: 'B', dueDate: '2030-02-01', status: 'completed' }).expect(201);
    const pending = await api().get('/api/reminders?status=pending').set('Authorization', auth).expect(200);
    expect(pending.body.data.map((r) => r.title)).toEqual(['A']);

    await api().post('/api/reminders').set('Authorization', auth).send({ title: 'C', dueDate: 'tomorrow-ish' }).expect(400);
  });
});

describe('Instructions', () => {
  it('creates, edits and deletes an instruction', async () => {
    const { auth } = await registerUser();
    const { body } = await api()
      .post('/api/instructions')
      .set('Authorization', auth)
      .send({ title: 'Family notes', category: 'family', content: '## Hello\nKeys are in the drawer.' })
      .expect(201);
    const edited = await api().patch(`/api/instructions/${body.data._id}`).set('Authorization', auth).send({ pinned: true }).expect(200);
    expect(edited.body.data.pinned).toBe(true);
    await api().delete(`/api/instructions/${body.data._id}`).set('Authorization', auth).expect(200);
  });
});

describe('Medical profile', () => {
  it('returns null before creation, then upserts a single profile', async () => {
    const { auth } = await registerUser();
    const empty = await api().get('/api/medical').set('Authorization', auth).expect(200);
    expect(empty.body.data).toBeNull();

    await api().put('/api/medical').set('Authorization', auth).send({ bloodGroup: 'O+', allergies: ['Penicillin'] }).expect(200);
    const second = await api()
      .put('/api/medical')
      .set('Authorization', auth)
      .send({ doctors: [{ name: 'Dr. Rao', specialty: 'GP' }] })
      .expect(200);

    expect(second.body.data.bloodGroup).toBe('O+');
    expect(second.body.data.doctors[0].name).toBe('Dr. Rao');

    await api().put('/api/medical').set('Authorization', auth).send({ bloodGroup: 'Z+' }).expect(400);
    await api().delete('/api/medical').set('Authorization', auth).expect(200);
  });
});
