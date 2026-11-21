'use client';

import { useEffect, useState } from 'react';

const INITIAL_COUNTDOWN_SECONDS = 3;

export interface StartCountdownProps {
  readonly title: string;
  readonly onComplete: () => void;
}

/**
 * Full-screen 3-2-1 visual focus overlay before entering the active exam workspace.
 */
export function StartCountdown({ title, onComplete }: StartCountdownProps) {
  const [secondsLeft, setSecondsLeft] = useState(INITIAL_COUNTDOWN_SECONDS);

  useEffect(() => {
    if (secondsLeft <= 0) {
      onComplete();
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [secondsLeft, onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-marina-cream px-6 text-center">
      <p className="text-xs font-semibold uppercase tracking-widest text-primary">
        Get Ready
      </p>
      <h1 className="mt-2 max-w-md text-xl font-bold text-foreground sm:text-2xl">
        {title}
      </h1>

      <div
        key={secondsLeft}
        className="mt-8 flex h-28 w-28 items-center justify-center rounded-full border-4 border-primary bg-surface text-5xl font-extrabold text-primary shadow-lg animate-pulse"
        aria-live="polite"
      >
        {secondsLeft > 0 ? secondsLeft : 'Go!'}
      </div>

      <p className="mt-6 text-sm text-foreground-muted">
        Starting your practice session...
      </p>
    </div>
  );
}
