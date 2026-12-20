import { motion } from 'framer-motion';
import { Download, EllipsisVertical, Eye, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { categoryMeta } from '../../constants';
import { motionPresets } from '../../theme';
import { daysUntil, formatBytes, formatDate } from '../../utils/format';
import { Badge, Menu, MenuItem } from '../ui';

export function ExpiryBadge({ date }) {
  if (!date) return null;
  const days = daysUntil(date);
  if (days < 0) return <Badge tone="red">Expired</Badge>;
  if (days <= 30) return <Badge tone="amber">Expires in {days}d</Badge>;
  return <Badge tone="slate">Expires {formatDate(date, { month: 'short', year: 'numeric' })}</Badge>;
}

export function DocumentCard({ document, index, onPreview, onEdit, onDelete, onDownload }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const meta = categoryMeta(document.category);
  const Icon = meta.icon;
  const act = (fn) => () => {
    setMenuOpen(false);
    fn(document);
  };

  return (
    <motion.article
      {...motionPresets.listItem(index)}
      className="card group flex flex-col p-5 transition hover:-translate-y-0.5 hover:shadow-elevated"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ backgroundColor: `${meta.color}14`, color: meta.color }}>
          <Icon className="h-5 w-5" />
        </div>
        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="rounded-lg p-1.5 text-muted transition hover:bg-subtle hover:text-ink"
            aria-label={`Actions for ${document.title}`}
          >
            <EllipsisVertical className="h-4 w-4" />
          </button>
          <Menu open={menuOpen} onClose={() => setMenuOpen(false)}>
            <MenuItem icon={Eye} onClick={act(onPreview)}>
              Preview
            </MenuItem>
            <MenuItem icon={Download} onClick={act(onDownload)}>
              Download
            </MenuItem>
            <MenuItem icon={Pencil} onClick={act(onEdit)}>
              Edit
            </MenuItem>
            <MenuItem icon={Trash2} danger onClick={act(onDelete)}>
              Delete
            </MenuItem>
          </Menu>
        </div>
      </div>

      <button type="button" onClick={() => onPreview(document)} className="mt-4 text-left">
        <h3 className="line-clamp-1 font-semibold text-ink group-hover:text-emerald-700 dark:group-hover:text-emerald-400">{document.title}</h3>
        <p className="mt-1 line-clamp-2 min-h-10 text-sm text-muted">{document.description || 'No description'}</p>
      </button>

      <div className="mt-3 flex flex-wrap gap-1.5">
        <Badge tone="emerald">{meta.label}</Badge>
        <ExpiryBadge date={document.expiryDate} />
        {document.tags.slice(0, 2).map((tag) => (
          <Badge key={tag}>#{tag}</Badge>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-xs text-muted">
        <span>{formatBytes(document.file?.size)}</span>
        <span>Updated {formatDate(document.updatedAt)}</span>
      </div>
    </motion.article>
  );
}
