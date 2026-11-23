import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { getQuestionSetById } from '@/lib/db/question-sets';
import { ExamWorkspace } from '@/components/exam/ExamWorkspace';
import type { ExamRuntimeConfig } from '@/hooks/useExamEngine';

const MIN_DURATION_MINUTES = 1;
const MAX_DURATION_MINUTES = 180;

export interface PracticePageProps {
  readonly params: Promise<{ readonly id: string }>;
  readonly searchParams: Promise<{
    readonly timed?: string;
    readonly duration?: string;
    readonly shuffle?: string;
  }>;
}

/**
 * Resolves runtime exam configuration from URL search params with safe fallbacks
 * to the question set's stored defaults.
 */
function resolveRuntimeConfig(
  query: { readonly timed?: string; readonly duration?: string; readonly shuffle?: string },
  defaults: ExamRuntimeConfig
): ExamRuntimeConfig {
  const hasLimitedDuration =
    query.timed !== undefined ? query.timed === 'true' : defaults.hasLimitedDuration;

  const randomizeChoices =
    query.shuffle !== undefined
      ? query.shuffle === 'true'
      : defaults.randomizeChoices;

  let durationMinutes = defaults.durationMinutes;
  if (query.duration !== undefined) {
    const parsed = Number.parseInt(query.duration, 10);
    if (!Number.isNaN(parsed)) {
      durationMinutes = Math.min(
        MAX_DURATION_MINUTES,
        Math.max(MIN_DURATION_MINUTES, parsed)
      );
    }
  }

  return {
    hasLimitedDuration,
    durationMinutes,
    randomizeChoices,
  };
}

/**
 * Async Server Component fetching the full QuestionSet (with ordered questions & choices)
 * before mounting the interactive client ExamWorkspace.
 */
async function PracticeLoader({ params, searchParams }: PracticePageProps) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const questionSet = await getQuestionSetById(id);

  if (!questionSet || questionSet.questions.length === 0) {
    notFound();
  }

  const config = resolveRuntimeConfig(query, questionSet.settings);

  return <ExamWorkspace questionSet={questionSet} config={config} />;
}

/**
 * Full-screen skeleton displayed while loading the practice session.
 */
function PracticeLoadingSkeleton() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-marina-cream">
      <div className="text-center space-y-3">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        <p className="text-sm font-medium text-foreground-muted">
          Preparing your practice workspace...
        </p>
      </div>
    </div>
  );
}

/**
 * Active Practice Route: `/sets/[id]/practice`
 */
export default function PracticePage({
  params,
  searchParams,
}: PracticePageProps) {
  return (
    <Suspense fallback={<PracticeLoadingSkeleton />}>
      <PracticeLoader params={params} searchParams={searchParams} />
    </Suspense>
  );
}
