import { useQuery } from '@tanstack/react-query';
import { Download, Pencil } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { categoryMeta } from '../../constants';
import { documentService } from '../../services';
import { formatBytes, formatDate } from '../../utils/format';
import { Badge, Button, Modal, Spinner } from '../ui';
import { ExpiryBadge } from './DocumentCard';

const PREVIEWABLE = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'text/plain'];

/** Triggers a browser download for a Blob. */
export function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: filename });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function Meta({ label, children }) {
  return (
    <div>
      <dt className="text-xs font-medium text-muted">{label}</dt>
      <dd className="mt-0.5 text-sm text-ink">{children}</dd>
    </div>
  );
}

export function DocumentPreviewModal({ document: doc, onClose, onEdit }) {
  const canPreview = doc && PREVIEWABLE.includes(doc.file?.mimeType);

  // Files require the auth header, so fetch as a Blob and display via an object URL.
  const { data: blob, isLoading, isError } = useQuery({
    queryKey: ['document-file', doc?._id, doc?.updatedAt],
    queryFn: () => documentService.fetchFile(doc._id),
    enabled: Boolean(canPreview),
    staleTime: Infinity,
  });
  const url = useMemo(() => (blob ? URL.createObjectURL(blob) : null), [blob]);
  useEffect(() => () => url && URL.revokeObjectURL(url), [url]);

  if (!doc) return null;
  const meta = categoryMeta(doc.category);
  const isImage = doc.file.mimeType.startsWith('image/');

  return (
    <Modal
      open={Boolean(doc)}
      onClose={onClose}
      title={doc.title}
      size="xl"
      footer={
        <>
          <Button variant="secondary" onClick={() => onEdit(doc)}>
            <Pencil className="h-4 w-4" /> Edit
          </Button>
          <Button
            onClick={async () => saveBlob(blob ?? (await documentService.fetchFile(doc._id)), doc.file.originalName)}
          >
            <Download className="h-4 w-4" /> Download
          </Button>
        </>
      }
    >
      <div className="grid gap-6 md:grid-cols-[1fr_16rem]">
        <div className="flex min-h-72 items-center justify-center overflow-hidden rounded-xl border border-line bg-subtle">
          {!canPreview && <p className="p-6 text-center text-sm text-muted">Preview isn't available for this file type. Download it to view.</p>}
          {canPreview && isLoading && <Spinner />}
          {canPreview && isError && <p className="text-sm text-red-600">Could not load the file.</p>}
          {url && isImage && <img src={url} alt={doc.title} className="max-h-[60vh] object-contain" />}
          {url && !isImage && <iframe src={url} title={doc.title} className="h-[60vh] w-full bg-white" />}
        </div>

        <dl className="space-y-4">
          <Meta label="Category">
            <Badge tone="emerald">{meta.label}</Badge>
          </Meta>
          {doc.description && <Meta label="Description">{doc.description}</Meta>}
          <Meta label="Expiry">{doc.expiryDate ? <span className="flex items-center gap-2">{formatDate(doc.expiryDate)} <ExpiryBadge date={doc.expiryDate} /></span> : 'No expiry'}</Meta>
          {doc.tags.length > 0 && (
            <Meta label="Tags">
              <span className="flex flex-wrap gap-1">
                {doc.tags.map((t) => (
                  <Badge key={t}>#{t}</Badge>
                ))}
              </span>
            </Meta>
          )}
          <Meta label="File">
            <span className="break-all">{doc.file.originalName}</span>
            <span className="block text-xs text-muted">{formatBytes(doc.file.size)}</span>
          </Meta>
          <Meta label="Created">{formatDate(doc.createdAt)}</Meta>
          <Meta label="Last updated">{formatDate(doc.updatedAt)}</Meta>
        </dl>
      </div>
    </Modal>
  );
}
