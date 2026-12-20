import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, CircleCheck, Info, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { notificationService } from '../../services';
import { cn } from '../../utils/cn';
import { timeAgo } from '../../utils/format';
import { Menu, Spinner } from '../ui';

const TYPE_ICON = {
  success: { icon: CircleCheck, className: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10' },
  info: { icon: Info, className: 'text-sky-600 bg-sky-50 dark:bg-sky-500/10' },
  warning: { icon: TriangleAlert, className: 'text-amber-600 bg-amber-50 dark:bg-amber-500/10' },
};

export function NotificationsMenu() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: notificationService.list,
    refetchInterval: 60_000,
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey: ['notifications'] });
  const markAll = useMutation({ mutationFn: notificationService.markAllRead, onSuccess: refresh });
  const clear = useMutation({ mutationFn: notificationService.clear, onSuccess: refresh });
  const markOne = useMutation({ mutationFn: notificationService.markRead, onSuccess: refresh });

  const unread = data?.unreadCount ?? 0;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="relative rounded-lg p-2 text-muted transition hover:bg-subtle hover:text-ink"
        aria-label={`Notifications${unread ? ` (${unread} unread)` : ''}`}
      >
        <Bell className="h-5 w-5" />
        {unread > 0 && (
          <span className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-emerald-600 px-1 text-[10px] font-bold text-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      <Menu open={open} onClose={() => setOpen(false)} className="w-[min(22rem,calc(100vw-2rem))] p-0">
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <p className="text-sm font-semibold text-ink">Notifications</p>
          {unread > 0 && (
            <button type="button" onClick={() => markAll.mutate()} className="text-xs font-medium text-emerald-600 hover:underline">
              Mark all as read
            </button>
          )}
        </div>

        <div className="max-h-96 overflow-y-auto">
          {isLoading && (
            <div className="flex justify-center py-8">
              <Spinner />
            </div>
          )}
          {data?.items.length === 0 && <p className="px-4 py-10 text-center text-sm text-muted">You're all caught up ✨</p>}
          {data?.items.map((n) => {
            const { icon: Icon, className } = TYPE_ICON[n.type] ?? TYPE_ICON.info;
            return (
              <button
                key={n._id}
                type="button"
                onClick={() => {
                  if (!n.read) markOne.mutate(n._id);
                  setOpen(false);
                  if (n.link) navigate(n.link);
                }}
                className={cn('flex w-full gap-3 px-4 py-3 text-left transition hover:bg-subtle', !n.read && 'bg-emerald-50/40 dark:bg-emerald-500/5')}
              >
                <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-full', className)}>
                  <Icon className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm text-ink">{n.message}</span>
                  <span className="mt-0.5 block text-xs text-muted">{timeAgo(n.createdAt)}</span>
                </span>
                {!n.read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-500" aria-label="Unread" />}
              </button>
            );
          })}
        </div>

        {data?.items.length > 0 && (
          <div className="border-t border-line px-4 py-2.5 text-right">
            <button type="button" onClick={() => clear.mutate()} className="text-xs font-medium text-muted hover:text-ink">
              Clear all
            </button>
          </div>
        )}
      </Menu>
    </div>
  );
}
