import { notificationRepository, userRepository } from '../repositories/index.js';
import { ApiError } from '../utils/ApiError.js';

const MAX_LISTED = 20;

export const notificationService = {
  /** Creates an in-app notification, respecting the user's notification preference. */
  async notify(userId, { message, type = 'info', link = '' }) {
    const user = await userRepository.findOne({ _id: userId }, 'preferences');
    if (user && user.preferences?.notifications?.inApp === false) return null;
    return notificationRepository.create({ user: userId, message, type, link });
  },

  async list(userId) {
    const [items, unreadCount] = await Promise.all([
      notificationRepository.find({ user: userId }, { limit: MAX_LISTED }),
      notificationRepository.count({ user: userId, read: false }),
    ]);
    return { items, unreadCount };
  },

  async markRead(userId, id) {
    const notification = await notificationRepository.findOne({ _id: id, user: userId });
    if (!notification) throw ApiError.notFound('Notification not found');
    notification.read = true;
    await notification.save();
    return notification;
  },

  markAllRead(userId) {
    return notificationRepository.updateMany({ user: userId, read: false }, { read: true });
  },

  clear(userId) {
    return notificationRepository.deleteMany({ user: userId });
  },
};
