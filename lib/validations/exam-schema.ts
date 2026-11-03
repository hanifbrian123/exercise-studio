import { z } from 'zod';

/**
 * Normalizer for selection type.
 * Supports standard values ('select_one', 'at_least_one')
 * as well as common AI aliases ('single', 'multiple', 'radio', 'checkbox').
 */
export const selectionTypeSchema = z
  .string()
  .transform((val) => {
    const normalized = val.trim().toLowerCase();
    if (normalized === 'single' || normalized === 'radio') {
      return 'select_one';
    }
    if (normalized === 'multiple' || normalized === 'checkbox') {
      return 'at_least_one';
    }
    return normalized;
  })
  .pipe(
    z.enum(['select_one', 'at_least_one'], {
      error: 'selectionType must be either "select_one" or "at_least_one"',
    })
  );

/**
 * Schema for an individual choice.
 */
export const choiceSchema = z.object({
  id: z.string().min(1, 'Choice ID cannot be empty'),
  text: z.string().min(1, 'Choice text cannot be empty'),
});

/**
 * Schema for an individual question with custom semantic validation:
 * 1. At least 2 choices required.
 * 2. All choice IDs within the question must be unique.
 * 3. trueAnswer must not be empty.
 * 4. Every ID in trueAnswer must exist in choices.
 * 5. If selectionType is 'select_one', trueAnswer must contain exactly 1 answer.
 */
export const questionSchema = z
  .object({
    id: z.string().min(1, 'Question ID cannot be empty'),
    questionText: z.string().min(1, 'Question text cannot be empty'),
    selectionType: selectionTypeSchema,
    choices: z
      .array(choiceSchema)
      .min(2, 'Each question must have at least 2 choices'),
    trueAnswer: z
      .array(z.string().min(1))
      .min(1, 'Each question must specify at least one correct answer ID'),
  })
  .superRefine((question, ctx) => {
    // 1. Check for duplicate choice IDs
    const choiceIds = new Set<string>();
    for (let index = 0; index < question.choices.length; index++) {
      const choiceId = question.choices[index].id;
      if (choiceIds.has(choiceId)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Duplicate choice ID "${choiceId}" found in question "${question.id}"`,
          path: ['choices', index, 'id'],
        });
      }
      choiceIds.add(choiceId);
    }

    // 2. Validate that each trueAnswer ID exists in choices
    for (let index = 0; index < question.trueAnswer.length; index++) {
      const answerId = question.trueAnswer[index];
      if (!choiceIds.has(answerId)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `trueAnswer ID "${answerId}" does not match any choice ID in question "${question.id}"`,
          path: ['trueAnswer', index],
        });
      }
    }

    // 3. If select_one, ensure exactly 1 true answer is specified
    if (question.selectionType === 'select_one' && question.trueAnswer.length > 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Question "${question.id}" has selectionType "select_one", so it cannot have more than one trueAnswer`,
        path: ['trueAnswer'],
      });
    }
  });

/**
 * Schema for question set exercise settings.
 */
export const questionSetSettingsSchema = z.object({
  hasLimitedDuration: z.boolean().default(true),
  durationMinutes: z.number().int().min(1).max(180).default(15),
  randomizeChoices: z.boolean().default(false),
});

/**
 * Root schema for validating full question set imports (e.g. from ChatGPT/Gemini JSON).
 */
export const importQuestionSetSchema = z.object({
  title: z.string().min(1, 'Title cannot be empty').max(120, 'Title is too long'),
  description: z.string().default(''),
  settings: questionSetSettingsSchema.default({
    hasLimitedDuration: true,
    durationMinutes: 15,
    randomizeChoices: false,
  }),
  questions: z
    .array(questionSchema)
    .min(1, 'A question set must contain at least 1 question'),
});

/**
 * Inferred TypeScript types from Zod schemas.
 * Guarantees zero drift between validation and type definitions!
 */
export type ImportQuestionSetInput = z.infer<typeof importQuestionSetSchema>;
export type QuestionInput = z.infer<typeof questionSchema>;
export type ChoiceInput = z.infer<typeof choiceSchema>;
