import { env } from '../config/env.js';
import { userRepository } from '../repositories/index.js';
import { ApiError } from '../utils/ApiError.js';
import { generateResetToken, hashResetToken, signToken } from '../utils/token.js';
import { activityService } from './activityService.js';

const RESET_TOKEN_TTL_MS = 15 * 60 * 1000;
const authPayload = (user) => ({ token: signToken(user), user });

export const authService = {
  async register({ name, email, password }) {
    const existing = await userRepository.findOne({ email });
    if (existing) throw ApiError.conflict('An account with this email already exists');

    const user = await userRepository.create({ name, email, password });
    await activityService.record({
      userId: user._id,
      action: 'created',
      entityType: 'account',
      entityId: user._id,
      message: 'Created your LegacyVault account',
      notify: true,
      link: '/app/dashboard',
      type: 'info',
    });
    return authPayload(user);
  },

  async login({ email, password }) {
    const user = await userRepository.findOne({ email }, '+password');
    // Same message for unknown email and wrong password: don't reveal which accounts exist.
    if (!user || !(await user.comparePassword(password))) {
      throw ApiError.unauthorized('Invalid email or password');
    }
    return authPayload(user);
  },

  /**
   * MOCK forgot-password flow: a real product would email the reset link.
   * Outside production the token is returned in the response so the flow can be demoed.
   */
  async forgotPassword(email) {
    const result = { message: 'If an account exists for this email, a reset link has been sent' };
    const user = await userRepository.findOne({ email });
    if (!user) return result;

    const { token, hashed } = generateResetToken();
    user.passwordResetToken = hashed;
    user.passwordResetExpires = new Date(Date.now() + RESET_TOKEN_TTL_MS);
    await user.save();

    if (!env.isProduction) result.resetToken = token;
    return result;
  },

  async resetPassword(token, password) {
    const user = await userRepository.findOne(
      { passwordResetToken: hashResetToken(token), passwordResetExpires: { $gt: new Date() } },
      '+passwordResetToken +passwordResetExpires',
    );
    if (!user) throw ApiError.badRequest('Reset link is invalid or has expired');

    user.password = password;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();
    return authPayload(user);
  },

  async changePassword(userId, { currentPassword, newPassword }) {
    const user = await userRepository.findOne({ _id: userId }, '+password');
    if (!(await user.comparePassword(currentPassword))) {
      throw ApiError.badRequest('Current password is incorrect');
    }
    user.password = newPassword;
    await user.save();
    await activityService.record({
      userId,
      action: 'updated',
      entityType: 'account',
      entityId: user._id,
      message: 'Changed your password',
      notify: true,
      type: 'info',
    });
    // Issue a fresh token carrying the new tokenVersion; older tokens are now rejected.
    return authPayload(user);
  },
};
