import { motion } from 'framer-motion';

/** Animated circular progress used for the Legacy Readiness Score. */
export function ProgressRing({ value, size = 140, stroke = 12, label = 'Ready' }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, value));
  const color = clamped >= 75 ? '#059669' : clamped >= 40 ? '#d97706' : '#dc2626';

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={radius} strokeWidth={stroke} className="fill-none stroke-subtle" />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={stroke}
          fill="none"
          stroke={color}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference * (1 - clamped / 100) }}
          transition={{ duration: 1, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center" role="img" aria-label={`${clamped}% ${label}`}>
        <span className="text-3xl font-bold tracking-tight text-ink">{clamped}%</span>
        <span className="text-xs font-medium text-muted">{label}</span>
      </div>
    </div>
  );
}
