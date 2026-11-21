import { formatTimerClock } from '@/lib/utils/exam';

export interface ExamTimerProps {
  readonly hasLimitedDuration: boolean;
  readonly remainingSeconds: number;
  readonly elapsedSeconds: number;
  readonly isLowTimeWarning: boolean;
}

/**
 * Displays either a countdown clock (with low-time warning under 60s)
 * or an ascending elapsed timer in untimed mode.
 */
export function ExamTimer({
  hasLimitedDuration,
  remainingSeconds,
  elapsedSeconds,
  isLowTimeWarning,
}: ExamTimerProps) {
  const displaySeconds = hasLimitedDuration ? remainingSeconds : elapsedSeconds;
  const formattedTime = formatTimerClock(displaySeconds);

  const badgeStyle = isLowTimeWarning
    ? 'border-rose-300 bg-rose-50 text-rose-700 animate-pulse'
    : 'border-border-subtle bg-surface text-foreground';

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-mono font-semibold shadow-2xs transition-colors ${badgeStyle}`}
      aria-label={
        hasLimitedDuration
          ? `Time remaining: ${formattedTime}`
          : `Time elapsed: ${formattedTime}`
      }
    >
      <svg
        className="h-4 w-4 shrink-0"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={2}
        stroke="currentColor"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
        />
      </svg>
      <span>{formattedTime}</span>
      {!hasLimitedDuration && (
        <span className="text-[11px] font-sans font-normal text-foreground-muted">
          elapsed
        </span>
      )}
    </div>
  );
}
