import { env } from '../config/env.js';
import { documentRepository } from '../repositories/index.js';
import { ApiError } from '../utils/ApiError.js';
import { documentPath, removeFile } from '../utils/files.js';
import { buildSearchFilter, parseListQuery } from '../utils/query.js';
import { activityService } from './activityService.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const EXPIRING_WINDOW_DAYS = 30;
const LINK = '/app/vault';

const toFileMeta = (file) => ({
  originalName: file.originalname,
  storedName: file.filename,
  mimeType: file.mimetype,
  size: file.size,
});

async function getOwned(userId, id) {
  const doc = await documentRepository.findOne({ _id: id, user: userId });
  if (!doc) throw ApiError.notFound('Document not found');
  return doc;
}

async function assertWithinQuota(userId, incomingBytes, replacedBytes = 0) {
  const used = await documentRepository.totalStorage(userId);
  const quota = env.storageQuotaMb * 1024 * 1024;
  if (used - replacedBytes + incomingBytes > quota) {
    throw ApiError.badRequest(`Storage quota of ${env.storageQuotaMb} MB exceeded`);
  }
}

export const documentService = {
  list(userId, query = {}) {
    const { page, limit, sort, q } = parseListQuery(query, {
      sortable: ['createdAt', 'updatedAt', 'title', 'expiryDate'],
      defaultSort: '-createdAt',
    });
    const filter = { user: userId, ...buildSearchFilter(q, ['title', 'description', 'tags']) };
    if (typeof query.category === 'string' && query.category) filter.category = query.category;

    const now = new Date();
    if (query.expiry === 'expired') filter.expiryDate = { $ne: null, $lt: now };
    if (query.expiry === 'expiring') {
      filter.expiryDate = { $gte: now, $lte: new Date(now.getTime() + EXPIRING_WINDOW_DAYS * DAY_MS) };
    }
    return documentRepository.paginate(filter, { page, limit, sort });
  },

  getById: getOwned,

  async create(userId, data, file) {
    if (!file) throw ApiError.badRequest('A file is required');
    await assertWithinQuota(userId, file.size);

    const doc = await documentRepository.create({ ...data, user: userId, file: toFileMeta(file) });
    await activityService.record({
      userId,
      action: 'uploaded',
      entityType: 'document',
      entityId: doc._id,
      message: `Uploaded "${doc.title}"`,
      notify: true,
      link: LINK,
    });
    return doc;
  },

  async update(userId, id, data, file) {
    const doc = await getOwned(userId, id);
    const previousFile = doc.file?.storedName;

    if (file) {
      await assertWithinQuota(userId, file.size, doc.file?.size ?? 0);
      doc.file = toFileMeta(file);
    }
    doc.set(data);
    await doc.save();

    // Only remove the old file once the new one is safely saved.
    if (file && previousFile) await removeFile(documentPath(previousFile));

    await activityService.record({
      userId,
      action: 'updated',
      entityType: 'document',
      entityId: doc._id,
      message: `Updated "${doc.title}"`,
    });
    return doc;
  },

  async remove(userId, id) {
    const doc = await getOwned(userId, id);
    await documentRepository.deleteOne({ _id: doc._id });
    await removeFile(documentPath(doc.file.storedName));
    await activityService.record({
      userId,
      action: 'deleted',
      entityType: 'document',
      entityId: doc._id,
      message: `Deleted "${doc.title}"`,
    });
  },

  /** Resolves the on-disk file for an authenticated download/preview. */
  async getFile(userId, id) {
    const doc = await getOwned(userId, id);
    return {
      path: documentPath(doc.file.storedName),
      mimeType: doc.file.mimeType,
      originalName: doc.file.originalName,
    };
  },
};
