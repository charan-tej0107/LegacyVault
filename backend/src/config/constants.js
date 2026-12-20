/** Domain enums shared by models, validators and services. */

export const DOCUMENT_CATEGORIES = [
  'identity',
  'medical',
  'insurance',
  'education',
  'property',
  'finance',
  'employment',
  'personal',
];

export const CONTACT_PRIORITIES = ['high', 'medium', 'low'];

export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'];

export const INSTRUCTION_CATEGORIES = ['insurance', 'family', 'property', 'financial', 'business', 'other'];

export const REMINDER_CATEGORIES = [
  'passport',
  'insurance',
  'license',
  'property-tax',
  'emi',
  'checkup',
  'other',
];
export const REMINDER_PRIORITIES = ['low', 'medium', 'high'];
export const REMINDER_STATUSES = ['pending', 'completed'];

export const ACTIVITY_ACTIONS = ['created', 'updated', 'deleted', 'uploaded', 'completed'];
export const ENTITY_TYPES = ['document', 'contact', 'medical', 'instruction', 'reminder', 'profile', 'account'];

export const NOTIFICATION_TYPES = ['success', 'info', 'warning'];

export const THEMES = ['light', 'dark', 'system'];
export const LANGUAGES = ['en', 'hi', 'te', 'ta', 'es', 'fr', 'de'];

/** Allowed upload types: MIME type -> permitted extensions. */
export const DOCUMENT_MIME_TYPES = {
  'application/pdf': ['.pdf'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
  'text/plain': ['.txt'],
  'application/msword': ['.doc'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
};

export const AVATAR_MIME_TYPES = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
};
