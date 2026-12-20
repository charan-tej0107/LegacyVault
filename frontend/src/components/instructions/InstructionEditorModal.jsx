import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import Markdown from 'react-markdown';
import { INSTRUCTION_CATEGORIES } from '../../constants';
import { cn } from '../../utils/cn';
import { applyServerErrors, rules } from '../../utils/forms';
import { Button, Input, Modal, Select } from '../ui';

const EMPTY = { title: '', category: 'family', content: '', pinned: false };

/** Markdown editor with a Write / Preview toggle. */
export function InstructionEditorModal({ open, onClose, instruction, mutations }) {
  const isEdit = Boolean(instruction);
  const [tab, setTab] = useState('write');
  const {
    register,
    handleSubmit,
    reset,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: EMPTY });

  useEffect(() => {
    if (!open) return;
    reset(instruction ? { ...EMPTY, ...instruction } : EMPTY);
    setTab('write');
  }, [open, instruction, reset]);

  const onSubmit = async ({ title, category, content, pinned }) => {
    const data = { title, category, content, pinned };
    try {
      if (isEdit) await mutations.update.mutateAsync({ id: instruction._id, data });
      else await mutations.create.mutateAsync(data);
      onClose();
    } catch (err) {
      applyServerErrors(err, setError);
    }
  };

  const content = watch('content');

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={isEdit ? 'Edit instruction' : 'New instruction'}
      description="Write guidance for your family: where things are, who to call, what to do."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="instruction-form" loading={isSubmitting}>
            {isEdit ? 'Save changes' : 'Save instruction'}
          </Button>
        </>
      }
    >
      <form id="instruction-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-[1fr_12rem]">
          <Input label="Title" required placeholder="e.g. Where to find important papers" error={errors.title?.message} {...register('title', rules.required('Title'))} />
          <Select label="Category" options={INSTRUCTION_CATEGORIES} {...register('category')} />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-sm font-medium text-ink">
              Content <span className="text-red-500">*</span>
            </span>
            <div className="flex rounded-lg bg-subtle p-0.5 text-xs font-medium">
              {['write', 'preview'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTab(t)}
                  className={cn('rounded-md px-3 py-1 capitalize transition', tab === t ? 'bg-surface text-ink shadow-sm' : 'text-muted')}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          {tab === 'write' ? (
            <textarea
              rows={12}
              placeholder={'## Heading\n- Use **Markdown** for lists and emphasis'}
              aria-label="Content"
              className={cn('field resize-y font-mono text-[13px]', errors.content && 'field-error')}
              {...register('content', { ...rules.required('Content'), maxLength: { value: 20000, message: 'Content is too long' } })}
            />
          ) : (
            <div className="prose-lv min-h-[18rem] rounded-xl border border-line bg-subtle/50 px-4 py-3 text-sm text-muted">
              {content ? <Markdown>{content}</Markdown> : <p>Nothing to preview yet.</p>}
            </div>
          )}
          {errors.content && <p className="mt-1.5 text-xs font-medium text-red-600">{errors.content.message}</p>}
          <p className="mt-1.5 text-xs text-muted">Markdown supported: **bold**, lists, headings, links.</p>
        </div>

        <label className="flex items-center gap-2 text-sm text-ink">
          <input type="checkbox" className="h-4 w-4 rounded accent-emerald-600" {...register('pinned')} />
          Pin to top
        </label>
      </form>
    </Modal>
  );
}
