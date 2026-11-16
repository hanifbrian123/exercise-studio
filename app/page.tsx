import { Suspense } from 'react';
import { getQuestionSetSummaries } from '@/lib/db/question-sets';
import { QuestionSetLibrary } from '@/components/library/QuestionSetLibrary';
import { Header } from '@/components/layout/Header';

/**
 * Async Server Component that fetches fresh question set summaries
 * from PostgreSQL on every request.
 */
async function QuestionSetLibraryLoader() {
  const questionSets = await getQuestionSetSummaries();
  return <QuestionSetLibrary questionSets={questionSets} />;
}

/**
 * Instant loading skeleton shipped in the static shell while
 * PostgreSQL streams the question sets.
 */
function LibraryLoadingSkeleton() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6 sm:py-10">
        <div className="space-y-2">
          <div className="h-8 w-48 animate-pulse rounded-lg bg-surface-muted" />
          <div className="h-4 w-80 animate-pulse rounded-lg bg-surface-muted" />
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="h-52 animate-pulse rounded-2xl border border-border-subtle bg-surface" />
          <div className="h-52 animate-pulse rounded-2xl border border-border-subtle bg-surface" />
        </div>
      </main>
    </div>
  );
}

/**
 * Home Screen Server Component.
 * Wraps the uncached database query inside <Suspense> as required by
 * Next.js 16 Cache Components (`cacheComponents: true`).
 */
export default function HomePage() {
  return (
    <Suspense fallback={<LibraryLoadingSkeleton />}>
      <QuestionSetLibraryLoader />
    </Suspense>
  );
}
