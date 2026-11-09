-- CreateEnum
CREATE TYPE "SelectionType" AS ENUM ('select_one', 'at_least_one');

-- CreateEnum
CREATE TYPE "FinishReason" AS ENUM ('manual', 'timeout');

-- CreateTable
CREATE TABLE "QuestionSet" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "hasLimitedDuration" BOOLEAN NOT NULL DEFAULT true,
    "durationMinutes" INTEGER NOT NULL DEFAULT 15,
    "randomizeChoices" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "QuestionSet_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Question" (
    "id" TEXT NOT NULL,
    "questionSetId" TEXT NOT NULL,
    "questionKey" TEXT NOT NULL,
    "questionText" TEXT NOT NULL,
    "selectionType" "SelectionType" NOT NULL DEFAULT 'select_one',
    "orderIndex" INTEGER NOT NULL,
    "trueAnswerIds" TEXT[],

    CONSTRAINT "Question_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Choice" (
    "id" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "choiceKey" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "orderIndex" INTEGER NOT NULL,

    CONSTRAINT "Choice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Attempt" (
    "id" TEXT NOT NULL,
    "questionSetId" TEXT NOT NULL,
    "scorePercentage" INTEGER NOT NULL,
    "correctCount" INTEGER NOT NULL,
    "wrongCount" INTEGER NOT NULL,
    "unansweredCount" INTEGER NOT NULL,
    "totalQuestions" INTEGER NOT NULL,
    "timeElapsedSeconds" INTEGER NOT NULL,
    "finishReason" "FinishReason" NOT NULL DEFAULT 'manual',
    "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Attempt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AttemptAnswer" (
    "id" TEXT NOT NULL,
    "attemptId" TEXT NOT NULL,
    "questionKey" TEXT NOT NULL,
    "selectedChoiceIds" TEXT[],
    "isFlagged" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "AttemptAnswer_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "QuestionSet_createdAt_idx" ON "QuestionSet"("createdAt" DESC);

-- CreateIndex
CREATE INDEX "Question_questionSetId_orderIndex_idx" ON "Question"("questionSetId", "orderIndex");

-- CreateIndex
CREATE UNIQUE INDEX "Question_questionSetId_questionKey_key" ON "Question"("questionSetId", "questionKey");

-- CreateIndex
CREATE INDEX "Choice_questionId_orderIndex_idx" ON "Choice"("questionId", "orderIndex");

-- CreateIndex
CREATE UNIQUE INDEX "Choice_questionId_choiceKey_key" ON "Choice"("questionId", "choiceKey");

-- CreateIndex
CREATE INDEX "Attempt_questionSetId_completedAt_idx" ON "Attempt"("questionSetId", "completedAt" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "AttemptAnswer_attemptId_questionKey_key" ON "AttemptAnswer"("attemptId", "questionKey");

-- AddForeignKey
ALTER TABLE "Question" ADD CONSTRAINT "Question_questionSetId_fkey" FOREIGN KEY ("questionSetId") REFERENCES "QuestionSet"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Choice" ADD CONSTRAINT "Choice_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Attempt" ADD CONSTRAINT "Attempt_questionSetId_fkey" FOREIGN KEY ("questionSetId") REFERENCES "QuestionSet"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AttemptAnswer" ADD CONSTRAINT "AttemptAnswer_attemptId_fkey" FOREIGN KEY ("attemptId") REFERENCES "Attempt"("id") ON DELETE CASCADE ON UPDATE CASCADE;
