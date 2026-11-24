import { prisma } from '@/lib/prisma';
import type { ExamAttempt, Question, UserAnswer } from '@/types/exam';

export interface AttemptReviewData {
  readonly attempt: ExamAttempt;
  readonly questionSetTitle: string;
  readonly questions: readonly Question[];
}

/**
 * Fetches a completed ExamAttempt along with its QuestionSet questions, choices,
 * and the user's recorded answers for the Results & Review screen.
 */
export async function getAttemptReviewById(
  attemptId: string
): Promise<AttemptReviewData | null> {
  const row = await prisma.attempt.findUnique({
    where: { id: attemptId },
    include: {
      answers: true,
      questionSet: {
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
      },
    },
  });

  if (!row) {
    return null;
  }

  const answersMap: Record<string, UserAnswer> = {};
  for (const answer of row.answers) {
    answersMap[answer.questionKey] = {
      questionId: answer.questionKey,
      selectedChoiceIds: answer.selectedChoiceIds,
      isFlagged: answer.isFlagged,
    };
  }

  const questions: Question[] = row.questionSet.questions.map((question) => ({
    id: question.questionKey,
    questionText: question.questionText,
    selectionType: question.selectionType,
    choices: question.choices.map((choice) => ({
      id: choice.choiceKey,
      text: choice.text,
    })),
    trueAnswer: question.trueAnswerIds,
  }));

  const attempt: ExamAttempt = {
    id: row.id,
    questionSetId: row.questionSetId,
    scorePercentage: row.scorePercentage,
    correctCount: row.correctCount,
    wrongCount: row.wrongCount,
    unansweredCount: row.unansweredCount,
    totalQuestions: row.totalQuestions,
    timeElapsedSeconds: row.timeElapsedSeconds,
    completedAt: row.completedAt,
    finishReason: row.finishReason,
    answers: answersMap,
  };

  return {
    attempt,
    questionSetTitle: row.questionSet.title,
    questions,
  };
}
