/** Design tokens used from JavaScript (charts, inline SVG). CSS tokens live in index.css. */
export const palette = {
  emerald: '#059669',
  emeraldLight: '#34d399',
  navy: '#0d1730',
  amber: '#d97706',
  red: '#dc2626',
  sky: '#0284c7',
  slate: '#94a3b8',
};

/** Shared Framer Motion presets so animations feel consistent and subtle. */
export const motionPresets = {
  page: {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.25, ease: 'easeOut' },
  },
  listItem: (i = 0) => ({
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.25, delay: Math.min(i * 0.04, 0.3), ease: 'easeOut' },
  }),
};
