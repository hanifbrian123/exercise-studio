'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import type { Question, UserAnswer } from '@/types/exam';

export type NavigatorFilter = 'all' | 'unanswered' | 'flagged';

export interface QuestionNavigatorProps {
  readonly questions: readonly Question[];
  readonly currentIndex: number;
  readonly answers: Record<string, UserAnswer>;
  readonly onSelectQuestion: (index: number) => void;
}

const NAVIGATOR_TABS: readonly {
  readonly value: NavigatorFilter;
  readonly label: string;
}[] = [
  { value: 'all', label: 'All' },
  { value: 'unanswered', label: 'Left' },
  { value: 'flagged', label: 'Flagged' },
];

/**
 * Strips basic markdown symbols so question snippets read cleanly in the sidebar.
 */
function toPlainSnippet(markdownText: string): string {
  return markdownText
    .replace(/```[\s\S]*?```/g, '[code]')
    .replace(/[`*_#>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Sidebar panel providing a quick-jump number matrix (01, 02, ...) and
 * filterable question snippet list (All, Left, Flagged).
 */
export function QuestionNavigator({
  questions,
  currentIndex,
  answers,
  onSelectQuestion,
}: QuestionNavigatorProps) {
  const [filter, setFilter] = useState<NavigatorFilter>('all');

  const indexedQuestions = questions.map((question, index) => {
    const answer = answers[question.id];
    const isAnswered = (answer?.selectedChoiceIds.length ?? 0) > 0;
    const isFlagged = answer?.isFlagged ?? false;
    return { question, index, isAnswered, isFlagged };
  });

  const visibleItems = indexedQuestions.filter((item) => {
    if (filter === 'unanswered') return !item.isAnswered;
    if (filter === 'flagged') return item.isFlagged;
    return true;
  });

  return (
    <Card padding="md" className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-foreground">
          Question Navigator
        </h2>
        <span className="text-xs text-foreground-muted">
          {indexedQuestions.filter((i) => i.isAnswered).length}/
          {questions.length} done
        </span>
      </div>

      {/* Number Matrix Grid */}
      <div className="grid grid-cols-5 gap-2">
        {indexedQuestions.map(({ question, index, isAnswered, isFlagged }) => {
          const isCurrent = index === currentIndex;
          const label = String(index + 1).padStart(2, '0');

          let buttonClass =
            'border-border-subtle bg-surface text-foreground-muted hover:border-primary/50 hover:text-foreground';

          if (isCurrent) {
            buttonClass =
              'border-primary bg-primary text-white shadow-xs ring-2 ring-primary/25';
          } else if (isAnswered) {
            buttonClass =
              'border-primary-soft bg-primary-soft/45 text-primary font-semibold';
          }

          return (
            <button
              key={question.id}
              type="button"
              onClick={() => onSelectQuestion(index)}
              aria-label={`Jump to question ${index + 1}`}
              aria-current={isCurrent ? 'step' : undefined}
              className={`relative flex h-9 items-center justify-center rounded-lg border text-xs font-medium transition-all cursor-pointer ${buttonClass}`}
            >
              {label}
              {isFlagged && (
                <span
                  className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border border-surface bg-amber-500"
                  title="Flagged"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1 rounded-xl bg-surface-muted/80 p-1">
        {NAVIGATOR_TABS.map((tab) => {
          const isActive = filter === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => setFilter(tab.value)}
              className={`flex-1 rounded-lg py-1 text-xs font-medium transition-colors cursor-pointer ${
                isActive
                  ? 'bg-surface text-foreground shadow-2xs'
                  : 'text-foreground-muted hover:text-foreground'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Filtered Snippet List */}
      <div className="max-h-60 space-y-1.5 overflow-y-auto pr-1">
        {visibleItems.length > 0 ? (
          visibleItems.map(({ question, index, isAnswered, isFlagged }) => {
            const isCurrent = index === currentIndex;
            return (
              <button
                key={question.id}
                type="button"
                onClick={() => onSelectQuestion(index)}
                className={`flex w-full items-start gap-2.5 rounded-xl border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                  isCurrent
                    ? 'border-primary/40 bg-primary-soft/25 text-foreground'
                    : 'border-transparent hover:bg-surface-muted/60 text-foreground-muted'
                }`}
              >
                <span className="font-mono font-semibold text-primary shrink-0">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="line-clamp-1 flex-1">
                  {toPlainSnippet(question.questionText)}
                </span>
                {isFlagged && (
                  <span className="text-amber-600 shrink-0" title="Flagged">
                    ⚑
                  </span>
                )}
                {!isFlagged && isAnswered && (
                  <span className="text-emerald-600 shrink-0" title="Answered">
                    ✓
                  </span>
                )}
              </button>
            );
          })
        ) : (
          <p className="py-4 text-center text-xs text-foreground-muted">
            No questions match this filter.
          </p>
        )}
      </div>
    </Card>
  );
}
