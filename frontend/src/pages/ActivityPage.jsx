import { useInfiniteQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { History } from 'lucide-react';
import { useState } from 'react';
import { activityIcon, activityTone } from '../components/dashboard/ActivityList';
import { Button, EmptyState, ErrorState, FilterPills, PageHeader, PageTransition, Skeleton } from '../components/ui';
import { ENTITY_LABELS } from '../constants';
import { useDocumentTitle } from '../hooks/useUtils';
import { activityService } from '../services';
import { cn } from '../utils/cn';
import { formatDate } from '../utils/format';

const FILTERS = [{ value: '', label: 'All activity' }, ...Object.entries(ENTITY_LABELS).map(([value, label]) => ({ value, label }))];

function dayLabel(date) {
  const d = new Date(date);
  const today = new Date();
  const yesterday = new Date(Date.now() - 86400000);
  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return formatDate(d, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

/** Groups items (already newest-first) under day headings. */
function groupByDay(items) {
  const groups = [];
  for (const item of items) {
    const label = dayLabel(item.createdAt);
    if (groups.at(-1)?.label !== label) groups.push({ label, items: [] });
    groups.at(-1).items.push(item);
  }
  return groups;
}

export default function ActivityPage() {
  useDocumentTitle('Activity');
  const [entityType, setEntityType] = useState('');
  const { data, isLoading, error, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: ['activity', entityType],
    queryFn: ({ pageParam }) => activityService.list({ page: pageParam, limit: 20, entityType: entityType || undefined }),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.pagination.page < last.pagination.totalPages ? last.pagination.page + 1 : undefined),
  });

  const items = data?.pages.flatMap((p) => p.data) ?? [];

  return (
    <PageTransition>
      <PageHeader title="Activity Timeline" description="Every change to your vault, newest first." />
      <div className="mb-6">
        <FilterPills options={FILTERS} value={entityType} onChange={setEntityType} />
      </div>

      {isLoading && (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-14" />
          ))}
        </div>
      )}
      {error && <ErrorState error={error} onRetry={refetch} />}
      {!isLoading && !error && items.length === 0 && <EmptyState icon={History} title="No activity yet" description="Actions like uploading documents or adding contacts will appear here." />}

      <div className="space-y-8">
        {groupByDay(items).map((group) => (
          <section key={group.label}>
            <h2 className="mb-3 text-xs font-semibold tracking-wider text-muted uppercase">{group.label}</h2>
            <ol className="relative space-y-1 border-l border-line pl-6">
              {group.items.map((item, i) => {
                const Icon = activityIcon(item);
                return (
                  <motion.li
                    key={item._id}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: Math.min(i * 0.03, 0.3) }}
                    className="relative py-2"
                  >
                    <span className={cn('absolute top-2 -left-[2.4rem] flex h-7 w-7 items-center justify-center rounded-full ring-4 ring-canvas', activityTone(item.action))}>
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <div className="card flex items-center justify-between gap-4 px-4 py-3">
                      <p className="text-sm text-ink">{item.message}</p>
                      <time className="shrink-0 text-xs text-muted" dateTime={item.createdAt}>
                        {new Date(item.createdAt).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}
                      </time>
                    </div>
                  </motion.li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>

      {hasNextPage && (
        <div className="mt-8 flex justify-center">
          <Button variant="secondary" onClick={() => fetchNextPage()} loading={isFetchingNextPage}>
            Load more
          </Button>
        </div>
      )}
    </PageTransition>
  );
}
