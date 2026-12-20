import { useMutation } from '@tanstack/react-query';
import { Camera, Mail, MapPin, Phone, Trash2 } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Avatar, Button, Card, CardHeader, Input, PageHeader, PageTransition, Select } from '../components/ui';
import { AVATAR_ACCEPT, LANGUAGES, MAX_AVATAR_MB, TIMEZONES } from '../constants';
import { useAuth } from '../hooks/useAuth';
import { useInvalidate } from '../hooks/useResource';
import { useDocumentTitle } from '../hooks/useUtils';
import { profileService } from '../services';
import { applyServerErrors, rules } from '../utils/forms';
import { formatDate } from '../utils/format';

const pickProfile = (u) => ({
  name: u.name,
  email: u.email,
  phone: u.phone ?? '',
  address: u.address ?? '',
  timezone: u.timezone ?? 'UTC',
  language: u.language ?? 'en',
});

export default function ProfilePage() {
  useDocumentTitle('Profile');
  const { user, setUser } = useAuth();
  const invalidate = useInvalidate();
  const fileRef = useRef(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({ defaultValues: pickProfile(user) });

  useEffect(() => reset(pickProfile(user)), [user, reset]);

  const onUserChange = (message) => (updated) => {
    setUser(updated);
    invalidate();
    toast.success(message);
  };
  const avatar = useMutation({ mutationFn: profileService.uploadAvatar, onSuccess: onUserChange('Profile photo updated'), onError: (e) => toast.error(e.message) });
  const removeAvatar = useMutation({ mutationFn: profileService.removeAvatar, onSuccess: onUserChange('Profile photo removed') });

  const onPhoto = (file) => {
    if (!file) return;
    const ext = `.${file.name.split('.').pop().toLowerCase()}`;
    if (!AVATAR_ACCEPT.split(',').includes(ext)) return toast.error('Please choose a JPG, PNG or WebP image');
    if (file.size > MAX_AVATAR_MB * 1024 * 1024) return toast.error(`Image must be ${MAX_AVATAR_MB} MB or smaller`);
    avatar.mutate(file);
  };

  const onSubmit = async (values) => {
    try {
      onUserChange('Profile updated')(await profileService.update(values));
    } catch (err) {
      applyServerErrors(err, setError);
    }
  };

  const timezones = TIMEZONES.includes(user.timezone) ? TIMEZONES : [user.timezone, ...TIMEZONES];

  return (
    <PageTransition>
      <PageHeader title="Profile" description="Your personal details." />

      <div className="grid gap-6 xl:grid-cols-[20rem_1fr]">
        <Card className="h-fit text-center">
          <div className="relative mx-auto w-fit">
            <Avatar name={user.name} src={user.avatarUrl} size="xl" />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="absolute right-0 bottom-0 flex h-8 w-8 items-center justify-center rounded-full border-2 border-surface bg-emerald-600 text-white shadow transition hover:bg-emerald-700"
              aria-label="Change profile photo"
              disabled={avatar.isPending}
            >
              <Camera className="h-4 w-4" />
            </button>
            <input
              ref={fileRef}
              type="file"
              accept={AVATAR_ACCEPT}
              className="hidden"
              onChange={(e) => {
                onPhoto(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-ink">{user.name}</h2>
          <p className="text-sm text-muted">Vault owner since {formatDate(user.createdAt, { month: 'long', year: 'numeric' })}</p>
          {user.avatarUrl && (
            <button type="button" onClick={() => removeAvatar.mutate()} className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-red-600">
              <Trash2 className="h-3 w-3" /> Remove photo
            </button>
          )}
          <ul className="mt-6 space-y-2.5 border-t border-line pt-5 text-left text-sm">
            <li className="flex items-center gap-2 text-ink">
              <Mail className="h-4 w-4 text-muted" /> <span className="truncate">{user.email}</span>
            </li>
            <li className="flex items-center gap-2 text-ink">
              <Phone className="h-4 w-4 text-muted" /> {user.phone || <span className="text-muted">No phone added</span>}
            </li>
            <li className="flex items-center gap-2 text-ink">
              <MapPin className="h-4 w-4 shrink-0 text-muted" /> <span className="truncate">{user.address || <span className="text-muted">No address added</span>}</span>
            </li>
          </ul>
        </Card>

        <Card>
          <CardHeader title="Personal information" />
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Full name" required error={errors.name?.message} {...register('name', rules.required('Name'))} />
              <Input label="Email" type="email" required error={errors.email?.message} {...register('email', { ...rules.required('Email'), ...rules.email })} />
              <Input label="Phone" type="tel" error={errors.phone?.message} {...register('phone', rules.phone)} />
              <Select label="Language" options={LANGUAGES} {...register('language')} />
              <Input label="Address" className="sm:col-span-2" error={errors.address?.message} {...register('address', { maxLength: { value: 300, message: 'Address is too long' } })} />
              <Select label="Timezone" className="sm:col-span-2" options={timezones.map((tz) => ({ value: tz, label: tz.replace(/_/g, ' ') }))} {...register('timezone')} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" disabled={!isDirty} onClick={() => reset(pickProfile(user))}>
                Cancel
              </Button>
              <Button type="submit" loading={isSubmitting} disabled={!isDirty}>
                Save changes
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </PageTransition>
  );
}
