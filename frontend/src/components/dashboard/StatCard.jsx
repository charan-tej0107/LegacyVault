import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { motionPresets } from '../../theme';

export function StatCard({ icon: Icon, label, value, sub, to, index = 0, children }) {
  const content = (
    <>
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-muted">{label}</p>
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10">
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight text-ink">{value}</p>
      {sub && <p className="mt-1 text-xs text-muted">{sub}</p>}
      {children}
    </>
  );

  return (
    <motion.div {...motionPresets.listItem(index)}>
      {to ? (
        <Link to={to} className="card block h-full p-5 transition hover:-translate-y-0.5 hover:shadow-elevated">
          {content}
        </Link>
      ) : (
        <div className="card h-full p-5">{content}</div>
      )}
    </motion.div>
  );
}
