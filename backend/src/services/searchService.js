import {
  contactRepository,
  documentRepository,
  instructionRepository,
  reminderRepository,
} from '../repositories/index.js';
import { buildSearchFilter } from '../utils/query.js';

const PER_TYPE_LIMIT = 5;

/** Global search across every module, scoped to the current user. */
export const searchService = {
  async search(userId, q) {
    if (!q || q.trim().length < 2) return { documents: [], contacts: [], reminders: [], instructions: [] };

    const scoped = (fields) => ({ user: userId, ...buildSearchFilter(q, fields) });
    const opts = (select) => ({ limit: PER_TYPE_LIMIT, select, sort: { updatedAt: -1 } });

    const [documents, contacts, reminders, instructions] = await Promise.all([
      documentRepository.find(scoped(['title', 'description', 'tags']), opts('title category expiryDate')),
      contactRepository.find(scoped(['name', 'relationship', 'email', 'phone']), opts('name relationship phone')),
      reminderRepository.find(scoped(['title', 'notes']), opts('title dueDate status')),
      instructionRepository.find(scoped(['title', 'content']), opts('title category')),
    ]);

    return { documents, contacts, reminders, instructions };
  },
};
