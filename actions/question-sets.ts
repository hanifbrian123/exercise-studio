'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getQuestionSetById } from '@/lib/db/question-sets';
import {
  importQuestionSetSchema,
  type ImportQuestionSetInput,
} from '@/lib/validations/exam-schema';

const TRANSACTION_OPTIONS = {
  maxWait: 10_000,
  timeout: 20_000,
} as const;

const questionSetIdSchema = z.object({
  id: z.string().min(1, 'Question set ID is required'),
});

export type ActionResult =
  | { readonly success: true }
  | { readonly success: false; readonly error: string };

export type QuestionSetJsonResult =
  | { readonly success: true; readonly data: ImportQuestionSetInput }
  | { readonly success: false; readonly error: string };

/**
 * Formats the first Zod validation issue with its nested path for clear UI feedback.
 */
function formatZodError(error: z.ZodError): string {
  const firstIssue = error.issues[0];
  if (!firstIssue) {
    return 'Validation failed.';
  }
  const path = firstIssue.path.join('.');
  return path ? `${path}: ${firstIssue.message}` : firstIssue.message;
}

/**
 * Batch-inserts questions and their choices using `createManyAndReturn` + `createMany`
 * so large question sets (30+ questions) complete in 2 SQL queries instead of 150+.
 */
async function batchInsertQuestionsAndChoices(
  tx: Parameters<Parameters<typeof prisma.$transaction>[0]>[0],
  questionSetId: string,
  questions: ImportQuestionSetInput['questions']
): Promise<void> {
  const createdQuestions = await tx.question.createManyAndReturn({
    data: questions.map((question, questionIndex) => ({
      questionSetId,
      questionKey: question.id,
      questionText: question.questionText,
      selectionType: question.selectionType,
      orderIndex: questionIndex,
      trueAnswerIds: [...question.trueAnswer],
    })),
    select: { id: true, questionKey: true },
  });

  const questionIdByKey = new Map(
    createdQuestions.map((q) => [q.questionKey, q.id])
  );

  const choiceRows = questions.flatMap((question) => {
    const dbQuestionId = questionIdByKey.get(question.id);
    if (!dbQuestionId) {
      return [];
    }
    return question.choices.map((choice, choiceIndex) => ({
      questionId: dbQuestionId,
      choiceKey: choice.id,
      text: choice.text,
      orderIndex: choiceIndex,
    }));
  });

  if (choiceRows.length > 0) {
    await tx.choice.createMany({ data: choiceRows });
  }
}

/**
 * Server Action to import and persist a new QuestionSet from validated JSON.
 */
export async function createQuestionSetAction(
  payload: unknown
): Promise<ActionResult> {
  const parsed = importQuestionSetSchema.safeParse(payload);
  if (!parsed.success) {
    return { success: false, error: formatZodError(parsed.error) };
  }

  const data = parsed.data;

  try {
    await prisma.$transaction(async (tx) => {
      const createdSet = await tx.questionSet.create({
        data: {
          title: data.title,
          description: data.description,
          hasLimitedDuration: data.settings.hasLimitedDuration,
          durationMinutes: data.settings.durationMinutes,
          randomizeChoices: data.settings.randomizeChoices,
        },
        select: { id: true },
      });

      await batchInsertQuestionsAndChoices(tx, createdSet.id, data.questions);
    }, TRANSACTION_OPTIONS);

    revalidatePath('/');
    return { success: true };
  } catch (error: unknown) {
    console.error('Failed to create question set:', error);
    return {
      success: false,
      error: 'Could not save the question set to the database.',
    };
  }
}

/**
 * Server Action to update an existing QuestionSet's metadata and questions atomically.
 */
export async function updateQuestionSetAction(
  questionSetId: string,
  payload: unknown
): Promise<ActionResult> {
  const idParsed = questionSetIdSchema.safeParse({ id: questionSetId });
  if (!idParsed.success) {
    return { success: false, error: 'Invalid question set ID.' };
  }

  const parsed = importQuestionSetSchema.safeParse(payload);
  if (!parsed.success) {
    return { success: false, error: formatZodError(parsed.error) };
  }

  const data = parsed.data;

  try {
    await prisma.$transaction(async (tx) => {
      await tx.questionSet.update({
        where: { id: idParsed.data.id },
        data: {
          title: data.title,
          description: data.description,
          hasLimitedDuration: data.settings.hasLimitedDuration,
          durationMinutes: data.settings.durationMinutes,
          randomizeChoices: data.settings.randomizeChoices,
        },
      });

      // Replace existing questions (Choice rows cascade-delete automatically)
      await tx.question.deleteMany({
        where: { questionSetId: idParsed.data.id },
      });

      await batchInsertQuestionsAndChoices(tx, idParsed.data.id, data.questions);
    }, TRANSACTION_OPTIONS);

    revalidatePath('/');
    revalidatePath(`/sets/${idParsed.data.id}`);
    return { success: true };
  } catch (error: unknown) {
    console.error('Failed to update question set:', error);
    return {
      success: false,
      error:
        'Could not update the question set. Please check your connection and try again.',
    };
  }
}

/**
 * Server Action to export an existing QuestionSet into editable JSON format.
 */
export async function getQuestionSetJsonAction(
  questionSetId: string
): Promise<QuestionSetJsonResult> {
  const idParsed = questionSetIdSchema.safeParse({ id: questionSetId });
  if (!idParsed.success) {
    return { success: false, error: 'Invalid question set ID.' };
  }

  const questionSet = await getQuestionSetById(idParsed.data.id);
  if (!questionSet) {
    return { success: false, error: 'Question set not found.' };
  }

  return {
    success: true,
    data: {
      title: questionSet.title,
      description: questionSet.description,
      settings: { ...questionSet.settings },
      questions: questionSet.questions.map((question) => ({
        id: question.id,
        questionText: question.questionText,
        selectionType: question.selectionType,
        choices: question.choices.map((choice) => ({
          id: choice.id,
          text: choice.text,
        })),
        trueAnswer: [...question.trueAnswer],
      })),
    },
  };
}

/**
 * Server Action to permanently delete a QuestionSet and its related
 * questions, choices, and attempt history (via PostgreSQL cascade delete).
 */
export async function deleteQuestionSetAction(
  questionSetId: string
): Promise<ActionResult> {
  const parsed = questionSetIdSchema.safeParse({ id: questionSetId });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Invalid question set ID',
    };
  }

  try {
    await prisma.questionSet.delete({
      where: { id: parsed.data.id },
    });

    revalidatePath('/');
    return { success: true };
  } catch (error: unknown) {
    console.error('Failed to delete question set:', error);
    return {
      success: false,
      error: 'Could not delete the question set. It may have already been removed.',
    };
  }
}
