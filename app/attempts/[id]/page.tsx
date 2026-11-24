import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { ResultsSummary } from '@/components/results/ResultsSummary';
import { AnswerReviewList } from '@/components/results/AnswerReviewList';
import { getAttemptReviewById } from '@/lib/db/attempts';

export interface AttemptResultPageProps {
  readonly params: Promise<{ readonly id: string }>;
}

/**
 * Async Server Component fetching the attempt analytics and question review data.
 */
async function AttemptResultLoader({ params }: AttemptResultPageProps) {
  const { id } = await params;
  const reviewData = await getAttemptReviewById(id);

  if (!reviewData) {
    notFound();
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6 sm:py-10">
        <ResultsSummary
          attempt={reviewData.attempt}
          questionSetId={reviewData.attempt.questionSetId}
          questionSetTitle={reviewData.questionSetTitle}
        />

        <AnswerReviewList
          questions={reviewData.questions}
          answers={reviewData.attempt.answers}
        />
      </main>
    </div>
  );
}

/**
 * Loading skeleton streamed while fetching attempt results.
 */
function AttemptResultSkeleton() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6 sm:py-10">
        <div className="h-64 animate-pulse rounded-2xl border border-border-subtle bg-surface" />
        <div className="h-52 animate-pulse rounded-2xl border border-border-subtle bg-surface" />
      </main>
    </div>
  );
}

/**
 * Dynamic Results & Answer Review Route: `/attempts/[id]`
 */
export default function AttemptResultPage({ params }: AttemptResultPageProps) {
  return (
    <Suspense fallback={<AttemptResultSkeleton />}>
      <AttemptResultLoader params={params} />
    </Suspense>
  );
}
