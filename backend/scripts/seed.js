/**
 * Seeds a demo account with realistic sample data.
 *   node scripts/seed.js          (uses MONGO_URI from .env)
 * Also used automatically by `npm run dev:memory`.
 *
 * Demo login: demo@legacyvault.app / Demo@1234
 */
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

export const DEMO_EMAIL = 'demo@legacyvault.app';
export const DEMO_PASSWORD = 'Demo@1234';

const DAY = 24 * 60 * 60 * 1000;
const daysFromNow = (n) => new Date(Date.now() + n * DAY);

/**
 * The demo profile is intentionally incomplete (no address, no doctor/hospital)
 * so the Legacy Readiness Score shows suggestions instead of a perfect 100%.
 */
export async function seedDemoData() {
  const { ActivityLog, Contact, Document, Instruction, MedicalProfile, Notification, Reminder, User } = await import(
    '../src/models/index.js'
  );
  const { documentsDir, documentPath } = await import('../src/utils/files.js');

  if (await User.findOne({ email: DEMO_EMAIL })) return { skipped: true };

  const user = await User.create({
    name: 'Alex Carter',
    email: DEMO_EMAIL,
    password: DEMO_PASSWORD,
    phone: '+91 98765 43210',
    timezone: 'Asia/Kolkata',
  });

  await fs.mkdir(documentsDir, { recursive: true });
  const docSpecs = [
    { title: 'Passport', category: 'identity', tags: ['travel', 'government'], expiryDate: daysFromNow(45), ageDays: 150 },
    { title: 'Health Insurance Policy', category: 'insurance', tags: ['family', 'health'], expiryDate: daysFromNow(18), ageDays: 120 },
    { title: 'Vehicle Insurance', category: 'insurance', tags: ['car'], expiryDate: daysFromNow(-5), ageDays: 95 },
    { title: 'Degree Certificate', category: 'education', tags: ['university'], ageDays: 80 },
    { title: 'Blood Test Report 2026', category: 'medical', tags: ['lab'], ageDays: 40 },
    { title: 'Apartment Sale Deed', category: 'property', tags: ['home', 'legal'], ageDays: 30 },
    { title: 'Offer Letter', category: 'employment', tags: ['job'], ageDays: 12 },
    { title: 'Driving License', category: 'identity', tags: ['government'], expiryDate: daysFromNow(210), ageDays: 3 },
  ];

  for (const spec of docSpecs) {
    const storedName = `${crypto.randomUUID()}.txt`;
    const content = `LegacyVault sample document: ${spec.title}\nThis placeholder file was created by the seed script.\n`;
    await fs.writeFile(documentPath(storedName), content);
    const createdAt = new Date(Date.now() - spec.ageDays * DAY);
    await Document.create({
      user: user._id,
      title: spec.title,
      category: spec.category,
      description: `Scanned copy of my ${spec.title.toLowerCase()}.`,
      tags: spec.tags,
      expiryDate: spec.expiryDate ?? null,
      file: {
        originalName: `${spec.title.replace(/\s+/g, '_')}.txt`,
        storedName,
        mimeType: 'text/plain',
        size: Buffer.byteLength(content),
      },
      createdAt,
      updatedAt: createdAt,
    });
  }

  await Contact.insertMany([
    { user: user._id, name: 'Priya Carter', relationship: 'Spouse', phone: '+91 99887 66554', email: 'priya@example.com', priority: 'high', notes: 'Has a spare key to the locker.' },
    { user: user._id, name: 'Rahul Mehta', relationship: 'Brother', phone: '+91 91234 56789', email: 'rahul@example.com', priority: 'medium' },
    { user: user._id, name: 'Dr. Ananya Rao', relationship: 'Family doctor', phone: '+91 90000 11122', priority: 'low' },
  ]);

  await MedicalProfile.create({
    user: user._id,
    bloodGroup: 'O+',
    allergies: ['Penicillin'],
    medications: ['Vitamin D 1000 IU'],
    emergencyNotes: 'Allergic to penicillin. Contact Priya first.',
  });

  await Instruction.insertMany([
    {
      user: user._id,
      title: 'Where to find important papers',
      category: 'family',
      pinned: true,
      content:
        '## Physical documents\n- Property papers are in the **blue folder** in the study.\n- Bank locker key is with Priya.\n\n## Digital\nAll scanned copies are in this vault.',
    },
    {
      user: user._id,
      title: 'Insurance claims',
      category: 'insurance',
      content: 'Health insurance is via employer. Call the TPA helpline on the back of the card and quote the policy number.',
    },
  ]);

  await Reminder.insertMany([
    { user: user._id, title: 'Renew health insurance', dueDate: daysFromNow(14), priority: 'high', category: 'insurance' },
    { user: user._id, title: 'Passport renewal', dueDate: daysFromNow(40), priority: 'medium', category: 'passport' },
    { user: user._id, title: 'Annual health checkup', dueDate: daysFromNow(60), priority: 'low', category: 'checkup' },
    { user: user._id, title: 'Pay property tax', dueDate: daysFromNow(-20), priority: 'medium', category: 'property-tax', status: 'completed', completedAt: daysFromNow(-21) },
  ]);

  const activity = [
    ['uploaded', 'document', 'Uploaded "Driving License"', 3],
    ['updated', 'medical', 'Updated medical profile', 5],
    ['created', 'reminder', 'Created reminder "Renew health insurance"', 6],
    ['created', 'contact', 'Added Priya Carter to your Trusted Circle', 9],
    ['uploaded', 'document', 'Uploaded "Offer Letter"', 12],
  ];
  await ActivityLog.insertMany(
    activity.map(([action, entityType, message, ageDays]) => ({
      user: user._id,
      action,
      entityType,
      message,
      createdAt: new Date(Date.now() - ageDays * DAY),
    })),
  );

  await Notification.insertMany([
    { user: user._id, message: 'Health Insurance Policy expires in 18 days', type: 'warning', link: '/app/vault' },
    { user: user._id, message: 'Welcome to LegacyVault! Start by uploading your ID.', type: 'info', link: '/app/vault' },
  ]);

  return { skipped: false };
}

// Allow running directly: `node scripts/seed.js`
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { env } = await import('../src/config/env.js');
  const { connectDB, disconnectDB } = await import('../src/config/db.js');
  try {
    await connectDB(env.mongoUri);
    const result = await seedDemoData();
    console.log(result.skipped ? 'Demo user already exists, nothing to do.' : `Seeded demo user: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
  } catch (err) {
    console.error(`Seeding failed: ${err.message}`);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
}
