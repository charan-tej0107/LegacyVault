import { BellRing, FileText, HeartPulse, NotebookPen, Trash2, UserRound, Users } from 'lucide-react';
import { cn } from '../../utils/cn';
import { timeAgo } from '../../utils/format';

const ENTITY_ICONS = {
  document: FileText,
  contact: Users,
  medical: HeartPulse,
  instruction: NotebookPen,
  reminder: BellRing,
  profile: UserRound,
  account: UserRound,
};

export function activityIcon(item) {
  return item.action === 'deleted' ? Trash2 : (ENTITY_ICONS[item.entityType] ?? FileText);
}

export function activityTone(action) {
  if (action === 'deleted') return 'bg-red-50 text-red-600 dark:bg-red-500/10';
  if (action === 'updated') return 'bg-sky-50 text-sky-600 dark:bg-sky-500/10';
  return 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10';
}

/** Compact activity feed for the dashboard. */
export function ActivityList({ items }) {
  if (!items.length) return <p className="py-6 text-center text-sm text-muted">No activity yet</p>;
  return (
    <ul className="space-y-3">
      {items.map((item) => {
        const Icon = activityIcon(item);
        return (
          <li key={item._id} className="flex items-center gap-3">
            <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-full', activityTone(item.action))}>
              <Icon className="h-4 w-4" />
            </span>
            <p className="min-w-0 flex-1 truncate text-sm text-ink">{item.message}</p>
            <span className="shrink-0 text-xs text-muted">{timeAgo(item.createdAt)}</span>
          </li>
        );
      })}
    </ul>
  );
}
