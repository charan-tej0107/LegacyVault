import {
  activityRepository,
  contactRepository,
  documentRepository,
  instructionRepository,
  medicalRepository,
  notificationRepository,
  reminderRepository,
  userRepository,
} from '../repositories/index.js';
import { ApiError } from '../utils/ApiError.js';
import { avatarPath, documentPath, removeFile } from '../utils/files.js';
import { activityService } from './activityService.js';

const PROFILE_FIELDS = ['name', 'email', 'phone', 'address', 'timezone', 'language'];

const pick = (obj, keys) => Object.fromEntries(keys.filter((k) => obj[k] !== undefined).map((k) => [k, obj[k]]));

const logProfile = (userId, message, notify = true) =>
  activityService.record({
    userId,
    action: 'updated',
    entityType: 'profile',
    entityId: userId,
    message,
    notify,
    link: '/app/profile',
    type: 'info',
  });

export const profileService = {
  async update(user, data) {
    const updates = pick(data, PROFILE_FIELDS);
    if (updates.email && updates.email !== user.email) {
      const taken = await userRepository.findOne({ email: updates.email, _id: { $ne: user._id } });
      if (taken) throw ApiError.conflict('An account with this email already exists');
    }
    user.set(updates);
    await user.save();
    await logProfile(user._id, 'Updated your profile');
    return user;
  },

  async updateAvatar(user, file) {
    if (!file) throw ApiError.badRequest('An image file is required');
    const previous = user.avatar;
    user.avatar = file.filename;
    await user.save();
    if (previous) await removeFile(avatarPath(previous));
    await logProfile(user._id, 'Updated your profile photo', false);
    return user;
  },

  async removeAvatar(user) {
    if (user.avatar) await removeFile(avatarPath(user.avatar));
    user.avatar = '';
    await user.save();
    return user;
  },

  async updatePreferences(user, { theme, notifications }) {
    if (theme) user.set('preferences.theme', theme);
    if (notifications) {
      for (const [key, value] of Object.entries(notifications)) {
        user.set(`preferences.notifications.${key}`, value);
      }
    }
    await user.save();
    return user;
  },

  /** Permanently deletes the account, all owned records and uploaded files. */
  async deleteAccount(userId, password) {
    const user = await userRepository.findOne({ _id: userId }, '+password');
    if (!(await user.comparePassword(password))) throw ApiError.badRequest('Password is incorrect');

    const storedFiles = await documentRepository.storedFileNames(userId);
    const owned = { user: userId };
    await Promise.all([
      documentRepository.deleteMany(owned),
      contactRepository.deleteMany(owned),
      medicalRepository.deleteMany(owned),
      instructionRepository.deleteMany(owned),
      reminderRepository.deleteMany(owned),
      activityRepository.deleteMany(owned),
      notificationRepository.deleteMany(owned),
    ]);
    await Promise.all(storedFiles.map((name) => removeFile(documentPath(name))));
    if (user.avatar) await removeFile(avatarPath(user.avatar));
    await userRepository.deleteOne({ _id: userId });
  },
};
