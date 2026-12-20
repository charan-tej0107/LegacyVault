import { motion } from 'framer-motion';
import { NotebookPen, Pencil, Pin, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import Markdown from 'react-markdown';
import { InstructionEditorModal } from '../components/instructions/InstructionEditorModal';
import {
  Badge,
  Button,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  FilterPills,
  Modal,
  PageHeader,
  PageTransition,
  Pagination,
  SearchInput,
  SkeletonGrid,
} from '../components/ui';
import { INSTRUCTION_CATEGORIES } from '../constants';
import { useResourceList, useResourceMutations } from '../hooks/useResource';
import { useDebounce, useDocumentTitle, useListPageParams } from '../hooks/useUtils';
import { instructionService } from '../services';
import { motionPresets } from '../theme';
import { formatDate } from '../utils/format';

const CATEGORY_FILTERS = [{ value: '', label: 'All' }, ...INSTRUCTION_CATEGORIES];
const categoryLabel = (v) => INSTRUCTION_CATEGORIES.find((c) => c.value === v)?.label ?? 'Other';

/** Strips Markdown syntax for the short card excerpt. */
const excerpt = (md) => md.replace(/[#*_>`[\]()-]/g, '').replace(/\s+/g, ' ').trim();

export default function InstructionsPage() {
  useDocumentTitle('Personal Instructions');
  const { createOpen, setCreateOpen, initialQuery } = useListPageParams();
  const [search, setSearch] = useState(initialQuery);
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [viewing, setViewing] = useState(null);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const q = useDebounce(search);
  const { data, isLoading, error, refetch } = useResourceList('instructions', instructionService, { q, category, page, limit: 12 });
  const mutations = useResourceMutations('instructions', instructionService, 'Instruction');
  // Pinned notes float to the top of the current page.
  const items = [...(data?.data ?? [])].sort((a, b) => Number(b.pinned) - Number(a.pinned));

  return (
    <PageTransition>
      <PageHeader
        title="Personal Instructions"
        description="Guidance your loved ones can follow when you're not there to explain."
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" /> New instruction
          </Button>
        }
      />

      <div className="mb-5 space-y-3">
        <SearchInput
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search instructions…"
        />
        <FilterPills
          options={CATEGORY_FILTERS}
          value={category}
          onChange={(v) => {
            setCategory(v);
            setPage(1);
          }}
        />
      </div>

      {isLoading && <SkeletonGrid count={6} className="h-48" />}
      {error && <ErrorState error={error} onRetry={refetch} />}
      {!isLoading && !error && items.length === 0 && (
        <EmptyState
          icon={NotebookPen}
          title={q || category ? 'No matching instructions' : 'No instructions yet'}
          description="Write down insurance details, family instructions, property notes or business continuity plans."
          action={!q && !category && <Button onClick={() => setCreateOpen(true)}>Write your first instruction</Button>}
        />
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((item, i) => (
          <motion.article key={item._id} {...motionPresets.listItem(i)} className="card group flex flex-col p-5">
            <div className="flex items-center gap-2">
              <Badge tone="violet">{categoryLabel(item.category)}</Badge>
              {item.pinned && (
                <Badge tone="amber">
                  <Pin className="h-3 w-3" /> Pinned
                </Badge>
              )}
            </div>
            <button type="button" onClick={() => setViewing(item)} className="mt-3 text-left">
              <h3 className="font-semibold text-ink group-hover:text-emerald-700 dark:group-hover:text-emerald-400">{item.title}</h3>
              <p className="mt-1 line-clamp-3 text-sm text-muted">{excerpt(item.content)}</p>
            </button>
            <div className="mt-auto flex items-center justify-between pt-4 text-xs text-muted">
              <span>Updated {formatDate(item.updatedAt)}</span>
              <span className="flex gap-1">
                <Button variant="ghost" size="icon" onClick={() => setEditing(item)} aria-label={`Edit ${item.title}`}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" className="hover:!text-red-600" onClick={() => setDeleting(item)} aria-label={`Delete ${item.title}`}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </span>
            </div>
          </motion.article>
        ))}
      </div>
      <Pagination pagination={data?.pagination} onPageChange={setPage} />

      <Modal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={viewing?.title}
        description={viewing && `${categoryLabel(viewing.category)} · Updated ${formatDate(viewing.updatedAt)}`}
        size="lg"
        footer={
          <Button
            variant="secondary"
            onClick={() => {
              setEditing(viewing);
              setViewing(null);
            }}
          >
            <Pencil className="h-4 w-4" /> Edit
          </Button>
        }
      >
        <div className="prose-lv text-sm text-muted">{viewing && <Markdown>{viewing.content}</Markdown>}</div>
      </Modal>

      <InstructionEditorModal open={createOpen} onClose={() => setCreateOpen(false)} mutations={mutations} />
      <InstructionEditorModal open={Boolean(editing)} instruction={editing} onClose={() => setEditing(null)} mutations={mutations} />
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Delete instruction?"
        message={`"${deleting?.title}" will be permanently deleted.`}
        loading={mutations.remove.isPending}
        onConfirm={() => mutations.remove.mutate(deleting._id, { onSuccess: () => setDeleting(null) })}
      />
    </PageTransition>
  );
}
