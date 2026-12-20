import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { DOCUMENT_ACCEPT, DOCUMENT_CATEGORIES, MAX_DOCUMENT_MB } from '../../constants';
import { useResourceMutations } from '../../hooks/useResource';
import { documentService } from '../../services';
import { applyServerErrors, rules } from '../../utils/forms';
import { toDateInput } from '../../utils/format';
import { Button, FileDropzone, Input, Modal, Select, Textarea } from '../ui';

const toFormValues = (doc) => ({
  title: doc?.title ?? '',
  category: doc?.category ?? '',
  description: doc?.description ?? '',
  tags: doc?.tags?.join(', ') ?? '',
  expiryDate: toDateInput(doc?.expiryDate),
});

/** Create or edit a vault document. The file is required on create, optional on edit (replaces it). */
export function DocumentFormModal({ open, onClose, document, initialFile = null }) {
  const isEdit = Boolean(document);
  const { create, update } = useResourceMutations('documents', documentService, 'Document');
  const [file, setFile] = useState(initialFile);
  const [fileError, setFileError] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: toFormValues(document) });

  useEffect(() => {
    if (!open) return;
    reset(toFormValues(document));
    setFile(initialFile);
    setFileError(null);
  }, [open, document, initialFile, reset]);

  const onSubmit = async (values) => {
    if (!isEdit && !file) {
      setFileError('Please choose a file to upload');
      return;
    }
    const form = new FormData();
    Object.entries(values).forEach(([key, value]) => form.append(key, value));
    if (file) form.append('file', file);

    try {
      if (isEdit) await update.mutateAsync({ id: document._id, data: form });
      else await create.mutateAsync(form);
      onClose();
    } catch (err) {
      applyServerErrors(err, setError);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit document' : 'Upload document'}
      description={isEdit ? 'Update details or replace the file.' : 'Add an important document to your vault.'}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="document-form" loading={isSubmitting}>
            {isEdit ? 'Save changes' : 'Upload'}
          </Button>
        </>
      }
    >
      <form
        id="document-form"
        // Also flag a missing file when other fields are invalid, so all errors show at once.
        onSubmit={handleSubmit(onSubmit, () => !isEdit && !file && setFileError('Please choose a file to upload'))}
        className="space-y-4"
        noValidate
      >
        <div>
          <p className="mb-1.5 text-sm font-medium text-ink">
            File {!isEdit && <span className="text-red-500">*</span>}
          </p>
          {isEdit && !file && (
            <p className="mb-2 text-xs text-muted">
              Current file: <span className="font-medium text-ink">{document.file?.originalName}</span>. Choose a new one to replace it.
            </p>
          )}
          <FileDropzone
            file={file}
            onChange={setFile}
            accept={DOCUMENT_ACCEPT}
            maxSizeMb={MAX_DOCUMENT_MB}
            error={fileError}
            onError={setFileError}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Title"
            required
            placeholder="e.g. Passport"
            error={errors.title?.message}
            {...register('title', { ...rules.required('Title'), maxLength: { value: 120, message: 'Title is too long' } })}
          />
          <Select
            label="Category"
            required
            placeholder="Select a category"
            options={DOCUMENT_CATEGORIES}
            error={errors.category?.message}
            {...register('category', rules.required('Category'))}
          />
        </div>

        <Textarea
          label="Description"
          rows={3}
          placeholder="Where the original is kept, policy number, notes…"
          error={errors.description?.message}
          {...register('description', { maxLength: { value: 1000, message: 'Description is too long' } })}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Tags" placeholder="travel, family" hint="Separate tags with commas" error={errors.tags?.message} {...register('tags')} />
          <Input label="Expiry date" type="date" hint="Optional: we'll flag it before it expires" error={errors.expiryDate?.message} {...register('expiryDate')} />
        </div>
      </form>
    </Modal>
  );
}
