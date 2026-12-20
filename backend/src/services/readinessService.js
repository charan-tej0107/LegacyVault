import {
  contactRepository,
  documentRepository,
  instructionRepository,
  medicalRepository,
  reminderRepository,
} from '../repositories/index.js';

const DOCUMENT_TARGET = 5;
const CONTACT_TARGET = 2;

/** Ratio (0..1) of how many of the given conditions are true. */
const ratio = (conditions) => conditions.filter(Boolean).length / conditions.length;

/**
 * Legacy Readiness Score: a weighted checklist (weights add up to 100).
 * Each check contributes `weight * progress`, where progress is 0..1 so users
 * get partial credit (e.g. 3 of 5 documents = 60% of that check's weight).
 */
function buildChecks({ user, docCount, hasIdentity, hasInsurance, medical, contactCount, reminderCount, instructionCount }) {
  const medicalProgress = medical
    ? ratio([
        medical.bloodGroup && medical.bloodGroup !== 'Unknown',
        medical.allergies.length > 0 || medical.medications.length > 0,
        medical.doctors.length > 0 || Boolean(medical.hospital?.name),
      ])
    : 0;

  return [
    {
      key: 'profile',
      label: 'Profile completed',
      weight: 15,
      progress: ratio([Boolean(user.phone), Boolean(user.address)]),
      suggestion: 'Add your phone number and address to your profile',
      link: '/app/profile',
    },
    {
      key: 'identity',
      label: 'Identity document uploaded',
      weight: 15,
      progress: hasIdentity ? 1 : 0,
      suggestion: 'Upload an identity document such as your passport',
      link: '/app/vault',
    },
    {
      key: 'insurance',
      label: 'Insurance document uploaded',
      weight: 10,
      progress: hasInsurance ? 1 : 0,
      suggestion: 'Upload your insurance policy document',
      link: '/app/vault',
    },
    {
      key: 'documents',
      label: `${DOCUMENT_TARGET}+ documents in your vault`,
      weight: 10,
      progress: Math.min(docCount / DOCUMENT_TARGET, 1),
      suggestion: `Upload ${Math.max(DOCUMENT_TARGET - docCount, 0)} more document(s) to your vault`,
      link: '/app/vault',
    },
    {
      key: 'medical',
      label: 'Medical profile completed',
      weight: 15,
      progress: medicalProgress,
      suggestion: 'Complete your medical profile (blood group, allergies, doctor)',
      link: '/app/medical',
    },
    {
      key: 'contacts',
      label: `${CONTACT_TARGET}+ trusted contacts added`,
      weight: 15,
      progress: Math.min(contactCount / CONTACT_TARGET, 1),
      suggestion:
        contactCount === 0 ? 'Add your first trusted contact' : 'Add one more trusted contact to your Trusted Circle',
      link: '/app/trusted-circle',
    },
    {
      key: 'reminders',
      label: 'Reminders configured',
      weight: 10,
      progress: reminderCount > 0 ? 1 : 0,
      suggestion: 'Set a reminder for an upcoming renewal',
      link: '/app/reminders',
    },
    {
      key: 'instructions',
      label: 'Personal instructions written',
      weight: 10,
      progress: instructionCount > 0 ? 1 : 0,
      suggestion: 'Write instructions for your family',
      link: '/app/instructions',
    },
  ];
}

export const readinessService = {
  async calculate(user) {
    const userId = user._id;
    const [docCount, hasIdentity, hasInsurance, medical, contactCount, reminderCount, instructionCount] =
      await Promise.all([
        documentRepository.count({ user: userId }),
        documentRepository.count({ user: userId, category: 'identity' }),
        documentRepository.count({ user: userId, category: 'insurance' }),
        medicalRepository.findOne({ user: userId }),
        contactRepository.count({ user: userId }),
        reminderRepository.count({ user: userId }),
        instructionRepository.count({ user: userId }),
      ]);

    const checks = buildChecks({
      user,
      docCount,
      hasIdentity: hasIdentity > 0,
      hasInsurance: hasInsurance > 0,
      medical,
      contactCount,
      reminderCount,
      instructionCount,
    }).map((check) => ({
      ...check,
      earned: Math.round(check.weight * check.progress),
      done: check.progress >= 1,
    }));

    const score = checks.reduce((sum, c) => sum + c.earned, 0);
    const suggestions = checks
      .filter((c) => !c.done)
      .sort((a, b) => b.weight - b.earned - (a.weight - a.earned))
      .map(({ key, suggestion, link }) => ({ key, text: suggestion, link }));

    return {
      score,
      checks: checks.map(({ key, label, weight, earned, done }) => ({ key, label, weight, earned, done })),
      suggestions,
    };
  },
};
