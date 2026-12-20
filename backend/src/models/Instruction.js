import mongoose from 'mongoose';
import { INSTRUCTION_CATEGORIES } from '../config/constants.js';

const instructionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    category: { type: String, enum: INSTRUCTION_CATEGORIES, default: 'other' },
    content: { type: String, required: true, maxlength: 20000 }, // Markdown
    pinned: { type: Boolean, default: false },
  },
  { timestamps: true, versionKey: false },
);

export const Instruction = mongoose.model('Instruction', instructionSchema);
