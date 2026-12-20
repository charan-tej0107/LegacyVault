import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Input } from '../../components/ui';
import { useAuth } from '../../hooks/useAuth';
import { useDocumentTitle } from '../../hooks/useUtils';
import { authService } from '../../services';
import { applyServerErrors, rules } from '../../utils/forms';

export default function ResetPasswordPage() {
  useDocumentTitle('Reset password');
  const [params] = useSearchParams();
  const token = params.get('token');
  const { startSession } = useAuth();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { password: '', confirmPassword: '' } });

  const onSubmit = async ({ password }) => {
    try {
      startSession(await authService.resetPassword({ token, password }));
      toast.success('Password updated. You are now logged in.');
      navigate('/app/dashboard', { replace: true });
    } catch (err) {
      applyServerErrors(err, setError);
    }
  };

  if (!token) {
    return (
      <div className="text-center">
        <h1 className="text-2xl font-semibold text-ink">Invalid reset link</h1>
        <p className="mt-2 text-sm text-muted">This link is missing its token. Request a new one.</p>
        <Link to="/forgot-password" className="mt-6 inline-block text-sm font-medium text-emerald-600 hover:underline">
          Request new link
        </Link>
      </div>
    );
  }

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight text-ink">Set a new password</h1>
      <p className="mt-1 text-sm text-muted">Choose a strong password you don’t use elsewhere.</p>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4" noValidate>
        <Input label="New password" type="password" autoComplete="new-password" error={errors.password?.message} {...register('password', rules.password)} />
        <Input
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword', { validate: (v) => v === watch('password') || 'Passwords do not match' })}
        />
        <Button type="submit" className="w-full" size="lg" loading={isSubmitting}>
          Reset password
        </Button>
      </form>
    </>
  );
}
