import mongoose from 'mongoose';
import { REMINDER_CATEGORIES, REMINDER_PRIORITIES, REMINDER_STATUSES } from '../config/constants.js';

const reminderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    dueDate: { type: Date, required: true },
    priority: { type: String, enum: REMINDER_PRIORITIES, default: 'medium' },
    category: { type: String, enum: REMINDER_CATEGORIES, default: 'other' },
    notes: { type: String, trim: true, maxlength: 1000, default: '' },
    status: { type: String, enum: REMINDER_STATUSES, default: 'pending' },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true, versionKey: false },
);

reminderSchema.index({ user: 1, status: 1, dueDate: 1 });

export const Reminder = mongoose.model('Reminder', reminderSchema);
