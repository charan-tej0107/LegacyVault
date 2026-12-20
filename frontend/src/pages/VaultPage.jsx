import { FolderLock, Upload } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useSearchParams } from 'react-router-dom';
import { DocumentCard } from '../components/vault/DocumentCard';
import { DocumentFormModal } from '../components/vault/DocumentFormModal';
import { DocumentPreviewModal, saveBlob } from '../components/vault/DocumentPreviewModal';
import {
  Button,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  FilterPills,
  PageHeader,
  PageTransition,
  Pagination,
  SearchInput,
  SkeletonGrid,
} from '../components/ui';
import { DOCUMENT_CATEGORIES } from '../constants';
import { useResourceList, useResourceMutations } from '../hooks/useResource';
import { useDebounce, useDocumentTitle, useListPageParams } from '../hooks/useUtils';
import { documentService } from '../services';

const CATEGORY_FILTERS = [{ value: '', label: 'All' }, ...DOCUMENT_CATEGORIES];
const SORTS = [
  { value: '-createdAt', label: 'Newest first' },
  { value: 'createdAt', label: 'Oldest first' },
  { value: 'title', label: 'Title A–Z' },
  { value: 'expiryDate', label: 'Expiry date' },
  { value: '-updatedAt', label: 'Recently updated' },
];
const EXPIRY_FILTERS = [
  { value: '', label: 'Any expiry' },
  { value: 'expiring', label: 'Expiring in 30 days' },
  { value: 'expired', label: 'Expired' },
];

export default function VaultPage() {
  useDocumentTitle('My Vault');
  const [searchParams] = useSearchParams();
  const { createOpen, setCreateOpen, initialQuery } = useListPageParams();
  const [search, setSearch] = useState(initialQuery);
  const [category, setCategory] = useState('');
  const [expiry, setExpiry] = useState(searchParams.get('expiry') ?? '');
  const [sort, setSort] = useState('-createdAt');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [previewing, setPreviewing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const q = useDebounce(search);
  const params = { q, category, expiry, sort, page, limit: 12 };
  const { data, isLoading, error, refetch } = useResourceList('documents', documentService, params);
  const { remove } = useResourceMutations('documents', documentService, 'Document');

  const resetPage = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  const download = async (doc) => {
    try {
      saveBlob(await documentService.fetchFile(doc._id), doc.file.originalName);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const documents = data?.data ?? [];
  const filtersActive = q || category || expiry;

  return (
    <PageTransition>
      <PageHeader
        title="My Vault"
        description="Your important documents, organised and always within reach."
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <Upload className="h-4 w-4" /> Upload document
          </Button>
        }
      />

      <div className="mb-5 space-y-3">
        <div className="flex flex-col gap-3 md:flex-row">
          <SearchInput value={search} onChange={resetPage(setSearch)} placeholder="Search title, description or tags…" className="flex-1" />
          <div className="flex gap-3">
            <select value={expiry} onChange={(e) => resetPage(setExpiry)(e.target.value)} className="field w-auto" aria-label="Filter by expiry">
              {EXPIRY_FILTERS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <select value={sort} onChange={(e) => resetPage(setSort)(e.target.value)} className="field w-auto" aria-label="Sort documents">
              {SORTS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <FilterPills options={CATEGORY_FILTERS} value={category} onChange={resetPage(setCategory)} />
      </div>

      {isLoading && <SkeletonGrid count={6} className="h-56" />}
      {error && <ErrorState error={error} onRetry={refetch} />}
      {!isLoading && !error && documents.length === 0 && (
        <EmptyState
          icon={FolderLock}
          title={filtersActive ? 'No matching documents' : 'Your vault is empty'}
          description={filtersActive ? 'Try a different search or filter.' : 'Upload your passport, insurance policy or any document you want to keep safe.'}
          action={!filtersActive && <Button onClick={() => setCreateOpen(true)}>Upload your first document</Button>}
        />
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {documents.map((doc, i) => (
          <DocumentCard
            key={doc._id}
            index={i}
            document={doc}
            onPreview={setPreviewing}
            onEdit={setEditing}
            onDelete={setDeleting}
            onDownload={download}
          />
        ))}
      </div>
      <Pagination pagination={data?.pagination} onPageChange={setPage} />

      <DocumentFormModal open={createOpen} onClose={() => setCreateOpen(false)} />
      <DocumentFormModal open={Boolean(editing)} document={editing} onClose={() => setEditing(null)} />
      <DocumentPreviewModal
        document={previewing}
        onClose={() => setPreviewing(null)}
        onEdit={(doc) => {
          setPreviewing(null);
          setEditing(doc);
        }}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Delete document?"
        message={`"${deleting?.title}" and its file will be permanently removed from your vault.`}
        loading={remove.isPending}
        onConfirm={() => remove.mutate(deleting._id, { onSuccess: () => setDeleting(null) })}
      />
    </PageTransition>
  );
}
