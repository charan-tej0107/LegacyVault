import { authService } from '../services/authService.js';
import { sendSuccess } from '../utils/response.js';
import { validBody } from './createResourceController.js';

export const authController = {
  async register(req, res) {
    const data = await authService.register(validBody(req));
    sendSuccess(res, { status: 201, message: 'Account created', data });
  },

  async login(req, res) {
    const data = await authService.login(validBody(req));
    sendSuccess(res, { message: 'Logged in', data });
  },

  /** JWTs are stateless: the client discards its token. Kept for a complete auth API. */
  logout(_req, res) {
    sendSuccess(res, { message: 'Logged out' });
  },

  me(req, res) {
    sendSuccess(res, { data: req.user });
  },

  async forgotPassword(req, res) {
    const { message, resetToken } = await authService.forgotPassword(req.body.email);
    sendSuccess(res, { message, data: resetToken ? { resetToken } : null });
  },

  async resetPassword(req, res) {
    const data = await authService.resetPassword(req.body.token, req.body.password);
    sendSuccess(res, { message: 'Password has been reset', data });
  },

  async changePassword(req, res) {
    const data = await authService.changePassword(req.user._id, validBody(req));
    sendSuccess(res, { message: 'Password changed', data });
  },
};
