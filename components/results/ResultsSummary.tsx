import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { formatTimerClock } from '@/lib/utils/exam';
import type { AttemptSummary } from '@/types/exam';

export interface ResultsSummaryProps {
  readonly attempt: AttemptSummary;
  readonly questionSetId: string;
  readonly questionSetTitle: string;
}

/**
 * Displays the top report-card analytics for a completed exam attempt:
 * accuracy percentage, finish reason, time taken, and answer tallies.
 */
export function ResultsSummary({
  attempt,
  questionSetId,
  questionSetTitle,
}: ResultsSummaryProps) {
  const isTimeout = attempt.finishReason === 'timeout';

  return (
    <Card padding="lg" className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <Badge variant={isTimeout ? 'warning' : 'success'}>
            {isTimeout ? 'Time Expired (Auto-Submitted)' : 'Practice Completed'}
          </Badge>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {questionSetTitle}
          </h1>
          <p className="text-xs text-foreground-muted">
            Completed on{' '}
            {attempt.completedAt.toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        </div>

        {/* Big Accuracy Score Badge */}
        <div className="flex shrink-0 flex-col items-center justify-center rounded-2xl border border-primary-soft bg-primary-soft/25 px-6 py-4 text-center">
          <span className="text-xs font-semibold uppercase tracking-wider text-primary">
            Accuracy
          </span>
          <span className="mt-0.5 text-4xl font-extrabold text-foreground">
            {attempt.scorePercentage}%
          </span>
          <span className="text-xs text-foreground-muted">
            {attempt.correctCount} / {attempt.totalQuestions} correct
          </span>
        </div>
      </div>

      {/* Stat Tiles */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-border-subtle bg-marina-cream/40 p-3.5">
          <p className="text-xs text-foreground-muted">Time Taken</p>
          <p className="mt-1 font-mono text-lg font-bold text-foreground">
            {formatTimerClock(attempt.timeElapsedSeconds)}
          </p>
        </div>

        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
          <p className="text-xs text-emerald-700">Correct</p>
          <p className="mt-1 text-lg font-bold text-emerald-800">
            {attempt.correctCount}
          </p>
        </div>

        <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3.5">
          <p className="text-xs text-rose-700">Wrong</p>
          <p className="mt-1 text-lg font-bold text-rose-800">
            {attempt.wrongCount}
          </p>
        </div>

        <div className="rounded-xl border border-border-subtle bg-surface-muted/70 p-3.5">
          <p className="text-xs text-foreground-muted">Unanswered</p>
          <p className="mt-1 text-lg font-bold text-foreground">
            {attempt.unansweredCount}
          </p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle/70 pt-5">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-surface px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted"
        >
          &larr; Back to Question Sets
        </Link>

        <Link
          href={`/sets/${questionSetId}`}
          className="inline-flex items-center gap-1.5 rounded-full bg-accent-warm px-5 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-accent-warm-hover"
        >
          Practice Again &rarr;
        </Link>
      </div>
    </Card>
  );
}
