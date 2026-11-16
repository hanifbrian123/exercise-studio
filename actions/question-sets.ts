'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';

const deleteQuestionSetInputSchema = z.object({
  id: z.string().min(1, 'Question set ID is required'),
});

export type ActionResult =
  | { readonly success: true }
  | { readonly success: false; readonly error: string };

/**
 * Server Action to permanently delete a QuestionSet and its related
 * questions, choices, and attempt history (via PostgreSQL cascade delete).
 */
export async function deleteQuestionSetAction(
  questionSetId: string
): Promise<ActionResult> {
  const parsed = deleteQuestionSetInputSchema.safeParse({ id: questionSetId });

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

