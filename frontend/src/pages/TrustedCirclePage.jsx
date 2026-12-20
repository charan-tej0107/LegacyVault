import { motion } from 'framer-motion';
import { Mail, Pencil, Phone, Trash2, UserPlus, Users } from 'lucide-react';
import { useState } from 'react';
import { ContactFormModal } from '../components/contacts/ContactFormModal';
import {
  Avatar,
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
  SkeletonGrid,
} from '../components/ui';
import { CONTACT_PRIORITIES } from '../constants';
import { useResourceList, useResourceMutations } from '../hooks/useResource';
import { useDebounce, useDocumentTitle, useListPageParams } from '../hooks/useUtils';
import { contactService } from '../services';
import { motionPresets } from '../theme';

const PRIORITY_FILTERS = [{ value: '', label: 'Everyone' }, ...CONTACT_PRIORITIES];
const priorityMeta = (value) => CONTACT_PRIORITIES.find((p) => p.value === value) ?? CONTACT_PRIORITIES[1];

function ContactCard({ contact, index, onEdit, onDelete }) {
  const priority = priorityMeta(contact.priority);
  return (
    <motion.article {...motionPresets.listItem(index)} className="card flex flex-col p-5">
      <div className="flex items-start gap-3">
        <Avatar name={contact.name} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-semibold text-ink">{contact.name}</h3>
          <p className="text-sm text-muted">{contact.relationship}</p>
        </div>
        <Badge tone={priority.tone}>{priority.label}</Badge>
      </div>

      <div className="mt-4 space-y-2 text-sm">
        <a href={`tel:${contact.phone}`} className="flex items-center gap-2 text-ink hover:text-emerald-600">
          <Phone className="h-4 w-4 text-muted" /> {contact.phone}
        </a>
        {contact.email && (
          <a href={`mailto:${contact.email}`} className="flex items-center gap-2 truncate text-ink hover:text-emerald-600">
            <Mail className="h-4 w-4 shrink-0 text-muted" /> {contact.email}
          </a>
        )}
      </div>
      {contact.notes && <p className="mt-3 line-clamp-2 rounded-xl bg-subtle px-3 py-2 text-xs text-muted">{contact.notes}</p>}

      <div className="mt-auto flex justify-end gap-1 pt-4">
        <Button variant="ghost" size="sm" onClick={() => onEdit(contact)}>
          <Pencil className="h-3.5 w-3.5" /> Edit
        </Button>
        <Button variant="ghost" size="sm" className="hover:!text-red-600" onClick={() => onDelete(contact)}>
          <Trash2 className="h-3.5 w-3.5" /> Remove
        </Button>
      </div>
    </motion.article>
  );
}

export default function TrustedCirclePage() {
  useDocumentTitle('Trusted Circle');
  const { createOpen, setCreateOpen, initialQuery } = useListPageParams();
  const [search, setSearch] = useState(initialQuery);
  const [priority, setPriority] = useState('');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const q = useDebounce(search);
  const { data, isLoading, error, refetch } = useResourceList('contacts', contactService, { q, priority, page, limit: 12, sort: 'name' });
  const mutations = useResourceMutations('contacts', contactService, 'Contact');
  const contacts = data?.data ?? [];

  return (
    <PageTransition>
      <PageHeader
        title="Trusted Circle"
        description="The people you trust to help when it matters most."
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <UserPlus className="h-4 w-4" /> Add contact
          </Button>
        }
      />

      <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center">
        <SearchInput
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search by name, relationship, phone…"
          className="flex-1"
        />
        <FilterPills
          options={PRIORITY_FILTERS}
          value={priority}
          onChange={(v) => {
            setPriority(v);
            setPage(1);
          }}
        />
      </div>

      {isLoading && <SkeletonGrid count={6} className="h-48" />}
      {error && <ErrorState error={error} onRetry={refetch} />}
      {!isLoading && !error && contacts.length === 0 && (
        <EmptyState
          icon={Users}
          title={q || priority ? 'No matching contacts' : 'Build your Trusted Circle'}
          description={q || priority ? 'Try a different search.' : 'Add family members, friends or advisors who should be reached in an emergency.'}
          action={!q && !priority && <Button onClick={() => setCreateOpen(true)}>Add your first contact</Button>}
        />
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {contacts.map((c, i) => (
          <ContactCard key={c._id} contact={c} index={i} onEdit={setEditing} onDelete={setDeleting} />
        ))}
      </div>
      <Pagination pagination={data?.pagination} onPageChange={setPage} />

      <ContactFormModal open={createOpen} onClose={() => setCreateOpen(false)} mutations={mutations} />
      <ContactFormModal open={Boolean(editing)} contact={editing} onClose={() => setEditing(null)} mutations={mutations} />
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Remove contact?"
        message={`${deleting?.name} will be removed from your Trusted Circle.`}
        confirmLabel="Remove"
        loading={mutations.remove.isPending}
        onConfirm={() => mutations.remove.mutate(deleting._id, { onSuccess: () => setDeleting(null) })}
      />
    </PageTransition>
  );
}
