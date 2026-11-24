'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getQuestionSetById } from '@/lib/db/question-sets';
import {
  importQuestionSetSchema,
  type ImportQuestionSetInput,
} from '@/lib/validations/exam-schema';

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
 * Maps validated Question inputs into Prisma nested create payloads.
 */
function mapQuestionsForCreate(
  questions: ImportQuestionSetInput['questions']
) {
  return questions.map((question, questionIndex) => ({
    questionKey: question.id,
    questionText: question.questionText,
    selectionType: question.selectionType,
    orderIndex: questionIndex,
    trueAnswerIds: [...question.trueAnswer],
    choices: {
      create: question.choices.map((choice, choiceIndex) => ({
        choiceKey: choice.id,
        text: choice.text,
        orderIndex: choiceIndex,
      })),
    },
  }));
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
    await prisma.questionSet.create({
      data: {
        title: data.title,
        description: data.description,
        hasLimitedDuration: data.settings.hasLimitedDuration,
        durationMinutes: data.settings.durationMinutes,
        randomizeChoices: data.settings.randomizeChoices,
        questions: {
          create: mapQuestionsForCreate(data.questions),
        },
      },
    });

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
      // Replace existing questions (Choice rows cascade-delete automatically)
      await tx.question.deleteMany({
        where: { questionSetId: idParsed.data.id },
      });

      await tx.questionSet.update({
        where: { id: idParsed.data.id },
        data: {
          title: data.title,
          description: data.description,
          hasLimitedDuration: data.settings.hasLimitedDuration,
          durationMinutes: data.settings.durationMinutes,
          randomizeChoices: data.settings.randomizeChoices,
          questions: {
            create: mapQuestionsForCreate(data.questions),
          },
        },
      });
    });

    revalidatePath('/');
    revalidatePath(`/sets/${idParsed.data.id}`);
    return { success: true };
  } catch (error: unknown) {
    console.error('Failed to update question set:', error);
    return {
      success: false,
      error: 'Could not update the question set. Please verify it still exists.',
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
