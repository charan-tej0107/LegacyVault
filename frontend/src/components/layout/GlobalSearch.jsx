import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { BellRing, FileText, NotebookPen, Search, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { useDebounce } from '../../hooks/useUtils';
import { searchService } from '../../services';
import { formatDate } from '../../utils/format';
import { Spinner } from '../ui';

const GROUPS = [
  { key: 'documents', label: 'Documents', icon: FileText, path: '/app/vault', title: (d) => d.title, meta: (d) => d.category },
  { key: 'contacts', label: 'Trusted Circle', icon: Users, path: '/app/trusted-circle', title: (c) => c.name, meta: (c) => c.relationship },
  { key: 'reminders', label: 'Reminders', icon: BellRing, path: '/app/reminders', title: (r) => r.title, meta: (r) => `Due ${formatDate(r.dueDate)}` },
  { key: 'instructions', label: 'Instructions', icon: NotebookPen, path: '/app/instructions', title: (i) => i.title, meta: (i) => i.category },
];

/** Command-palette style search across every module (Ctrl/⌘ + K). */
export function GlobalSearch({ open, onClose }) {
  const navigate = useNavigate();
  const [term, setTerm] = useState('');
  const q = useDebounce(term.trim(), 250);

  useEffect(() => {
    if (!open) setTerm('');
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const { data, isFetching } = useQuery({
    queryKey: ['search', q],
    queryFn: () => searchService.search(q),
    enabled: open && q.length >= 2,
  });

  const results = GROUPS.map((g) => ({ ...g, items: data?.[g.key] ?? [] })).filter((g) => g.items.length);
  const go = (group, item) => {
    onClose();
    navigate(`${group.path}?q=${encodeURIComponent(group.title(item))}`);
  };

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]">
          <motion.div
            className="absolute inset-0 bg-navy-950/50 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-label="Search"
            className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-line bg-surface shadow-elevated"
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.15 }}
          >
            <form
              className="flex items-center gap-3 border-b border-line px-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (results[0]) go(results[0], results[0].items[0]);
              }}
            >
              <Search className="h-5 w-5 text-muted" />
              <input
                autoFocus
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                placeholder="Search documents, contacts, reminders, instructions…"
                className="h-14 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted"
                aria-label="Search"
              />
              {isFetching && <Spinner className="h-4 w-4" />}
            </form>

            <div className="max-h-[50vh] overflow-y-auto p-2">
              {q.length < 2 && <p className="px-3 py-8 text-center text-sm text-muted">Type at least 2 characters to search</p>}
              {q.length >= 2 && !isFetching && results.length === 0 && (
                <p className="px-3 py-8 text-center text-sm text-muted">No results for “{q}”</p>
              )}
              {results.map((group) => (
                <div key={group.key} className="mb-2">
                  <p className="px-3 py-1.5 text-[11px] font-semibold tracking-wider text-muted uppercase">{group.label}</p>
                  {group.items.map((item) => (
                    <button
                      key={item._id}
                      type="button"
                      onClick={() => go(group, item)}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-subtle"
                    >
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10">
                        <group.icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-ink">{group.title(item)}</span>
                        <span className="block truncate text-xs text-muted capitalize">{group.meta(item)}</span>
                      </span>
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
