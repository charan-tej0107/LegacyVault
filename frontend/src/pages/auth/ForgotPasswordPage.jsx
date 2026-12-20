import { MailCheck } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { Button, Input } from '../../components/ui';
import { useDocumentTitle } from '../../hooks/useUtils';
import { authService } from '../../services';
import { applyServerErrors, rules } from '../../utils/forms';

/**
 * Mock flow: there is no email service in the MVP. In development the API
 * returns the reset token, and we show the link that would have been emailed.
 */
export default function ForgotPasswordPage() {
  useDocumentTitle('Forgot password');
  const [result, setResult] = useState(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { email: '' } });

  const onSubmit = async ({ email }) => {
    try {
      const res = await authService.forgotPassword(email);
      setResult({ message: res.message, token: res.data?.resetToken });
    } catch (err) {
      applyServerErrors(err, setError);
    }
  };

  if (result) {
    return (
      <div className="text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10">
          <MailCheck className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-ink">Check your inbox</h1>
        <p className="mt-2 text-sm text-muted">{result.message}.</p>

        {result.token && (
          <div className="mt-6 rounded-xl border border-dashed border-amber-400 bg-amber-50 p-4 text-left text-sm dark:bg-amber-500/10">
            <p className="font-medium text-amber-800 dark:text-amber-300">Demo mode</p>
            <p className="mt-1 text-amber-700 dark:text-amber-200/80">
              Email delivery is mocked in this MVP. Use the link below as if it came from your inbox.
            </p>
            <Link
              to={`/reset-password?token=${result.token}`}
              className="mt-3 inline-block font-medium text-emerald-700 hover:underline dark:text-emerald-400"
            >
              Open reset link →
            </Link>
          </div>
        )}
        <Link to="/login" className="mt-8 inline-block text-sm font-medium text-emerald-600 hover:underline">
          Back to log in
        </Link>
      </div>
    );
  }

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight text-ink">Forgot your password?</h1>
      <p className="mt-1 text-sm text-muted">Enter your email and we’ll send you a reset link.</p>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4" noValidate>
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email', { ...rules.required('Email'), ...rules.email })}
        />
        <Button type="submit" className="w-full" size="lg" loading={isSubmitting}>
          Send reset link
        </Button>
      </form>
      <p className="mt-8 text-center text-sm text-muted">
        Remembered it?{' '}
        <Link to="/login" className="font-medium text-emerald-600 hover:underline">
          Log in
        </Link>
      </p>
    </>
  );
}
