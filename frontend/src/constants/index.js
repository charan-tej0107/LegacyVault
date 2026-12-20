import {
  Briefcase,
  CalendarClock,
  FileHeart,
  GraduationCap,
  House,
  IdCard,
  Landmark,
  ShieldCheck,
  UserRound,
} from 'lucide-react';

export const APP_NAME = 'LegacyVault';

/** Document categories. Keys must match the backend enum. */
export const DOCUMENT_CATEGORIES = [
  { value: 'identity', label: 'Identity', icon: IdCard, color: '#059669' },
  { value: 'medical', label: 'Medical', icon: FileHeart, color: '#e11d48' },
  { value: 'insurance', label: 'Insurance', icon: ShieldCheck, color: '#0284c7' },
  { value: 'education', label: 'Education', icon: GraduationCap, color: '#7c3aed' },
  { value: 'property', label: 'Property', icon: House, color: '#d97706' },
  { value: 'finance', label: 'Finance', icon: Landmark, color: '#0d9488' },
  { value: 'employment', label: 'Employment', icon: Briefcase, color: '#4f46e5' },
  { value: 'personal', label: 'Personal', icon: UserRound, color: '#64748b' },
];
export const categoryMeta = (value) => DOCUMENT_CATEGORIES.find((c) => c.value === value) ?? DOCUMENT_CATEGORIES[7];

export const MAX_DOCUMENT_MB = 10;
export const MAX_AVATAR_MB = 2;
export const DOCUMENT_ACCEPT = '.pdf,.jpg,.jpeg,.png,.webp,.txt,.doc,.docx';
export const DOCUMENT_EXTENSIONS = DOCUMENT_ACCEPT.split(',');
export const AVATAR_ACCEPT = '.jpg,.jpeg,.png,.webp';

export const CONTACT_PRIORITIES = [
  { value: 'high', label: 'Primary', tone: 'emerald' },
  { value: 'medium', label: 'Secondary', tone: 'sky' },
  { value: 'low', label: 'Backup', tone: 'slate' },
];

export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'];

export const INSTRUCTION_CATEGORIES = [
  { value: 'insurance', label: 'Insurance' },
  { value: 'family', label: 'Family' },
  { value: 'property', label: 'Property' },
  { value: 'financial', label: 'Financial' },
  { value: 'business', label: 'Business continuity' },
  { value: 'other', label: 'Other' },
];

export const REMINDER_CATEGORIES = [
  { value: 'passport', label: 'Passport renewal' },
  { value: 'insurance', label: 'Insurance renewal' },
  { value: 'license', label: 'Driving license' },
  { value: 'property-tax', label: 'Property tax' },
  { value: 'emi', label: 'EMI / Loan' },
  { value: 'checkup', label: 'Annual checkup' },
  { value: 'other', label: 'Other' },
];
export const REMINDER_PRIORITIES = [
  { value: 'high', label: 'High', tone: 'red' },
  { value: 'medium', label: 'Medium', tone: 'amber' },
  { value: 'low', label: 'Low', tone: 'slate' },
];

export const ENTITY_LABELS = {
  document: 'Documents',
  contact: 'Trusted Circle',
  medical: 'Medical',
  instruction: 'Instructions',
  reminder: 'Reminders',
  profile: 'Profile',
  account: 'Account',
};

export const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'hi', label: 'हिन्दी (Hindi)' },
  { value: 'te', label: 'తెలుగు (Telugu)' },
  { value: 'ta', label: 'தமிழ் (Tamil)' },
  { value: 'es', label: 'Español' },
  { value: 'fr', label: 'Français' },
  { value: 'de', label: 'Deutsch' },
];

export const TIMEZONES = typeof Intl.supportedValuesOf === 'function' ? Intl.supportedValuesOf('timeZone') : ['UTC'];

export const REMINDER_ICON = CalendarClock;
