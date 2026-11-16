import { prisma } from '@/lib/prisma';
import type { AttemptSummary, QuestionSet, QuestionSetSummary } from '@/types/exam';

/**
 * Fetches all question sets optimized for the Home Screen library view.
 * Uses Prisma's `_count` and selective relation loading (`take: 1` for latest attempt)
 * to avoid fetching heavy question/choice payloads on the list screen.
 *
 * (Laravel equivalent: QuestionSet::withCount('questions')->with('latestAttempt')->latest()->get())
 */
export async function getQuestionSetSummaries(): Promise<QuestionSetSummary[]> {
  const rows = await prisma.questionSet.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      _count: {
        select: { questions: true },
      },
      attempts: {
        orderBy: { completedAt: 'desc' },
        take: 1,
      },
    },
  });

  return rows.map((row) => {
    const latestAttemptRecord = row.attempts[0];

    const lastAttempt: AttemptSummary | null = latestAttemptRecord
      ? {
          id: latestAttemptRecord.id,
          scorePercentage: latestAttemptRecord.scorePercentage,
          correctCount: latestAttemptRecord.correctCount,
          wrongCount: latestAttemptRecord.wrongCount,
          unansweredCount: latestAttemptRecord.unansweredCount,
          totalQuestions: latestAttemptRecord.totalQuestions,
          timeElapsedSeconds: latestAttemptRecord.timeElapsedSeconds,
          completedAt: latestAttemptRecord.completedAt,
          finishReason: latestAttemptRecord.finishReason,
        }
      : null;

    return {
      id: row.id,
      title: row.title,
      description: row.description,
      questionCount: row._count.questions,
      settings: {
        hasLimitedDuration: row.hasLimitedDuration,
        durationMinutes: row.durationMinutes,
        randomizeChoices: row.randomizeChoices,
      },
      lastAttempt,
    };
  });
}

/**
 * Fetches a single full QuestionSet by ID, including ordered questions and choices.
 */
export async function getQuestionSetById(
  id: string
): Promise<QuestionSet | null> {
  const row = await prisma.questionSet.findUnique({
    where: { id },
    include: {
      questions: {
        orderBy: { orderIndex: 'asc' },
        include: {
          choices: {
            orderBy: { orderIndex: 'asc' },
          },
        },
      },
    },
  });

  if (!row) {
    return null;
  }

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    settings: {
      hasLimitedDuration: row.hasLimitedDuration,
      durationMinutes: row.durationMinutes,
      randomizeChoices: row.randomizeChoices,
    },
    questions: row.questions.map((question) => ({
      id: question.questionKey,
      questionText: question.questionText,
      selectionType: question.selectionType,
      choices: question.choices.map((choice) => ({
        id: choice.choiceKey,
        text: choice.text,
      })),
      trueAnswer: question.trueAnswerIds,
    })),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

