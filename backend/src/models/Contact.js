import mongoose from 'mongoose';
import { CONTACT_PRIORITIES } from '../config/constants.js';

const contactSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    relationship: { type: String, required: true, trim: true, maxlength: 50 },
    phone: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true, default: '' },
    priority: { type: String, enum: CONTACT_PRIORITIES, default: 'medium' },
    notes: { type: String, trim: true, maxlength: 1000, default: '' },
  },
  { timestamps: true, versionKey: false },
);

export const Contact = mongoose.model('Contact', contactSchema);
