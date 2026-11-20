import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ExamConfigForm } from '@/components/exam/ExamConfigForm';
import { getQuestionSetPreviewById } from '@/lib/db/question-sets';

export interface SetPreviewPageProps {
  readonly params: Promise<{ readonly id: string }>;
}

/**
 * Formats seconds into a readable `Xm Ys` string for attempt history summaries.
 */
function formatElapsedDuration(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes === 0) {
    return `${seconds}s`;
  }
  return `${minutes}m ${seconds}s`;
}

/**
 * Async Server Component that resolves the dynamic `[id]` route parameter
 * and fetches the question set preview from PostgreSQL.
 */
async function SetPreviewLoader({ params }: SetPreviewPageProps) {
  const { id } = await params;
  const preview = await getQuestionSetPreviewById(id);

  if (!preview) {
    notFound();
  }

  const {
    title,
    description,
    questionCount,
    singleChoiceCount,
    multipleChoiceCount,
    lastAttempt,
  } = preview;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6 sm:py-10">
        {/* Back Breadcrumb */}
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground-muted hover:text-foreground transition-colors"
          >
            <span aria-hidden="true">&larr;</span>
            <span>Back to Question Sets</span>
          </Link>
        </div>

        {/* Set Details & Breakdown Card */}
        <Card padding="lg" className="space-y-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="primary">
                {questionCount} {questionCount === 1 ? 'Question' : 'Questions'}
              </Badge>
              {singleChoiceCount > 0 && (
                <Badge variant="neutral">
                  {singleChoiceCount} Single Choice
                </Badge>
              )}
              {multipleChoiceCount > 0 && (
                <Badge variant="warm">
                  {multipleChoiceCount} Multiple Choice
                </Badge>
              )}
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {title}
            </h1>

            {description && (
              <p className="text-sm leading-relaxed text-foreground-muted sm:text-base">
                {description}
              </p>
            )}
          </div>

          {/* Previous Attempt Summary (if attempted) */}
          {lastAttempt && (
            <div className="rounded-xl border border-primary-soft/60 bg-primary-soft/20 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                  Previous Attempt
                </span>
                <Link
                  href={`/attempts/${lastAttempt.id}`}
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Review Answers &rarr;
                </Link>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div>
                  <p className="text-xs text-foreground-muted">Score</p>
                  <p className="text-lg font-bold text-foreground">
                    {lastAttempt.scorePercentage}%
                  </p>
                </div>
                <div>
                  <p className="text-xs text-foreground-muted">Correct</p>
                  <p className="text-lg font-bold text-emerald-700">
                    {lastAttempt.correctCount}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-foreground-muted">Wrong</p>
                  <p className="text-lg font-bold text-rose-700">
                    {lastAttempt.wrongCount}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-foreground-muted">Time Taken</p>
                  <p className="text-lg font-bold text-foreground">
                    {formatElapsedDuration(lastAttempt.timeElapsedSeconds)}
                  </p>
                </div>
              </div>
            </div>
          )}
        </Card>

        {/* Exam Configuration Form */}
        <ExamConfigForm
          questionSetId={preview.id}
          defaultSettings={preview.settings}
          questionCount={preview.questionCount}
        />
      </main>
    </div>
  );
}

/**
 * Loading skeleton streamed while fetching the question set preview.
 */
function SetPreviewSkeleton() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6 sm:py-10">
        <div className="h-5 w-40 animate-pulse rounded-md bg-surface-muted" />
        <div className="h-52 animate-pulse rounded-2xl border border-border-subtle bg-surface" />
        <div className="h-64 animate-pulse rounded-2xl border border-border-subtle bg-surface" />
      </main>
    </div>
  );
}

/**
 * Dynamic Route: `/sets/[id]`
 */
export default function SetPreviewPage({ params }: SetPreviewPageProps) {
  return (
    <Suspense fallback={<SetPreviewSkeleton />}>
      <SetPreviewLoader params={params} />
    </Suspense>
  );
}
