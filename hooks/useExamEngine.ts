'use client';

import { useEffect, useReducer, useRef } from 'react';
import {
  LOW_TIME_WARNING_THRESHOLD_SECONDS,
  SECONDS_PER_MINUTE,
  shuffleChoices,
} from '@/lib/utils/exam';
import type { Choice, Question, UserAnswer } from '@/types/exam';

export type ExamPhase = 'countdown' | 'active' | 'finished';

export interface ExamRuntimeConfig {
  readonly hasLimitedDuration: boolean;
  readonly durationMinutes: number;
  readonly randomizeChoices: boolean;
}

interface ExamEngineState {
  readonly phase: ExamPhase;
  readonly currentIndex: number;
  readonly answers: Record<string, UserAnswer>;
  readonly elapsedSeconds: number;
  readonly remainingSeconds: number;
  readonly finishReason: 'manual' | 'timeout' | null;
  readonly shuffledChoicesByQuestionId: Record<string, readonly Choice[]>;
}

type ExamEngineAction =
  | { readonly type: 'START_EXAM' }
  | { readonly type: 'TICK' }
  | {
      readonly type: 'SELECT_CHOICE';
      readonly question: Question;
      readonly choiceId: string;
    }
  | { readonly type: 'CLEAR_CHOICE'; readonly questionId: string }
  | { readonly type: 'TOGGLE_FLAG'; readonly questionId: string }
  | { readonly type: 'GO_TO_QUESTION'; readonly index: number; readonly total: number }
  | { readonly type: 'FINISH_EXAM'; readonly reason: 'manual' | 'timeout' };

function createInitialState({
  questions,
  config,
}: {
  readonly questions: readonly Question[];
  readonly config: ExamRuntimeConfig;
}): ExamEngineState {
  const shuffledChoicesByQuestionId: Record<string, readonly Choice[]> = {};
  for (const question of questions) {
    shuffledChoicesByQuestionId[question.id] = config.randomizeChoices
      ? shuffleChoices(question.choices)
      : question.choices;
  }

  return {
    phase: 'countdown',
    currentIndex: 0,
    answers: {},
    elapsedSeconds: 0,
    remainingSeconds: config.durationMinutes * SECONDS_PER_MINUTE,
    finishReason: null,
    shuffledChoicesByQuestionId,
  };
}

function examEngineReducer(
  state: ExamEngineState,
  action: ExamEngineAction
): ExamEngineState {
  switch (action.type) {
    case 'START_EXAM': {
      return { ...state, phase: 'active' };
    }

    case 'TICK': {
      if (state.phase !== 'active') {
        return state;
      }

      const nextElapsed = state.elapsedSeconds + 1;
      const nextRemaining = Math.max(0, state.remainingSeconds - 1);

      return {
        ...state,
        elapsedSeconds: nextElapsed,
        remainingSeconds: nextRemaining,
      };
    }

    case 'SELECT_CHOICE': {
      const { question, choiceId } = action;
      const existing = state.answers[question.id] ?? {
        questionId: question.id,
        selectedChoiceIds: [],
        isFlagged: false,
      };

      let nextSelected: readonly string[];

      if (question.selectionType === 'select_one') {
        nextSelected = [choiceId];
      } else {
        const alreadySelected = existing.selectedChoiceIds.includes(choiceId);
        nextSelected = alreadySelected
          ? existing.selectedChoiceIds.filter((id) => id !== choiceId)
          : [...existing.selectedChoiceIds, choiceId];
      }

      return {
        ...state,
        answers: {
          ...state.answers,
          [question.id]: {
            ...existing,
            selectedChoiceIds: nextSelected,
          },
        },
      };
    }

    case 'CLEAR_CHOICE': {
      const existing = state.answers[action.questionId];
      if (!existing) {
        return state;
      }

      return {
        ...state,
        answers: {
          ...state.answers,
          [action.questionId]: {
            ...existing,
            selectedChoiceIds: [],
          },
        },
      };
    }

    case 'TOGGLE_FLAG': {
      const existing = state.answers[action.questionId] ?? {
        questionId: action.questionId,
        selectedChoiceIds: [],
        isFlagged: false,
      };

      return {
        ...state,
        answers: {
          ...state.answers,
          [action.questionId]: {
            ...existing,
            isFlagged: !existing.isFlagged,
          },
        },
      };
    }

    case 'GO_TO_QUESTION': {
      const clampedIndex = Math.max(
        0,
        Math.min(action.total - 1, action.index)
      );
      return {
        ...state,
        currentIndex: clampedIndex,
      };
    }

    case 'FINISH_EXAM': {
      if (state.phase === 'finished') {
        return state;
      }
      return {
        ...state,
        phase: 'finished',
        finishReason: action.reason,
      };
    }
  }
}

