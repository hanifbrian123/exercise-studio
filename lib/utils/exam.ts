import type {
  Choice,
  Question,
  QuestionReviewStatus,
  UserAnswer,
} from '@/types/exam';

export const LOW_TIME_WARNING_THRESHOLD_SECONDS = 60;
export const SECONDS_PER_MINUTE = 60;

/**
 * Formats a non-negative number of seconds as `MM:SS` (e.g. `05:09`).
 */
export function formatTimerClock(totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safeSeconds / SECONDS_PER_MINUTE);
  const seconds = safeSeconds % SECONDS_PER_MINUTE;

  const paddedMinutes = String(minutes).padStart(2, '0');
  const paddedSeconds = String(seconds).padStart(2, '0');
  return `${paddedMinutes}:${paddedSeconds}`;
}

/**
 * Converts a zero-based choice index into a sequential display letter (`A`, `B`, `C`, ...).
 */
export function getChoiceLetterLabel(index: number): string {
  return String.fromCharCode(65 + index);
}

/**
 * Returns a new array of choices in randomized order using Fisher-Yates shuffle.
 * Does not mutate the original array.
 */
export function shuffleChoices(choices: readonly Choice[]): Choice[] {
  const copy = [...choices];
  for (let i = copy.length - 1; i > 0; i--) {
    const randomIndex = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[randomIndex]] = [copy[randomIndex], copy[i]];
  }
  return copy;
}

/**
 * Evaluates whether a single question was answered correctly, wrongly, or skipped.
 */
export function evaluateQuestionStatus(
  question: Question,
  selectedChoiceIds: readonly string[]
): QuestionReviewStatus {
  if (selectedChoiceIds.length === 0) {
    return 'unanswered';
  }

  if (selectedChoiceIds.length !== question.trueAnswer.length) {
    return 'wrong';
  }

  const trueAnswerSet = new Set(question.trueAnswer);
  const allMatch = selectedChoiceIds.every((id) => trueAnswerSet.has(id));
  return allMatch ? 'correct' : 'wrong';
}

export interface ComputedAttemptScore {
  readonly scorePercentage: number;
  readonly correctCount: number;
  readonly wrongCount: number;
  readonly unansweredCount: number;
  readonly totalQuestions: number;
}

/**
 * Computes aggregate accuracy and counts across all questions in a set.
 */
export function calculateAttemptScore(
  questions: readonly Question[],
  answersByQuestionId: Record<string, UserAnswer>
): ComputedAttemptScore {
  let correctCount = 0;
  let wrongCount = 0;
  let unansweredCount = 0;

  for (const question of questions) {
    const selected = answersByQuestionId[question.id]?.selectedChoiceIds ?? [];
    const status = evaluateQuestionStatus(question, selected);

    if (status === 'correct') {
      correctCount += 1;
    } else if (status === 'wrong') {
      wrongCount += 1;
    } else {
      unansweredCount += 1;
    }
  }

  const totalQuestions = questions.length;
  const scorePercentage =
    totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  return {
    scorePercentage,
    correctCount,
    wrongCount,
    unansweredCount,
    totalQuestions,
  };
}
