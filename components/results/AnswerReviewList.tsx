'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { MarkdownContent } from '@/components/exam/MarkdownContent';
import {
  evaluateQuestionStatus,
  getChoiceLetterLabel,
} from '@/lib/utils/exam';
import type {
  Question,
  QuestionReviewStatus,
  UserAnswer,
} from '@/types/exam';

export type ReviewFilter =
  | 'all'
  | 'correct'
  | 'wrong'
  | 'unanswered'
  | 'flagged';

export interface AnswerReviewListProps {
  readonly questions: readonly Question[];
  readonly answers: Record<string, UserAnswer>;
}

const REVIEW_FILTER_TABS: readonly {
  readonly value: ReviewFilter;
  readonly label: string;
}[] = [
  { value: 'all', label: 'All' },
  { value: 'correct', label: 'Correct' },
  { value: 'wrong', label: 'Wrong' },
  { value: 'unanswered', label: 'Skipped' },
  { value: 'flagged', label: 'Flagged' },
];

const STATUS_BADGE_MAP: Record<
  QuestionReviewStatus,
  { readonly label: string; readonly variant: BadgeVariant }
> = {
  correct: { label: 'Correct', variant: 'success' },
  wrong: { label: 'Wrong', variant: 'danger' },
  unanswered: { label: 'Skipped', variant: 'neutral' },
};

/**
 * Filterable question-by-question answer review comparing the user's selected
 * choices against the authoritative answer key.
 */
export function AnswerReviewList({
  questions,
  answers,
}: AnswerReviewListProps) {
  const [activeFilter, setActiveFilter] = useState<ReviewFilter>('all');

  const evaluatedQuestions = questions.map((question, index) => {
    const userAnswer = answers[question.id];
    const selectedIds = userAnswer?.selectedChoiceIds ?? [];
    const isFlagged = userAnswer?.isFlagged ?? false;
    const status = evaluateQuestionStatus(question, selectedIds);
    return { question, index, selectedIds, isFlagged, status };
  });

  const counts: Record<ReviewFilter, number> = {
    all: evaluatedQuestions.length,
    correct: evaluatedQuestions.filter((q) => q.status === 'correct').length,
    wrong: evaluatedQuestions.filter((q) => q.status === 'wrong').length,
    unanswered: evaluatedQuestions.filter((q) => q.status === 'unanswered')
      .length,
    flagged: evaluatedQuestions.filter((q) => q.isFlagged).length,
  };

  const visibleItems = evaluatedQuestions.filter((item) => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'flagged') return item.isFlagged;
    return item.status === activeFilter;
  });

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-xl font-bold text-foreground">Answer Review</h2>

        {/* Filter Tabs */}
        <div
          className="inline-flex flex-wrap items-center gap-1 rounded-2xl border border-border-subtle bg-surface-muted/70 p-1"
          role="tablist"
          aria-label="Filter answer review"
        >
          {REVIEW_FILTER_TABS.map((tab) => {
            const isActive = activeFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveFilter(tab.value)}
                className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'bg-surface text-foreground shadow-xs'
                    : 'text-foreground-muted hover:text-foreground'
                }`}
              >
                {tab.label}
                <span className="ml-1 text-foreground-muted">
                  ({counts[tab.value]})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Question Cards */}
      {visibleItems.length > 0 ? (
        <div className="space-y-4">
          {visibleItems.map(
            ({ question, index, selectedIds, isFlagged, status }) => {
              const badgeInfo = STATUS_BADGE_MAP[status];
              const trueAnswerSet = new Set(question.trueAnswer);
              const selectedSet = new Set(selectedIds);

              return (
                <Card key={question.id} padding="lg" className="space-y-4">
                  {/* Question Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle/60 pb-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                      Question {String(index + 1).padStart(2, '0')}
                    </span>

                    <div className="flex items-center gap-2">
                      {isFlagged && <Badge variant="warning">⚑ Flagged</Badge>}
                      <Badge variant={badgeInfo.variant}>
                        {badgeInfo.label}
                      </Badge>
                    </div>
                  </div>

                  {/* Question Markdown */}
                  <MarkdownContent content={question.questionText} />

                  {/* Choices with Answer Key Highlights */}
                  <div className="space-y-2.5 pt-1">
                    {question.choices.map((choice, choiceIndex) => {
                      const isCorrect = trueAnswerSet.has(choice.id);
                      const isUserSelected = selectedSet.has(choice.id);
                      const letter = getChoiceLetterLabel(choiceIndex);

                      let containerStyle =
                        'border-border-subtle bg-surface text-foreground';
                      if (isCorrect) {
                        containerStyle =
                          'border-emerald-300 bg-emerald-50/75 text-emerald-950';
                      } else if (isUserSelected && !isCorrect) {
                        containerStyle =
                          'border-rose-300 bg-rose-50/75 text-rose-950';
                      }

                      return (
                        <div
                          key={choice.id}
                          className={`flex flex-wrap items-start justify-between gap-3 rounded-xl border p-3.5 text-sm ${containerStyle}`}
                        >
                          <div className="flex items-start gap-3">
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-current/25 text-xs font-bold">
                              {letter}
                            </span>
                            <span className="pt-0.5 leading-relaxed">
                              {choice.text}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {isUserSelected && (
                              <Badge
                                variant={isCorrect ? 'success' : 'danger'}
                              >
                                Your Choice
                              </Badge>
                            )}
                            {isCorrect && (
                              <Badge variant="success">Correct Answer</Badge>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </Card>
              );
            }
          )}
        </div>
      ) : (
        <Card padding="lg" className="text-center">
          <p className="text-sm font-medium text-foreground">
            No questions in this filter category.
          </p>
        </Card>
      )}
    </section>
  );
}
