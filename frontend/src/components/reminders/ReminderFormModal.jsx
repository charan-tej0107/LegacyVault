import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { REMINDER_CATEGORIES, REMINDER_PRIORITIES } from '../../constants';
import { applyServerErrors, rules } from '../../utils/forms';
import { toDateInput } from '../../utils/format';
import { Button, Input, Modal, Select, Textarea } from '../ui';

const EMPTY = { title: '', dueDate: '', priority: 'medium', category: 'other', notes: '' };

export function ReminderFormModal({ open, onClose, reminder, mutations }) {
  const isEdit = Boolean(reminder);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    setValue,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: EMPTY });

  useEffect(() => {
    if (!open) return;
    reset(reminder ? { ...EMPTY, ...reminder, dueDate: toDateInput(reminder.dueDate) } : EMPTY);
  }, [open, reminder, reset]);

  // Suggest a title from the category when the title is still empty.
  const onCategoryChange = (e) => {
    const match = REMINDER_CATEGORIES.find((c) => c.value === e.target.value);
    if (match && match.value !== 'other' && !getValues('title')) setValue('title', match.label);
  };

  const onSubmit = async ({ title, dueDate, priority, category, notes }) => {
    const data = { title, dueDate, priority, category, notes };
    try {
      if (isEdit) await mutations.update.mutateAsync({ id: reminder._id, data });
      else await mutations.create.mutateAsync(data);
      onClose();
    } catch (err) {
      applyServerErrors(err, setError);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit reminder' : 'New reminder'}
      description="Never miss a renewal, payment or checkup."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="reminder-form" loading={isSubmitting}>
            {isEdit ? 'Save changes' : 'Create reminder'}
          </Button>
        </>
      }
    >
      <form id="reminder-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Select label="Category" options={REMINDER_CATEGORIES} {...register('category', { onChange: onCategoryChange })} />
        <Input label="Title" required placeholder="e.g. Renew passport" error={errors.title?.message} {...register('title', rules.required('Title'))} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Due date" type="date" required error={errors.dueDate?.message} {...register('dueDate', rules.required('Due date'))} />
          <Select label="Priority" options={REMINDER_PRIORITIES} {...register('priority')} />
        </div>
        <Textarea label="Notes" rows={3} placeholder="Documents needed, where to renew…" error={errors.notes?.message} {...register('notes')} />
      </form>
    </Modal>
  );
}
