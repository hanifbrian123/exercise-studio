'use client';

import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { MarkdownContent } from '@/components/exam/MarkdownContent';
import { getChoiceLetterLabel } from '@/lib/utils/exam';
import type { Choice, Question } from '@/types/exam';

export interface QuestionStageProps {
  readonly question: Question;
  readonly questionNumber: number;
  readonly totalQuestions: number;
  readonly displayedChoices: readonly Choice[];
  readonly selectedChoiceIds: readonly string[];
  readonly isFlagged: boolean;
  readonly onSelectChoice: (choiceId: string) => void;
  readonly onClearChoice: () => void;
  readonly onToggleFlag: () => void;
  readonly onPrevQuestion: () => void;
  readonly onNextQuestion: () => void;
  readonly onRequestFinish: () => void;
}

/**
 * Main interactive question stage displaying the question Markdown,
 * selectable choice cards, flag/clear controls, and prev/next navigation.
 */
export function QuestionStage({
  question,
  questionNumber,
  totalQuestions,
  displayedChoices,
  selectedChoiceIds,
  isFlagged,
  onSelectChoice,
  onClearChoice,
  onToggleFlag,
  onPrevQuestion,
  onNextQuestion,
  onRequestFinish,
}: QuestionStageProps) {
  const isFirstQuestion = questionNumber === 1;
  const isLastQuestion = questionNumber === totalQuestions;
  const isMultiSelect = question.selectionType === 'at_least_one';

  return (
    <Card padding="lg" className="flex flex-col gap-6">
      {/* Top Bar: Progress & Flag Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle/70 pb-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-primary">
            Question {questionNumber} of {totalQuestions}
          </span>
          <Badge variant={isMultiSelect ? 'warm' : 'primary'}>
            {isMultiSelect ? 'Select All That Apply' : 'Single Choice'}
          </Badge>
        </div>

        <Button
          variant={isFlagged ? 'soft' : 'ghost'}
          size="sm"
          onClick={onToggleFlag}
          aria-pressed={isFlagged}
          className={isFlagged ? 'text-amber-700 bg-amber-50 hover:bg-amber-100' : ''}
        >
          <span>{isFlagged ? '⚑ Flagged' : '⚐ Flag for Review'}</span>
        </Button>
      </div>

      {/* Question Markdown Prompt */}
      <MarkdownContent content={question.questionText} />

      {/* Choice Cards */}
      <div
        className="space-y-3"
        role={isMultiSelect ? 'group' : 'radiogroup'}
        aria-label={`Choices for question ${questionNumber}`}
      >
        {displayedChoices.map((choice, index) => {
          const isSelected = selectedChoiceIds.includes(choice.id);
          const letter = getChoiceLetterLabel(index);

          return (
            <button
              key={choice.id}
              type="button"
              role={isMultiSelect ? 'checkbox' : 'radio'}
              aria-checked={isSelected}
              onClick={() => onSelectChoice(choice.id)}
              className={`group flex w-full items-start gap-3.5 rounded-xl border p-4 text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                isSelected
                  ? 'border-primary bg-primary-soft/25 shadow-2xs'
                  : 'border-border-subtle bg-surface hover:border-primary/45 hover:bg-marina-cream/40'
              }`}
            >
              {/* Letter Badge (A, B, C, D) */}
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center border text-xs font-bold transition-colors ${
                  isMultiSelect ? 'rounded-lg' : 'rounded-full'
                } ${
                  isSelected
                    ? 'border-primary bg-primary text-white'
                    : 'border-border-subtle bg-marina-cream/60 text-foreground-muted group-hover:border-primary/50 group-hover:text-foreground'
                }`}
              >
                {letter}
              </span>

              <span className="pt-0.5 text-sm leading-relaxed text-foreground sm:text-base">
                {choice.text}
              </span>
            </button>
          );
        })}
      </div>

      {/* Bottom Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle/70 pt-5">
        <Button
          variant="ghost"
          size="sm"
          disabled={selectedChoiceIds.length === 0}
          onClick={onClearChoice}
        >
          Clear Selection
        </Button>

        <div className="flex items-center gap-2.5">
          <Button
            variant="secondary"
            size="md"
            disabled={isFirstQuestion}
            onClick={onPrevQuestion}
          >
            &larr; Previous
          </Button>

          {isLastQuestion ? (
            <Button variant="dark" size="md" onClick={onRequestFinish}>
              Finish Work &rarr;
            </Button>
          ) : (
            <Button variant="primary" size="md" onClick={onNextQuestion}>
              Next &rarr;
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
