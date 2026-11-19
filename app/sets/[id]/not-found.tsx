import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Card } from '@/components/ui/Card';

/**
 * Rendered automatically when `notFound()` is called in `/sets/[id]`.
 */
export default function SetNotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="mx-auto flex w-full max-w-2xl flex-1 items-center justify-center px-4 py-16">
        <Card padding="lg" className="w-full text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary-soft/45 text-primary">
            <svg
              className="h-6 w-6"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.8}
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z"
              />
            </svg>
          </div>

          <h1 className="mt-4 text-xl font-bold text-foreground">
            Question Set Not Found
          </h1>
          <p className="mt-2 text-sm text-foreground-muted">
            This question set may have been deleted or the link may be invalid.
          </p>

          <div className="mt-6">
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
