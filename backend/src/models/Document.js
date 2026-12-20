import mongoose from 'mongoose';
import { DOCUMENT_CATEGORIES } from '../config/constants.js';

const fileSchema = new mongoose.Schema(
  {
    originalName: { type: String, required: true },
    storedName: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
  },
  { _id: false },
);

const documentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    category: { type: String, enum: DOCUMENT_CATEGORIES, required: true },
    description: { type: String, trim: true, maxlength: 1000, default: '' },
    tags: { type: [String], default: [] },
    expiryDate: { type: Date, default: null },
    file: { type: fileSchema, required: true },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        // Never expose the on-disk file name; files are served via an authenticated endpoint.
        if (ret.file) delete ret.file.storedName;
        delete ret.__v;
        return ret;
      },
    },
  },
);

documentSchema.index({ user: 1, createdAt: -1 });
documentSchema.index({ user: 1, expiryDate: 1 });

export const Document = mongoose.model('Document', documentSchema);