export interface UseExamEngineOptions {
  readonly questions: readonly Question[];
  readonly config: ExamRuntimeConfig;
  readonly onAutoTimeout?: (
    answers: Record<string, UserAnswer>,
    elapsedSeconds: number
  ) => void;
}

/**
 * Custom React hook encapsulating the interactive exam state machine,
 * timer lifecycle, choice shuffling, and question navigation.
 */
export function useExamEngine({
  questions,
  config,
  onAutoTimeout,
}: UseExamEngineOptions) {
  const [state, dispatch] = useReducer(
    examEngineReducer,
    { questions, config },
    createInitialState
  );

  // Keep latest callback ref so timer effect doesn't restart when parent re-renders
  const onAutoTimeoutRef = useRef(onAutoTimeout);
  useEffect(() => {
    onAutoTimeoutRef.current = onAutoTimeout;
  }, [onAutoTimeout]);

  // Run 1-second timer interval while exam is active
  useEffect(() => {
    if (state.phase !== 'active') {
      return;
    }

    const intervalId = window.setInterval(() => {
      dispatch({ type: 'TICK' });
    }, 1000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [state.phase]);

  // Trigger auto-submit when timed countdown hits 0
  useEffect(() => {
    if (
      state.phase === 'active' &&
      config.hasLimitedDuration &&
      state.remainingSeconds <= 0
    ) {
      dispatch({ type: 'FINISH_EXAM', reason: 'timeout' });
      onAutoTimeoutRef.current?.(state.answers, state.elapsedSeconds);
    }
  }, [
    state.phase,
    state.remainingSeconds,
    state.answers,
    state.elapsedSeconds,
    config.hasLimitedDuration,
  ]);

  const currentQuestion = questions[state.currentIndex];
  const currentDisplayedChoices = currentQuestion
    ? state.shuffledChoicesByQuestionId[currentQuestion.id] ??
      currentQuestion.choices
    : [];

  // Derived metrics (computed during render — never duplicated in state!)
  const answeredCount = questions.filter(
    (q) => (state.answers[q.id]?.selectedChoiceIds.length ?? 0) > 0
  ).length;
  const unansweredCount = questions.length - answeredCount;
  const flaggedCount = questions.filter(
    (q) => state.answers[q.id]?.isFlagged
  ).length;

  const isLowTimeWarning =
    config.hasLimitedDuration &&
    state.phase === 'active' &&
    state.remainingSeconds <= LOW_TIME_WARNING_THRESHOLD_SECONDS;

  return {
    phase: state.phase,
    currentIndex: state.currentIndex,
    currentQuestion,
    currentDisplayedChoices,
    answers: state.answers,
    elapsedSeconds: state.elapsedSeconds,
    remainingSeconds: state.remainingSeconds,
    finishReason: state.finishReason,
    answeredCount,
    unansweredCount,
    flaggedCount,
    isLowTimeWarning,
    startExam: () => dispatch({ type: 'START_EXAM' }),
    selectChoice: (question: Question, choiceId: string) =>
      dispatch({ type: 'SELECT_CHOICE', question, choiceId }),
    clearChoice: (questionId: string) =>
      dispatch({ type: 'CLEAR_CHOICE', questionId }),
    toggleFlag: (questionId: string) =>
      dispatch({ type: 'TOGGLE_FLAG', questionId }),
    goToQuestion: (index: number) =>
      dispatch({ type: 'GO_TO_QUESTION', index, total: questions.length }),
    nextQuestion: () =>
      dispatch({
        type: 'GO_TO_QUESTION',
        index: state.currentIndex + 1,
        total: questions.length,
      }),
    prevQuestion: () =>
      dispatch({
        type: 'GO_TO_QUESTION',
        index: state.currentIndex - 1,
        total: questions.length,
      }),
    finishExamManually: () =>
      dispatch({ type: 'FINISH_EXAM', reason: 'manual' }),
  };
}
