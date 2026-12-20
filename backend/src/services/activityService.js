import { ENTITY_TYPES } from '../config/constants.js';
import { activityRepository } from '../repositories/index.js';
import { logger } from '../utils/logger.js';
import { parseListQuery } from '../utils/query.js';
import { notificationService } from './notificationService.js';

export const activityService = {
  /**
   * Records an entry in the activity timeline and, optionally, an in-app notification.
   * Failures are logged but never break the user's main action.
   */
  async record({ userId, action, entityType, entityId = null, message, notify = false, link = '', type = 'success' }) {
    try {
      await activityRepository.create({ user: userId, action, entityType, entityId, message });
      if (notify) await notificationService.notify(userId, { message, type, link });
    } catch (err) {
      logger.warn('Failed to record activity', { error: err.message });
    }
  },

  list(userId, query) {
    const { page, limit } = parseListQuery(query);
    const filter = { user: userId };
    if (ENTITY_TYPES.includes(query.entityType)) filter.entityType = query.entityType;
    return activityRepository.paginate(filter, { page, limit: Math.max(limit, 20), sort: { createdAt: -1, _id: -1 } });
  },

  recent(userId, limit = 6) {
    return activityRepository.find({ user: userId }, { sort: { createdAt: -1, _id: -1 }, limit });
  },
};
