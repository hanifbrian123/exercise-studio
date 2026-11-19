import { prisma } from '@/lib/prisma';
import type { Attempt as PrismaAttempt } from '@/app/generated/prisma/client';
import type {
  AttemptSummary,
  QuestionSet,
  QuestionSetPreview,
  QuestionSetSummary,
} from '@/types/exam';

/**
 * Maps a Prisma Attempt row into our domain AttemptSummary interface.
 */
function mapAttemptSummary(
  attempt: PrismaAttempt | undefined
): AttemptSummary | null {
  if (!attempt) {
    return null;
  }

  return {
    id: attempt.id,
    scorePercentage: attempt.scorePercentage,
    correctCount: attempt.correctCount,
    wrongCount: attempt.wrongCount,
    unansweredCount: attempt.unansweredCount,
    totalQuestions: attempt.totalQuestions,
    timeElapsedSeconds: attempt.timeElapsedSeconds,
    completedAt: attempt.completedAt,
    finishReason: attempt.finishReason,
  };
}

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

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    description: row.description,
    questionCount: row._count.questions,
    settings: {
      hasLimitedDuration: row.hasLimitedDuration,
      durationMinutes: row.durationMinutes,
      randomizeChoices: row.randomizeChoices,
    },
    lastAttempt: mapAttemptSummary(row.attempts[0]),
  }));
}

/**
 * Fetches lean preview metadata for the Set Preview & Configuration screen,
 * including single-choice vs. multi-choice counts and the latest attempt.
 */
export async function getQuestionSetPreviewById(
  id: string
): Promise<QuestionSetPreview | null> {
  const row = await prisma.questionSet.findUnique({
    where: { id },
    include: {
      questions: {
        select: { selectionType: true },
      },
      attempts: {
        orderBy: { completedAt: 'desc' },
        take: 1,
      },
    },
  });

  if (!row) {
    return null;
  }

  const singleChoiceCount = row.questions.filter(
    (q) => q.selectionType === 'select_one'
  ).length;
  const multipleChoiceCount = row.questions.length - singleChoiceCount;

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    questionCount: row.questions.length,
    singleChoiceCount,
    multipleChoiceCount,
    settings: {
      hasLimitedDuration: row.hasLimitedDuration,
      durationMinutes: row.durationMinutes,
      randomizeChoices: row.randomizeChoices,
    },
    lastAttempt: mapAttemptSummary(row.attempts[0]),
  };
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
