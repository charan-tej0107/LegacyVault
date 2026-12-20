import { motion } from 'framer-motion';
import { BellRing, Check, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { ReminderFormModal } from '../components/reminders/ReminderFormModal';
import {
  Badge,
  Button,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  FilterPills,
  PageHeader,
  PageTransition,
  Pagination,
  SearchInput,
  Skeleton,
} from '../components/ui';
import { REMINDER_CATEGORIES, REMINDER_PRIORITIES } from '../constants';
import { useResourceList, useResourceMutations } from '../hooks/useResource';
import { useDebounce, useDocumentTitle, useListPageParams } from '../hooks/useUtils';
import { reminderService } from '../services';
import { motionPresets } from '../theme';
import { cn } from '../utils/cn';
import { daysUntil, describeDaysLeft, formatDate } from '../utils/format';

const STATUS_TABS = [
  { value: 'pending', label: 'Pending' },
  { value: 'completed', label: 'Completed' },
  { value: '', label: 'All' },
];

function ReminderRow({ reminder, index, onToggle, onEdit, onDelete }) {
  const done = reminder.status === 'completed';
  const days = daysUntil(reminder.dueDate);
  const priority = REMINDER_PRIORITIES.find((p) => p.value === reminder.priority);
  const category = REMINDER_CATEGORIES.find((c) => c.value === reminder.category);

  return (
    <motion.li {...motionPresets.listItem(index)} className="card flex items-center gap-4 p-4">
      <button
        type="button"
        onClick={() => onToggle(reminder)}
        className={cn(
          'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition',
          done ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-line hover:border-emerald-500',
        )}
        aria-label={done ? 'Mark as pending' : 'Mark as completed'}
      >
        {done && <Check className="h-3.5 w-3.5" />}
      </button>

      <div className="min-w-0 flex-1">
        <p className={cn('truncate font-medium', done ? 'text-muted line-through' : 'text-ink')}>{reminder.title}</p>
        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
          <span>{formatDate(reminder.dueDate)}</span>
          <span aria-hidden>·</span>
          <span>{category?.label}</span>
          {reminder.notes && (
            <>
              <span aria-hidden>·</span>
              <span className="max-w-xs truncate">{reminder.notes}</span>
            </>
          )}
        </div>
      </div>

      <div className="hidden flex-col items-end gap-1 sm:flex">
        {!done && <Badge tone={days < 0 ? 'red' : days <= 7 ? 'amber' : 'slate'}>{describeDaysLeft(days)}</Badge>}
        {done && <Badge tone="emerald">Completed</Badge>}
        <Badge tone={priority?.tone}>{priority?.label} priority</Badge>
      </div>

      <div className="flex gap-1">
        <Button variant="ghost" size="icon" onClick={() => onEdit(reminder)} aria-label={`Edit ${reminder.title}`}>
          <Pencil className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" className="hover:!text-red-600" onClick={() => onDelete(reminder)} aria-label={`Delete ${reminder.title}`}>
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </motion.li>
  );
}

export default function RemindersPage() {
  useDocumentTitle('Reminders');
  const { createOpen, setCreateOpen, initialQuery } = useListPageParams();
  const [status, setStatus] = useState(initialQuery ? '' : 'pending');
  const [priority, setPriority] = useState('');
  const [search, setSearch] = useState(initialQuery);
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const q = useDebounce(search);
  const { data, isLoading, error, refetch } = useResourceList('reminders', reminderService, {
    q,
    status,
    priority,
    page,
    limit: 15,
    sort: status === 'completed' ? '-dueDate' : 'dueDate',
  });
  const mutations = useResourceMutations('reminders', reminderService, 'Reminder');
  const reminders = data?.data ?? [];

  const toggle = (r) =>
    mutations.update.mutate({ id: r._id, data: { status: r.status === 'completed' ? 'pending' : 'completed' } });

  return (
    <PageTransition>
      <PageHeader
        title="Reminder Center"
        description="Renewals, payments and checkups, all in one place."
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" /> New reminder
          </Button>
        }
      />

      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center">
        <FilterPills
          options={STATUS_TABS}
          value={status}
          onChange={(v) => {
            setStatus(v);
            setPage(1);
          }}
        />
        <div className="flex flex-1 gap-3">
          <SearchInput
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="Search reminders…"
            className="flex-1"
          />
          <select
            value={priority}
            onChange={(e) => {
              setPriority(e.target.value);
              setPage(1);
            }}
            className="field w-auto"
            aria-label="Filter by priority"
          >
            <option value="">Any priority</option>
            {REMINDER_PRIORITIES.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {isLoading && (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
      )}
      {error && <ErrorState error={error} onRetry={refetch} />}
      {!isLoading && !error && reminders.length === 0 && (
        <EmptyState
          icon={BellRing}
          title={status === 'completed' ? 'Nothing completed yet' : 'No reminders here'}
          description="Create reminders for passport renewals, insurance, EMIs, property tax or health checkups."
          action={<Button onClick={() => setCreateOpen(true)}>Create a reminder</Button>}
        />
      )}

      <ul className="space-y-3">
        {reminders.map((r, i) => (
          <ReminderRow key={r._id} reminder={r} index={i} onToggle={toggle} onEdit={setEditing} onDelete={setDeleting} />
        ))}
      </ul>
      <Pagination pagination={data?.pagination} onPageChange={setPage} />

      <ReminderFormModal open={createOpen} onClose={() => setCreateOpen(false)} mutations={mutations} />
      <ReminderFormModal open={Boolean(editing)} reminder={editing} onClose={() => setEditing(null)} mutations={mutations} />
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Delete reminder?"
        message={`"${deleting?.title}" will be permanently deleted.`}
        loading={mutations.remove.isPending}
        onConfirm={() => mutations.remove.mutate(deleting._id, { onSuccess: () => setDeleting(null) })}
      />
    </PageTransition>
  );
}
