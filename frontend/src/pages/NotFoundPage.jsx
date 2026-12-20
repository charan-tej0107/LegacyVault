import { Link } from 'react-router-dom';
import { Button, LogoMark } from '../components/ui';
import { useDocumentTitle } from '../hooks/useUtils';

export default function NotFoundPage() {
  useDocumentTitle('Page not found');
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <LogoMark className="h-12 w-12" />
      <p className="mt-8 text-sm font-semibold text-emerald-600">404</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink">This page isn't in the vault</h1>
      <p className="mt-2 text-muted">The page you're looking for doesn't exist or has moved.</p>
      <Button as={Link} to="/" className="mt-8">
        Back to home
      </Button>
    </div>
  );
}
