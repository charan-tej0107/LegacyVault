import { env } from '../config/env.js';
import { userRepository } from '../repositories/index.js';
import { ApiError } from '../utils/ApiError.js';
import { generateResetToken, hashResetToken, signToken } from '../utils/token.js';
import { activityService } from './activityService.js';

const RESET_TOKEN_TTL_MS = 15 * 60 * 1000;

// After this many wrong passwords in a row, the account refuses logins for LOCK_MS,
// whichever network address they come from (the per-IP authLimiter can't stop that).
export const MAX_FAILED_LOGINS = 10;
export const LOCK_MS = 15 * 60 * 1000;
const authPayload = (user) => ({ token: signToken(user), user });

/** Counts a wrong password atomically (safe under parallel requests) and locks the account at the limit. */
async function recordFailedLogin(userId) {
  const updated = await userRepository.findOneAndUpdate(
    { _id: userId },
    { $inc: { failedLoginAttempts: 1 } },
    { projection: '+failedLoginAttempts' },
  );
  if (updated && updated.failedLoginAttempts >= MAX_FAILED_LOGINS) {
    await userRepository.updateOne(
      { _id: userId },
      { failedLoginAttempts: 0, lockUntil: new Date(Date.now() + LOCK_MS) },
    );
  }
}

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
    const user = await userRepository.findOne({ email }, '+password +failedLoginAttempts +lockUntil');
    // Same message for unknown email and wrong password: don't reveal which accounts exist.
    if (!user) throw ApiError.unauthorized('Invalid email or password');

    if (user.lockUntil && user.lockUntil > new Date()) {
      const minutes = Math.ceil((user.lockUntil - Date.now()) / 60000);
      throw ApiError.tooManyRequests(`Too many failed login attempts. Try again in ${minutes} minute(s) or reset your password.`);
    }

    if (!(await user.comparePassword(password))) {
      await recordFailedLogin(user._id);
      throw ApiError.unauthorized('Invalid email or password');
    }

    if (user.failedLoginAttempts || user.lockUntil) {
      await userRepository.updateOne({ _id: user._id }, { failedLoginAttempts: 0, lockUntil: null });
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
    // Proving access to the email also lifts a login lock.
    user.failedLoginAttempts = 0;
    user.lockUntil = null;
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
