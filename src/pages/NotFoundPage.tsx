import { Link } from 'react-router-dom';
import { PublicHeader } from '@/components/layout/PublicHeader';
import { PublicFooter } from '@/components/layout/PublicFooter';

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] flex flex-col">
      <PublicHeader />
      <main className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-4">
        <span className="font-mono text-sm text-[var(--accent-secondary)]">404</span>
        <h1 className="font-display text-3xl font-bold">Page Not Found</h1>
        <p className="text-sm text-[var(--text-muted)] max-w-md">
          The page you requested could not be found. Return to the home page or dashboard.
        </p>
        <div className="flex gap-3 pt-2">
          <Link to="/" className="btn-secondary">
            Home
          </Link>
          <Link to="/dashboard" className="btn-primary">
            Dashboard
          </Link>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
