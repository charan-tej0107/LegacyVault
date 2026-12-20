import toast from 'react-hot-toast';

/**
 * Maps API validation errors ({ field, message }[]) onto react-hook-form fields.
 * Falls back to a toast when the error isn't tied to a specific field.
 */
export function applyServerErrors(error, setError) {
  if (error?.errors?.length && setError) {
    error.errors.forEach(({ field, message }) => setError(field, { type: 'server', message }));
    return;
  }
  toast.error(error?.message || 'Something went wrong');
}

/** Common react-hook-form rule sets, mirrored from backend validators. */
export const rules = {
  required: (label) => ({ required: `${label} is required` }),
  email: {
    pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email address' },
  },
  phone: {
    pattern: { value: /^\+?[\d\s()-]{7,20}$/, message: 'Enter a valid phone number' },
  },
  password: {
    required: 'Password is required',
    minLength: { value: 8, message: 'Password must be at least 8 characters' },
    validate: {
      letter: (v) => /[A-Za-z]/.test(v) || 'Password must contain a letter',
      number: (v) => /\d/.test(v) || 'Password must contain a number',
    },
  },
};
