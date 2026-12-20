import { useMutation, useQuery } from '@tanstack/react-query';
import { Droplet, HeartPulse, Hospital, Plus, Stethoscope, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Button, Card, CardHeader, ConfirmDialog, ErrorState, Input, PageHeader, PageLoader, PageTransition, Select, Textarea } from '../components/ui';
import { TagInput } from '../components/ui/TagInput';
import { BLOOD_GROUPS } from '../constants';
import { useInvalidate } from '../hooks/useResource';
import { useDocumentTitle } from '../hooks/useUtils';
import { medicalService } from '../services';
import { applyServerErrors, rules } from '../utils/forms';
import { formatDate } from '../utils/format';

const EMPTY = {
  bloodGroup: 'Unknown',
  allergies: [],
  medications: [],
  doctors: [],
  hospital: { name: '', address: '', phone: '' },
  emergencyNotes: '',
};

const toForm = (profile) => (profile ? { ...EMPTY, ...profile, hospital: { ...EMPTY.hospital, ...profile.hospital } } : EMPTY);

/** At-a-glance card a family member could read in an emergency. */
function EmergencyCard({ values, updatedAt }) {
  return (
    <div className="card overflow-hidden">
      <div className="bg-gradient-to-br from-red-500 to-rose-600 px-5 py-4 text-white">
        <p className="text-xs font-semibold tracking-wider uppercase opacity-80">Emergency medical card</p>
        <p className="mt-1 flex items-center gap-2 text-3xl font-bold">
          <Droplet className="h-6 w-6" /> {values.bloodGroup || 'Unknown'}
        </p>
      </div>
      <dl className="space-y-3 p-5 text-sm">
        <div>
          <dt className="text-xs font-medium text-muted">Allergies</dt>
          <dd className="text-ink">{values.allergies.length ? values.allergies.join(', ') : 'None recorded'}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-muted">Medications</dt>
          <dd className="text-ink">{values.medications.length ? values.medications.join(', ') : 'None recorded'}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-muted">Primary doctor</dt>
          <dd className="text-ink">{values.doctors[0]?.name || '—'}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-muted">Preferred hospital</dt>
          <dd className="text-ink">{values.hospital?.name || '—'}</dd>
        </div>
        {updatedAt && <p className="border-t border-line pt-3 text-xs text-muted">Last updated {formatDate(updatedAt)}</p>}
      </dl>
    </div>
  );
}

export default function MedicalPage() {
  useDocumentTitle('Medical Profile');
  const invalidate = useInvalidate();
  const [confirmClear, setConfirmClear] = useState(false);
  const { data: profile, isLoading, error, refetch } = useQuery({ queryKey: ['medical'], queryFn: medicalService.get });

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({ defaultValues: EMPTY });
  const doctors = useFieldArray({ control, name: 'doctors' });

  useEffect(() => {
    if (profile !== undefined) reset(toForm(profile));
  }, [profile, reset]);

  const save = useMutation({
    mutationFn: medicalService.save,
    onSuccess: (saved) => {
      invalidate(['medical']);
      reset(toForm(saved));
      toast.success('Medical profile saved');
    },
  });
  const clear = useMutation({
    mutationFn: medicalService.clear,
    onSuccess: () => {
      invalidate(['medical']);
      setConfirmClear(false);
      toast.success('Medical profile cleared');
    },
    onError: (err) => toast.error(err.message),
  });

  const onSubmit = async ({ bloodGroup, allergies, medications, doctors: docs, hospital, emergencyNotes }) => {
    try {
      await save.mutateAsync({ bloodGroup, allergies, medications, doctors: docs, hospital, emergencyNotes });
    } catch (err) {
      applyServerErrors(err, setError);
    }
  };

  if (isLoading) return <PageLoader />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  return (
    <PageTransition>
      <PageHeader
        title="Medical Profile"
        description="Critical health information for doctors and family in an emergency."
        actions={
          profile && (
            <Button variant="secondary" onClick={() => setConfirmClear(true)}>
              <Trash2 className="h-4 w-4" /> Clear profile
            </Button>
          )
        }
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_20rem]">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
          <Card>
            <CardHeader title="Essentials" icon={HeartPulse} />
            <div className="space-y-4">
              <Select label="Blood group" options={BLOOD_GROUPS.map((g) => ({ value: g, label: g }))} className="sm:max-w-xs" {...register('bloodGroup')} />
              <div className="grid gap-4 md:grid-cols-2">
                <Controller control={control} name="allergies" render={({ field }) => <TagInput label="Allergies" placeholder="e.g. Penicillin" value={field.value} onChange={field.onChange} />} />
                <Controller control={control} name="medications" render={({ field }) => <TagInput label="Current medications" placeholder="e.g. Metformin 500mg" value={field.value} onChange={field.onChange} />} />
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Doctors"
              icon={Stethoscope}
              action={
                doctors.fields.length < 10 && (
                  <Button variant="secondary" size="sm" onClick={() => doctors.append({ name: '', specialty: '', phone: '' })}>
                    <Plus className="h-3.5 w-3.5" /> Add doctor
                  </Button>
                )
              }
            />
            {doctors.fields.length === 0 && <p className="text-sm text-muted">No doctors added yet.</p>}
            <div className="space-y-3">
              {doctors.fields.map((field, i) => (
                <div key={field.id} className="grid items-start gap-3 rounded-xl border border-line p-3 sm:grid-cols-[1fr_1fr_1fr_auto]">
                  <Input placeholder="Doctor name" aria-label="Doctor name" error={errors.doctors?.[i]?.name?.message} {...register(`doctors.${i}.name`, rules.required('Doctor name'))} />
                  <Input placeholder="Specialty" aria-label="Specialty" {...register(`doctors.${i}.specialty`)} />
                  <Input placeholder="Phone" aria-label="Doctor phone" error={errors.doctors?.[i]?.phone?.message} {...register(`doctors.${i}.phone`, rules.phone)} />
                  <Button variant="ghost" size="icon" onClick={() => doctors.remove(i)} aria-label="Remove doctor">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <CardHeader title="Preferred hospital" icon={Hospital} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Hospital name" {...register('hospital.name')} />
              <Input label="Phone" error={errors.hospital?.phone?.message} {...register('hospital.phone', rules.phone)} />
              <Input label="Address" className="sm:col-span-2" {...register('hospital.address')} />
            </div>
          </Card>

          <Card>
            <Textarea
              label="Emergency notes"
              rows={4}
              placeholder="Conditions, implants, organ donor status, who to call first…"
              error={errors.emergencyNotes?.message}
              {...register('emergencyNotes', { maxLength: { value: 2000, message: 'Notes are too long' } })}
            />
          </Card>

          <div className="flex justify-end gap-2">
            <Button variant="secondary" disabled={!isDirty} onClick={() => reset(toForm(profile))}>
              Discard changes
            </Button>
            <Button type="submit" loading={isSubmitting} disabled={!isDirty && Boolean(profile)}>
              Save medical profile
            </Button>
          </div>
        </form>

        <div className="xl:sticky xl:top-24 xl:self-start">
          <EmergencyCard values={watch()} updatedAt={profile?.updatedAt} />
        </div>
      </div>

      <ConfirmDialog
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        title="Clear medical profile?"
        message="All saved medical information will be deleted. This cannot be undone."
        confirmLabel="Clear profile"
        loading={clear.isPending}
        onConfirm={() => clear.mutate()}
      />
    </PageTransition>
  );
}
