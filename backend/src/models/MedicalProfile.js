import mongoose from 'mongoose';
import { BLOOD_GROUPS } from '../config/constants.js';

const doctorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    specialty: { type: String, trim: true, maxlength: 80, default: '' },
    phone: { type: String, trim: true, default: '' },
  },
  { _id: false },
);

const medicalProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    bloodGroup: { type: String, enum: BLOOD_GROUPS, default: 'Unknown' },
    allergies: { type: [String], default: [] },
    medications: { type: [String], default: [] },
    doctors: { type: [doctorSchema], default: [] },
    hospital: {
      name: { type: String, trim: true, default: '' },
      address: { type: String, trim: true, default: '' },
      phone: { type: String, trim: true, default: '' },
    },
    emergencyNotes: { type: String, trim: true, maxlength: 2000, default: '' },
  },
  { timestamps: true, versionKey: false },
);

export const MedicalProfile = mongoose.model('MedicalProfile', medicalProfileSchema);
