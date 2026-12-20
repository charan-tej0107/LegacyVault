import { useMutation } from '@tanstack/react-query';
import { Bell, KeyRound, Monitor, Moon, Palette, Sun, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { Button, Card, CardHeader, Input, Modal, PageHeader, PageTransition, Toggle } from '../components/ui';
import { useAuth, useTheme } from '../hooks/useAuth';
import { useDocumentTitle } from '../hooks/useUtils';
import { authService, profileService } from '../services';
import { cn } from '../utils/cn';
import { applyServerErrors, rules } from '../utils/forms';

const THEMES = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
];

const NOTIFICATION_OPTIONS = [
  { key: 'inApp', label: 'In-app notifications', description: 'Show alerts in the bell menu when something changes in your vault.' },
  { key: 'reminderAlerts', label: 'Reminder alerts', description: 'Highlight renewals and documents that are about to expire.' },
  { key: 'weeklySummary', label: 'Weekly summary', description: 'A weekly digest of your vault activity (coming soon).' },
];

function ChangePasswordCard() {
  const { startSession } = useAuth();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' } });

  const onSubmit = async ({ currentPassword, newPassword }) => {
    try {
      // The API returns a fresh token because the old one is invalidated.
      startSession(await authService.changePassword({ currentPassword, newPassword }));
      reset();
      toast.success('Password changed');
    } catch (err) {
      applyServerErrors(err, setError);
    }
  };

  return (
    <Card>
      <CardHeader title="Change password" icon={KeyRound} />
      <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-3" noValidate>
        <Input label="Current password" type="password" autoComplete="current-password" error={errors.currentPassword?.message} {...register('currentPassword', rules.required('Current password'))} />
        <Input label="New password" type="password" autoComplete="new-password" error={errors.newPassword?.message} {...register('newPassword', rules.password)} />
        <Input
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword', { validate: (v) => v === watch('newPassword') || 'Passwords do not match' })}
        />
        <div className="flex justify-end sm:col-span-3">
          <Button type="submit" loading={isSubmitting}>
            Update password
          </Button>
        </div>
      </form>
    </Card>
  );
}

function PreferencesCards() {
  const { user, setUser } = useAuth();
  const { theme, setTheme } = useTheme();
  const save = useMutation({
    mutationFn: profileService.updatePreferences,
    onSuccess: (updated) => {
      setUser(updated);
      toast.success('Preferences saved');
    },
    onError: (e) => toast.error(e.message),
  });
  const prefs = user.preferences?.notifications ?? {};

  return (
    <>
      <Card>
        <CardHeader title="Notification preferences" icon={Bell} />
        <div className="divide-y divide-line">
          {NOTIFICATION_OPTIONS.map((opt) => (
            <Toggle
              key={opt.key}
              label={opt.label}
              description={opt.description}
              checked={Boolean(prefs[opt.key])}
              disabled={save.isPending}
              onChange={(checked) => save.mutate({ notifications: { [opt.key]: checked } })}
            />
          ))}
        </div>
      </Card>

      <Card>
        <CardHeader title="Theme" icon={Palette} />
        <div className="grid grid-cols-3 gap-3">
          {THEMES.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              type="button"
              onClick={() => {
                setTheme(value);
                save.mutate({ theme: value });
              }}
              className={cn(
                'flex flex-col items-center gap-2 rounded-xl border-2 px-3 py-4 text-sm font-medium transition',
                theme === value ? 'border-emerald-600 bg-emerald-50/50 text-ink dark:bg-emerald-500/5' : 'border-line text-muted hover:text-ink',
              )}
              aria-pressed={theme === value}
            >
              <Icon className="h-5 w-5" />
              {label}
            </button>
          ))}
        </div>
      </Card>
    </>
  );
}

function DangerZone() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState('');
  const remove = useMutation({
    mutationFn: profileService.deleteAccount,
    onSuccess: async () => {
      await logout();
      toast.success('Your account has been deleted');
      navigate('/', { replace: true });
    },
    onError: (e) => toast.error(e.message),
  });

  return (
    <Card className="border-red-200 dark:border-red-500/30">
      <CardHeader title="Danger zone" icon={TriangleAlert} />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-ink">Delete account</p>
          <p className="text-sm text-muted">Permanently delete your account, documents and all vault data.</p>
        </div>
        <Button variant="danger" onClick={() => setOpen(true)}>
          Delete account
        </Button>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Delete your account?"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" disabled={!password} loading={remove.isPending} onClick={() => remove.mutate(password)}>
              Delete permanently
            </Button>
          </>
        }
      >
        <p className="text-sm text-muted">
          This permanently deletes every document, contact, reminder and note in your vault. <strong className="text-ink">This cannot be undone.</strong>
        </p>
        <Input label="Confirm with your password" type="password" className="mt-4" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
      </Modal>
    </Card>
  );
}

export default function SettingsPage() {
  useDocumentTitle('Settings');
  return (
    <PageTransition>
      <PageHeader title="Settings" description="Security, notifications and appearance." />
      <div className="space-y-6">
        <ChangePasswordCard />
        <div className="grid gap-6 lg:grid-cols-2">
          <PreferencesCards />
        </div>
        <DangerZone />
      </div>
    </PageTransition>
  );
}
