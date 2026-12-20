import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button, Input } from '../../components/ui';
import { useAuth } from '../../hooks/useAuth';
import { useDocumentTitle } from '../../hooks/useUtils';
import { applyServerErrors, rules } from '../../utils/forms';

export default function LoginPage() {
  useDocumentTitle('Log in');
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const {
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { email: '', password: '' } });

  const onSubmit = async (values) => {
    try {
      await login(values);
      navigate(location.state?.from?.pathname || '/app/dashboard', { replace: true });
    } catch (err) {
      applyServerErrors(err, setError);
    }
  };

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight text-ink">Welcome back</h1>
      <p className="mt-1 text-sm text-muted">Log in to your vault.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4" noValidate>
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register('email', { ...rules.required('Email'), ...rules.email })}
        />
        <div>
          <Input
            label="Password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            error={errors.password?.message}
            {...register('password', rules.required('Password'))}
          />
          <div className="mt-2 text-right">
            <Link to="/forgot-password" className="text-xs font-medium text-emerald-600 hover:underline">
              Forgot password?
            </Link>
          </div>
        </div>
        <Button type="submit" className="w-full" size="lg" loading={isSubmitting}>
          Log in
        </Button>
      </form>

      {import.meta.env.DEV && (
        <button
          type="button"
          onClick={() => {
            setValue('email', 'demo@legacyvault.app');
            setValue('password', 'Demo@1234');
          }}
          className="mt-4 w-full rounded-xl border border-dashed border-line px-3 py-2 text-xs text-muted transition hover:border-emerald-400 hover:text-ink"
        >
          Fill demo account (demo@legacyvault.app)
        </button>
      )}

      <p className="mt-8 text-center text-sm text-muted">
        New to LegacyVault?{' '}
        <Link to="/register" className="font-medium text-emerald-600 hover:underline">
          Create an account
        </Link>
      </p>
    </>
  );
}
