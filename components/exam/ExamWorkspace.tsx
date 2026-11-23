'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  useExamEngine,
  type ExamRuntimeConfig,
} from '@/hooks/useExamEngine';
import { StartCountdown } from '@/components/exam/StartCountdown';
import { ExamTimer } from '@/components/exam/ExamTimer';
import { QuestionStage } from '@/components/exam/QuestionStage';
import { QuestionNavigator } from '@/components/exam/QuestionNavigator';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { submitAttemptAction } from '@/actions/attempts';
import type { AsyncState, QuestionSet, UserAnswer } from '@/types/exam';

export interface ExamWorkspaceProps {
  readonly questionSet: QuestionSet;
  readonly config: ExamRuntimeConfig;
}

/**
 * Coordinates the active exam session: 3-2-1 countdown, question stage,
 * navigator sidebar, safety modals, and server-side attempt submission.
 */
export function ExamWorkspace({ questionSet, config }: ExamWorkspaceProps) {
  const router = useRouter();
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [isExitModalOpen, setIsExitModalOpen] = useState(false);
  const [isMobileNavigatorOpen, setIsMobileNavigatorOpen] = useState(false);
  const [submitState, setSubmitState] = useState<AsyncState<string>>({
    status: 'idle',
    data: null,
    error: null,
  });

  const persistAttempt = useCallback(
    async (
      answers: Record<string, UserAnswer>,
      elapsedSeconds: number,
      reason: 'manual' | 'timeout'
    ) => {
      setSubmitState({ status: 'loading', data: null, error: null });

      const result = await submitAttemptAction({
        questionSetId: questionSet.id,
        timeElapsedSeconds: elapsedSeconds,
        finishReason: reason,
        answers,
      });

      if (!result.success) {
        setSubmitState({ status: 'error', data: null, error: result.error });
        return;
      }

      setSubmitState({
        status: 'success',
        data: result.attemptId,
        error: null,
      });
      router.push(`/attempts/${result.attemptId}`);
    },
    [questionSet.id, router]
  );

  const engine = useExamEngine({
    questions: questionSet.questions,
    config,
    onAutoTimeout: (answers, elapsedSeconds) => {
      void persistAttempt(answers, elapsedSeconds, 'timeout');
    },
  });

  // Warn user if closing or refreshing browser tab while exam is active
  useEffect(() => {
    if (engine.phase !== 'active') {
      return;
    }

    function handleBeforeUnload(event: BeforeUnloadEvent): void {
      event.preventDefault();
    }

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [engine.phase]);

  function handleRequestFinish(): void {
    if (engine.unansweredCount > 0) {
      setIsSubmitModalOpen(true);
      return;
    }
    handleConfirmSubmit();
  }

  function handleConfirmSubmit(): void {
    setIsSubmitModalOpen(false);
    engine.finishExamManually();
    void persistAttempt(engine.answers, engine.elapsedSeconds, 'manual');
  }

  function handleConfirmExit(): void {
    setIsExitModalOpen(false);
    router.push(`/sets/${questionSet.id}`);
  }

  if (engine.phase === 'countdown') {
    return (
      <StartCountdown
        title={questionSet.title}
        onComplete={engine.startExam}
      />
    );
  }

  const currentQuestion = engine.currentQuestion;
  const currentAnswer = currentQuestion
    ? engine.answers[currentQuestion.id]
    : undefined;
  const isSubmitting = submitState.status === 'loading';

  return (
    <div className="min-h-screen flex flex-col">
      {/* Sticky Workspace Header */}
      <header className="sticky top-0 z-30 border-b border-border-subtle bg-surface/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <Button
              variant="ghost"
              size="sm"
              disabled={isSubmitting}
              onClick={() => setIsExitModalOpen(true)}
            >
              &larr; Exit
            </Button>
            <h1 className="truncate text-sm font-semibold text-foreground sm:text-base">
              {questionSet.title}
            </h1>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <ExamTimer
              hasLimitedDuration={config.hasLimitedDuration}
              remainingSeconds={engine.remainingSeconds}
              elapsedSeconds={engine.elapsedSeconds}
              isLowTimeWarning={engine.isLowTimeWarning}
            />

            <Button
              variant="dark"
              size="sm"
              isLoading={isSubmitting}
              onClick={handleRequestFinish}
            >
              Finish Work
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {submitState.status === 'error' && (
          <div className="mb-5 flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            <span>{submitState.error}</span>
            <Button
              variant="danger"
              size="sm"
              onClick={() =>
                void persistAttempt(
                  engine.answers,
                  engine.elapsedSeconds,
                  engine.finishReason ?? 'manual'
                )
              }
            >
              Retry Submit
            </Button>
          </div>
        )}

        {/* Mobile Navigator Toggle */}
        <div className="mb-4 flex justify-end lg:hidden">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIsMobileNavigatorOpen((prev) => !prev)}
          >
            {isMobileNavigatorOpen
              ? 'Hide Question Navigator'
              : `Question Navigator (${engine.answeredCount}/${questionSet.questions.length})`}
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
          {/* Active Question Stage */}
          {currentQuestion && (
            <QuestionStage
              question={currentQuestion}
              questionNumber={engine.currentIndex + 1}
              totalQuestions={questionSet.questions.length}
              displayedChoices={engine.currentDisplayedChoices}
              selectedChoiceIds={currentAnswer?.selectedChoiceIds ?? []}
              isFlagged={currentAnswer?.isFlagged ?? false}
              onSelectChoice={(choiceId) =>
                engine.selectChoice(currentQuestion, choiceId)
              }
              onClearChoice={() => engine.clearChoice(currentQuestion.id)}
              onToggleFlag={() => engine.toggleFlag(currentQuestion.id)}
              onPrevQuestion={engine.prevQuestion}
              onNextQuestion={engine.nextQuestion}
              onRequestFinish={handleRequestFinish}
            />
          )}

          {/* Question Navigator Sidebar */}
          <aside
            className={`${
              isMobileNavigatorOpen ? 'block' : 'hidden'
            } lg:block lg:sticky lg:top-20`}
          >
            <QuestionNavigator
              questions={questionSet.questions}
              currentIndex={engine.currentIndex}
              answers={engine.answers}
              onSelectQuestion={(index) => {
                engine.goToQuestion(index);
                setIsMobileNavigatorOpen(false);
              }}
            />
          </aside>
        </div>
      </main>

      {/* Unanswered Questions Confirmation Modal */}
      <Modal
        isOpen={isSubmitModalOpen}
        onClose={() => setIsSubmitModalOpen(false)}
        title="Submit with Unanswered Questions?"
        description="You still have questions without a selected answer."
        maxWidth="sm"
        footer={
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setIsSubmitModalOpen(false)}
            >
              Keep Working
            </Button>
            <Button
              variant="dark"
              size="sm"
              isLoading={isSubmitting}
              onClick={handleConfirmSubmit}
            >
              Submit Anyway
            </Button>
          </>
        }
      >
        <p className="text-sm text-foreground-muted">
          You have{' '}
          <span className="font-semibold text-foreground">
            {engine.unansweredCount} unanswered{' '}
            {engine.unansweredCount === 1 ? 'question' : 'questions'}
          </span>{' '}
          out of {questionSet.questions.length}. Are you sure you want to finish
          and grade your work now?
        </p>
      </Modal>

      {/* Exit Mid-Exam Confirmation Modal */}
      <Modal
        isOpen={isExitModalOpen}
        onClose={() => setIsExitModalOpen(false)}
        title="Leave Practice Session?"
        description="Your current progress will not be saved."
        maxWidth="sm"
        footer={
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setIsExitModalOpen(false)}
            >
              Stay in Exam
            </Button>
            <Button variant="danger" size="sm" onClick={handleConfirmExit}>
              Leave Session
            </Button>
          </>
        }
      >
        <p className="text-sm text-foreground-muted">
          If you exit now, your selected answers and timer progress for this
          session will be discarded.
        </p>
      </Modal>
    </div>
  );
}
