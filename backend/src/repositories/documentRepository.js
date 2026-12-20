import mongoose from 'mongoose';
import { Document } from '../models/index.js';
import { BaseRepository } from './BaseRepository.js';

class DocumentRepository extends BaseRepository {
  constructor() {
    super(Document);
  }

  async totalStorage(userId) {
    const [result] = await this.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(userId) } },
      { $group: { _id: null, bytes: { $sum: '$file.size' } } },
    ]);
    return result?.bytes ?? 0;
  }

  categoryBreakdown(userId) {
    return this.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(userId) } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $project: { _id: 0, category: '$_id', count: 1 } },
    ]);
  }

  monthlyUploads(userId, since) {
    return this.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(userId), createdAt: { $gte: since } } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
    ]);
  }

  /** Returns stored file names so files can be removed from disk (e.g. on account deletion). */
  async storedFileNames(userId) {
    const docs = await this.model.find({ user: userId }).select('file.storedName').lean();
    return docs.map((d) => d.file?.storedName).filter(Boolean);
  }
}

export const documentRepository = new DocumentRepository();
