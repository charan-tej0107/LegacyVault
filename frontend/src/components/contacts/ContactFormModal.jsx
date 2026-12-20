import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { CONTACT_PRIORITIES } from '../../constants';
import { applyServerErrors, rules } from '../../utils/forms';
import { Button, Input, Modal, Select, Textarea } from '../ui';

const EMPTY = { name: '', relationship: '', phone: '', email: '', priority: 'medium', notes: '' };

export function ContactFormModal({ open, onClose, contact, mutations }) {
  const isEdit = Boolean(contact);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: EMPTY });

  useEffect(() => {
    if (open) reset(contact ? { ...EMPTY, ...contact } : EMPTY);
  }, [open, contact, reset]);

  const onSubmit = async ({ name, relationship, phone, email, priority, notes }) => {
    const data = { name, relationship, phone, email, priority, notes };
    try {
      if (isEdit) await mutations.update.mutateAsync({ id: contact._id, data });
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
      title={isEdit ? 'Edit contact' : 'Add to Trusted Circle'}
      description="People who should be contacted, or who can help, in an emergency."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="contact-form" loading={isSubmitting}>
            {isEdit ? 'Save changes' : 'Add contact'}
          </Button>
        </>
      }
    >
      <form id="contact-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Full name" required error={errors.name?.message} {...register('name', rules.required('Name'))} />
          <Input label="Relationship" required placeholder="Spouse, sibling, lawyer…" error={errors.relationship?.message} {...register('relationship', rules.required('Relationship'))} />
          <Input label="Phone" required type="tel" placeholder="+91 98765 43210" error={errors.phone?.message} {...register('phone', { ...rules.required('Phone'), ...rules.phone })} />
          <Input label="Email" type="email" error={errors.email?.message} {...register('email', rules.email)} />
        </div>
        <Select label="Priority" options={CONTACT_PRIORITIES} hint="Primary contacts are reached first" {...register('priority')} />
        <Textarea label="Notes" rows={3} placeholder="Has a spare key, knows where documents are…" error={errors.notes?.message} {...register('notes', { maxLength: { value: 1000, message: 'Notes are too long' } })} />
      </form>
    </Modal>
  );
}
