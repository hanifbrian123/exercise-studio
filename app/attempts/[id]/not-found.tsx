import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Card } from '@/components/ui/Card';

/**
 * Rendered when an attempt ID does not exist in PostgreSQL.
 */
export default function AttemptNotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="mx-auto flex w-full max-w-2xl flex-1 items-center justify-center px-4 py-16">
        <Card padding="lg" className="w-full text-center space-y-4">
          <h1 className="text-xl font-bold text-foreground">
            Attempt Result Not Found
          </h1>
          <p className="text-sm text-foreground-muted">
            This practice attempt could not be found or its question set was
            deleted.
          </p>
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-primary-hover"
            >
              &larr; Back to Question Sets
            </Link>
          </div>
        </Card>
      </main>
    </div>
  );
}
