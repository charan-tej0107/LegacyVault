import { activityService } from '../services/activityService.js';
import { dashboardService } from '../services/dashboardService.js';
import { notificationService } from '../services/notificationService.js';
import { readinessService } from '../services/readinessService.js';
import { searchService } from '../services/searchService.js';
import { sendSuccess } from '../utils/response.js';

export const activityController = {
  async list(req, res) {
    const { items, pagination } = await activityService.list(req.user._id, req.query);
    sendSuccess(res, { data: items, pagination });
  },
};

export const dashboardController = {
  async summary(req, res) {
    sendSuccess(res, { data: await dashboardService.summary(req.user) });
  },

  async readiness(req, res) {
    sendSuccess(res, { data: await readinessService.calculate(req.user) });
  },
};

export const searchController = {
  async search(req, res) {
    sendSuccess(res, { data: await searchService.search(req.user._id, req.query.q) });
  },
};

export const notificationController = {
  async list(req, res) {
    sendSuccess(res, { data: await notificationService.list(req.user._id) });
  },

  async markRead(req, res) {
    sendSuccess(res, { data: await notificationService.markRead(req.user._id, req.params.id) });
  },

  async markAllRead(req, res) {
    await notificationService.markAllRead(req.user._id);
    sendSuccess(res, { message: 'All notifications marked as read' });
  },

  async clear(req, res) {
    await notificationService.clear(req.user._id);
    sendSuccess(res, { message: 'Notifications cleared' });
  },
};
