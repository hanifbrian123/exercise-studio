/**
 * Domain types for Lumina Exam Studio.
 *
 * These types serve as the single source of truth across the application
 * (validation schemas, database models, state machines, and UI components).
 */

/**
 * Question selection type:
 * - `select_one`: Single-choice radio selection.
 * - `at_least_one`: Multi-choice checkbox selection (one or more correct choices).
 */
export type SelectionType = 'select_one' | 'at_least_one';

/**
 * An individual multiple-choice option.
 */
export interface Choice {
  readonly id: string;
  readonly text: string;
}

/**
 * An individual question within an exercise set.
 */
export interface Question {
  readonly id: string;
  readonly questionText: string;
  readonly selectionType: SelectionType;
  readonly choices: readonly Choice[];
  /** Array of choice IDs that represent the true correct answer(s) */
  readonly trueAnswer: readonly string[];
}

/**
 * Configuration settings for practicing a question set.
 */
export interface QuestionSetSettings {
  readonly hasLimitedDuration: boolean;
  readonly durationMinutes: number;
  readonly randomizeChoices: boolean;
}

/**
 * A complete question set entity (including its metadata and all questions).
 */
export interface QuestionSet {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly settings: QuestionSetSettings;
  readonly questions: readonly Question[];
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

/**
 * Lightweight summary of a question set, optimized for list/library views.
 */
export interface QuestionSetSummary {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly questionCount: number;
  readonly settings: QuestionSetSettings;
  readonly lastAttempt?: AttemptSummary | null;
}

/**
 * Extended summary for the Set Preview & Configuration screen,
 * including the breakdown of single-choice vs. multi-choice questions.
 */
export interface QuestionSetPreview extends QuestionSetSummary {
  readonly singleChoiceCount: number;
  readonly multipleChoiceCount: number;
}

/**
 * How a question was answered in a completed attempt.
 */
export type QuestionReviewStatus = 'correct' | 'wrong' | 'unanswered';

/**
 * A user's recorded answer and flag status for a single question.
 */
export interface UserAnswer {
  readonly questionId: string;
  readonly selectedChoiceIds: readonly string[];
  readonly isFlagged: boolean;
}

/**
 * High-level summary analytics of a completed exam attempt.
 */
export interface AttemptSummary {
  readonly id: string;
  readonly scorePercentage: number;
  readonly correctCount: number;
  readonly wrongCount: number;
  readonly unansweredCount: number;
  readonly totalQuestions: number;
  readonly timeElapsedSeconds: number;
  readonly completedAt: Date;
  readonly finishReason: 'manual' | 'timeout';
}

/**
 * Detailed attempt record including specific choices selected per question.
 */
export interface ExamAttempt extends AttemptSummary {
  readonly questionSetId: string;
  readonly answers: Record<string, UserAnswer>;
}

/**
 * Type-safe state machine for asynchronous operations.
 * Replaces disconnected boolean flags (isLoading, isError, data).
 */
export type AsyncState<T> =
  | { readonly status: 'idle'; readonly data: null; readonly error: null }
  | { readonly status: 'loading'; readonly data: null; readonly error: null }
  | { readonly status: 'success'; readonly data: T; readonly error: null }
  | { readonly status: 'error'; readonly data: null; readonly error: string };
