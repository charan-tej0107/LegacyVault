import { profileService } from '../services/profileService.js';
import { sendSuccess } from '../utils/response.js';
import { validBody } from './createResourceController.js';

export const profileController = {
  get(req, res) {
    sendSuccess(res, { data: req.user });
  },

  async update(req, res) {
    const user = await profileService.update(req.user, validBody(req));
    sendSuccess(res, { message: 'Profile updated', data: user });
  },

  async updateAvatar(req, res) {
    const user = await profileService.updateAvatar(req.user, req.file);
    sendSuccess(res, { message: 'Profile photo updated', data: user });
  },

  async removeAvatar(req, res) {
    const user = await profileService.removeAvatar(req.user);
    sendSuccess(res, { message: 'Profile photo removed', data: user });
  },

  async updatePreferences(req, res) {
    const user = await profileService.updatePreferences(req.user, validBody(req));
    sendSuccess(res, { message: 'Preferences saved', data: user });
  },

  async deleteAccount(req, res) {
    await profileService.deleteAccount(req.user._id, req.body.password);
    sendSuccess(res, { message: 'Account deleted' });
  },
};
