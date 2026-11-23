'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getQuestionSetById } from '@/lib/db/question-sets';
import { calculateAttemptScore } from '@/lib/utils/exam';
import type { UserAnswer } from '@/types/exam';

const userAnswerSchema = z.object({
  questionId: z.string().min(1),
  selectedChoiceIds: z.array(z.string()),
  isFlagged: z.boolean(),
});

const submitAttemptSchema = z.object({
  questionSetId: z.string().min(1, 'Question set ID is required'),
  timeElapsedSeconds: z.number().int().min(0),
  finishReason: z.enum(['manual', 'timeout']),
  answers: z.record(z.string(), userAnswerSchema),
});

export type SubmitAttemptResult =
  | { readonly success: true; readonly attemptId: string }
  | { readonly success: false; readonly error: string };

/**
 * Server Action that grades an exam attempt against the database answer key
 * and persists the Attempt + AttemptAnswer records atomically.
 */
export async function submitAttemptAction(
  payload: unknown
): Promise<SubmitAttemptResult> {
  const parsed = submitAttemptSchema.safeParse(payload);

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Invalid submission payload',
    };
  }

  const { questionSetId, timeElapsedSeconds, finishReason, answers } =
    parsed.data;

  try {
    // Always fetch the authoritative answer key on the server
    const questionSet = await getQuestionSetById(questionSetId);
    if (!questionSet) {
      return {
        success: false,
        error: 'Question set not found.',
      };
    }

    const answersMap: Record<string, UserAnswer> = answers;
    const score = calculateAttemptScore(questionSet.questions, answersMap);

    const createdAttempt = await prisma.$transaction(async (tx) => {
      return tx.attempt.create({
        data: {
          questionSetId: questionSet.id,
          scorePercentage: score.scorePercentage,
          correctCount: score.correctCount,
          wrongCount: score.wrongCount,
          unansweredCount: score.unansweredCount,
          totalQuestions: score.totalQuestions,
          timeElapsedSeconds,
          finishReason,
          answers: {
            create: questionSet.questions.map((question) => {
              const recorded = answersMap[question.id];
              return {
                questionKey: question.id,
                selectedChoiceIds: [...(recorded?.selectedChoiceIds ?? [])],
                isFlagged: recorded?.isFlagged ?? false,
              };
            }),
          },
        },
        select: { id: true },
      });
    });

    revalidatePath('/');
    revalidatePath(`/sets/${questionSetId}`);

    return {
      success: true,
      attemptId: createdAttempt.id,
    };
  } catch (error: unknown) {
    console.error('Failed to submit exam attempt:', error);
    return {
      success: false,
      error: 'Could not save your exam attempt. Please try again.',
    };
  }
}
