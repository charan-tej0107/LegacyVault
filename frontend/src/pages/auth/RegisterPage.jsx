import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Input } from '../../components/ui';
import { useAuth } from '../../hooks/useAuth';
import { useDocumentTitle } from '../../hooks/useUtils';
import { applyServerErrors, rules } from '../../utils/forms';

export default function RegisterPage() {
  useDocumentTitle('Create account');
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { name: '', email: '', password: '', confirmPassword: '' } });

  const onSubmit = async ({ name, email, password }) => {
    try {
      const user = await registerUser({ name, email, password });
      toast.success(`Welcome to LegacyVault, ${user.name.split(' ')[0]}!`);
      navigate('/app/dashboard', { replace: true });
    } catch (err) {
      applyServerErrors(err, setError);
    }
  };

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight text-ink">Create your vault</h1>
      <p className="mt-1 text-sm text-muted">It takes less than a minute.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4" noValidate>
        <Input
          label="Full name"
          autoComplete="name"
          placeholder="Alex Carter"
          error={errors.name?.message}
          {...register('name', { ...rules.required('Name'), maxLength: { value: 80, message: 'Name is too long' } })}
        />
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register('email', { ...rules.required('Email'), ...rules.email })}
        />
        <Input
          label="Password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters, with a letter and a number"
          error={errors.password?.message}
          {...register('password', rules.password)}
        />
        <Input
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword', {
            validate: (v) => v === watch('password') || 'Passwords do not match',
          })}
        />
        <Button type="submit" className="w-full" size="lg" loading={isSubmitting}>
          Create account
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-muted">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-emerald-600 hover:underline">
          Log in
        </Link>
      </p>
    </>
  );
}
