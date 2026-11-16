import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import type { QuestionSetSummary } from '@/types/exam';

export interface QuestionSetCardProps {
  readonly questionSet: QuestionSetSummary;
  readonly onInspectJson?: (questionSetId: string) => void;
  readonly onDelete?: (questionSetId: string) => void;
}

/**
 * Displays a single QuestionSet card in the library grid with metadata,
 * last attempt score bar, and quick action buttons (JSON, Delete, Practice).
 */
export function QuestionSetCard({
  questionSet,
  onInspectJson,
  onDelete,
}: QuestionSetCardProps) {
  const { id, title, description, questionCount, settings, lastAttempt } =
    questionSet;

  const durationLabel = settings.hasLimitedDuration
    ? `${settings.durationMinutes}m limit`
    : 'Untimed';

  return (
    <Card
      padding="md"
      isInteractive
      className="flex flex-col justify-between gap-5"
    >
      {/* Top Section: Title, Metadata & Description */}
      <div>
        <h2 className="text-lg font-bold text-foreground leading-snug">
          {title}
        </h2>

        {/* Metadata Row */}
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-foreground-muted">
          <span>
            {questionCount} {questionCount === 1 ? 'question' : 'questions'}
          </span>
          <span aria-hidden="true">&middot;</span>
          <span>{durationLabel}</span>
          {settings.randomizeChoices && (
            <>
              <span aria-hidden="true">&middot;</span>
              <span>Shuffled choices</span>
            </>
          )}
        </div>

        {/* Description */}
        {description && (
          <p className="mt-3 text-sm text-foreground-muted line-clamp-2 leading-relaxed">
            {description}
          </p>
        )}
      </div>

      {/* Middle Section: Last Attempt Score Banner */}
      <div>
        {lastAttempt ? (
          <Link
            href={`/attempts/${lastAttempt.id}`}
            className="group flex items-center justify-between rounded-xl border border-primary-soft/60 bg-primary-soft/20 px-3.5 py-2.5 text-xs transition-colors hover:border-primary/40 hover:bg-primary-soft/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <div className="flex items-center gap-2">
              <span className="font-semibold text-foreground">
                Last score: {lastAttempt.scorePercentage}%
              </span>
              <span className="text-foreground-muted">
                ({lastAttempt.correctCount}/{lastAttempt.totalQuestions} correct)
              </span>
            </div>
            <span className="font-medium text-primary group-hover:underline">
              View Result &rarr;
            </span>
          </Link>
        ) : (
          <div className="flex items-center justify-between rounded-xl border border-border-subtle/70 bg-marina-cream/50 px-3.5 py-2.5 text-xs text-foreground-muted">
            <span>Not attempted yet</span>
            <span>Ready to practice</span>
          </div>
        )}

        {/* Bottom Section: Actions Footer */}
        <div className="mt-4 flex items-center justify-between border-t border-border-subtle/60 pt-4">
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onInspectJson?.(id)}
              aria-label={`View or edit JSON for ${title}`}
              leftIcon={
                <svg
                  className="h-4 w-4"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.8}
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M17.25 6.75 22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3-4.5 16.5"
                  />
                </svg>
              }
            >
              JSON
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete?.(id)}
              aria-label={`Delete ${title}`}
              className="hover:text-rose-600"
            >
              <svg
                className="h-4 w-4"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.8}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"
                />
              </svg>
            </Button>
          </div>

          <Link
            href={`/sets/${id}`}
            className="inline-flex items-center gap-1.5 rounded-full bg-accent-warm px-4 py-1.5 text-xs font-medium text-white shadow-xs transition-colors hover:bg-accent-warm-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-warm focus-visible:ring-offset-2"
          >
            <span>Practice</span>
            <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>
      </div>
    </Card>
  );
}

