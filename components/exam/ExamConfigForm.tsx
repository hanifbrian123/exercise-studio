'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ToggleSwitch } from '@/components/ui/ToggleSwitch';
import type { QuestionSetSettings } from '@/types/exam';

const DURATION_PRESET_MINUTES = [5, 10, 15, 30] as const;
const MIN_DURATION_MINUTES = 1;
const MAX_DURATION_MINUTES = 180;

export interface ExamConfigFormProps {
  readonly questionSetId: string;
  readonly defaultSettings: QuestionSetSettings;
  readonly questionCount: number;
}

/**
 * Interactive configuration form allowing learners to customize timer and
 * choice-randomization settings before launching an active practice session.
 */
export function ExamConfigForm({
  questionSetId,
  defaultSettings,
  questionCount,
}: ExamConfigFormProps) {
  const router = useRouter();

  const [hasLimitedDuration, setHasLimitedDuration] = useState(
    defaultSettings.hasLimitedDuration
  );
  const [durationMinutes, setDurationMinutes] = useState(
    defaultSettings.durationMinutes
  );
  const [randomizeChoices, setRandomizeChoices] = useState(
    defaultSettings.randomizeChoices
  );

  function handleCustomDurationChange(rawValue: string): void {
    const parsed = Number.parseInt(rawValue, 10);
    if (Number.isNaN(parsed)) {
      setDurationMinutes(MIN_DURATION_MINUTES);
      return;
    }

    const clamped = Math.min(
      MAX_DURATION_MINUTES,
      Math.max(MIN_DURATION_MINUTES, parsed)
    );
    setDurationMinutes(clamped);
  }

  function handleStartExam(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();

    const searchParams = new URLSearchParams({
      timed: String(hasLimitedDuration),
      duration: String(durationMinutes),
      shuffle: String(randomizeChoices),
    });

    router.push(`/sets/${questionSetId}/practice?${searchParams.toString()}`);
  }

  const summaryText = [
    `${questionCount} ${questionCount === 1 ? 'question' : 'questions'}`,
    hasLimitedDuration ? `${durationMinutes}m countdown` : 'Untimed mode',
    randomizeChoices ? 'Shuffled choices' : 'Original choice order',
  ].join(' · ');

  return (
    <Card padding="lg">
      <form onSubmit={handleStartExam} className="space-y-6">
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            Practice Configuration
          </h2>
          <p className="mt-0.5 text-xs text-foreground-muted">
            Customize how this session runs, or keep the set&apos;s recommended
            defaults.
          </p>
        </div>

        {/* Duration Settings */}
        <div className="space-y-4 rounded-xl border border-border-subtle bg-marina-cream/35 p-4">
          <ToggleSwitch
            label="Timed Mode"
            description="Auto-submits when the countdown reaches 00:00."
            checked={hasLimitedDuration}
            onChange={setHasLimitedDuration}
          />

          {hasLimitedDuration && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle/70 pt-3">
              {/* Quick Preset Chips */}
              <div className="flex flex-wrap items-center gap-2">
                {DURATION_PRESET_MINUTES.map((preset) => {
                  const isSelected = durationMinutes === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setDurationMinutes(preset)}
                      className={`rounded-full px-3.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-primary text-white shadow-xs'
                          : 'border border-border-subtle bg-surface text-foreground-muted hover:text-foreground'
                      }`}
                    >
                      {preset}m
                    </button>
                  );
                })}
              </div>

              {/* Custom Minutes Input */}
              <label className="flex items-center gap-2 text-xs text-foreground-muted">
                <span>Custom:</span>
                <input
                  type="number"
                  min={MIN_DURATION_MINUTES}
                  max={MAX_DURATION_MINUTES}
                  value={durationMinutes}
                  onChange={(event) =>
                    handleCustomDurationChange(event.target.value)
                  }
                  className="w-16 rounded-lg border border-border-subtle bg-surface px-2.5 py-1 text-center text-sm font-medium text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  aria-label="Custom duration in minutes"
                />
                <span>min</span>
              </label>
            </div>
          )}
        </div>

        {/* Choice Randomization */}
        <div className="rounded-xl border border-border-subtle bg-marina-cream/35 p-4">
          <ToggleSwitch
            label="Randomize Choices"
            description="Shuffle option order on each attempt while keeping A, B, C, D labels sequential."
            checked={randomizeChoices}
            onChange={setRandomizeChoices}
          />
        </div>

        {/* Footer Launch Row */}
        <div className="flex flex-col gap-3 border-t border-border-subtle/70 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs font-medium text-foreground-muted">
            {summaryText}
          </p>

          <Button
            type="submit"
            variant="dark"
            size="lg"
            disabled={questionCount === 0}
            rightIcon={<span aria-hidden="true">&rarr;</span>}
          >
            Start Working on Questions
          </Button>
        </div>
      </form>
    </Card>
  );
}
