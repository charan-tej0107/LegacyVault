import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { LANGUAGES, THEMES } from '../config/constants.js';

const SALT_ROUNDS = 12;

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 8, select: false },
    phone: { type: String, trim: true, default: '' },
    address: { type: String, trim: true, maxlength: 300, default: '' },
    timezone: { type: String, trim: true, default: 'UTC' },
    language: { type: String, enum: LANGUAGES, default: 'en' },
    avatar: { type: String, default: '' }, // stored file name inside uploads/avatars
    preferences: {
      theme: { type: String, enum: THEMES, default: 'light' },
      notifications: {
        inApp: { type: Boolean, default: true },
        reminderAlerts: { type: Boolean, default: true },
        weeklySummary: { type: Boolean, default: false },
      },
    },
    passwordChangedAt: { type: Date, select: false },
    // Embedded in every JWT. Bumped on each password change, which instantly
    // invalidates all previously issued tokens (no timestamp/clock comparisons).
    tokenVersion: { type: Number, default: 0 },
    passwordResetToken: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
    // Per-account brute-force protection (see authService.login).
    failedLoginAttempts: { type: Number, default: 0, select: false },
    lockUntil: { type: Date, default: null, select: false },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform(_doc, ret) {
        delete ret.password;
        delete ret.passwordResetToken;
        delete ret.passwordResetExpires;
        delete ret.passwordChangedAt;
        delete ret.tokenVersion;
        delete ret.failedLoginAttempts;
        delete ret.lockUntil;
        delete ret.__v;
        delete ret.id;
        return ret;
      },
    },
  },
);

userSchema.virtual('avatarUrl').get(function avatarUrl() {
  return this.avatar ? `/uploads/avatars/${this.avatar}` : null;
});

userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, SALT_ROUNDS);
  // On a password change (not first creation), revoke every token issued so far.
  if (!this.isNew) {
    this.passwordChangedAt = new Date();
    this.tokenVersion = (this.tokenVersion ?? 0) + 1;
  }
});

userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

export const User = mongoose.model('User', userSchema);
