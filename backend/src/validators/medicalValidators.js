import { body } from 'express-validator';
import { BLOOD_GROUPS } from '../config/constants.js';
import { PHONE_REGEX } from './common.js';

const stringList = (name, label) => [
  body(name).optional().isArray({ max: 30 }).withMessage(`${label} must be a list of up to 30 items`),
  body(`${name}.*`).isString().trim().notEmpty().isLength({ max: 100 }).withMessage(`Each ${label.toLowerCase()} item must be 1–100 characters`),
];

export const medicalRules = [
  body('bloodGroup').optional().isIn(BLOOD_GROUPS).withMessage('Invalid blood group'),
  ...stringList('allergies', 'Allergies'),
  ...stringList('medications', 'Medications'),
  body('doctors').optional().isArray({ max: 10 }).withMessage('Up to 10 doctors'),
  body('doctors.*.name').isString().trim().notEmpty().withMessage('Doctor name is required').isLength({ max: 80 }),
  body('doctors.*.specialty').optional().isString().trim().isLength({ max: 80 }),
  body('doctors.*.phone').optional({ values: 'falsy' }).isString().trim().matches(PHONE_REGEX).withMessage('Enter a valid doctor phone number'),
  body('hospital.name').optional().isString().trim().isLength({ max: 120 }),
  body('hospital.address').optional().isString().trim().isLength({ max: 300 }),
  body('hospital.phone').optional({ values: 'falsy' }).isString().trim().matches(PHONE_REGEX).withMessage('Enter a valid hospital phone number'),
  body('emergencyNotes').optional().isString().trim().isLength({ max: 2000 }).withMessage('Emergency notes are too long'),
];
