import { reminderRepository } from '../repositories/index.js';
import { createResourceService } from './createResourceService.js';

const base = createResourceService({
  repository: reminderRepository,
  entityType: 'reminder',
  label: 'Reminder',
  searchFields: ['title', 'notes'],
  sortable: ['dueDate', 'priority', 'title', 'createdAt'],
  defaultSort: 'dueDate',
  filterKeys: ['status', 'priority', 'category'],
  link: '/app/reminders',
  messages: {
    created: (r) => `Created reminder "${r.title}"`,
    updated: (r) => `Edited reminder "${r.title}"`,
    completed: (r) => `Completed reminder "${r.title}"`,
    deleted: (r) => `Deleted reminder "${r.title}"`,
  },
});

export const reminderService = {
  ...base,

  /** Keeps completedAt in sync with status and logs completion as its own activity. */
  async update(userId, id, data) {
    const existing = await base.getOwned(userId, id);
    const update = { ...data };
    let action = 'updated';

    if (data.status === 'completed' && existing.status !== 'completed') {
      update.completedAt = new Date();
      action = 'completed';
    } else if (data.status === 'pending') {
      update.completedAt = null;
    }
    return base.update(userId, id, update, { action });
  },

  upcoming(userId, limit = 5) {
    return reminderRepository.find({ user: userId, status: 'pending' }, { sort: { dueDate: 1 }, limit });
  },
};
