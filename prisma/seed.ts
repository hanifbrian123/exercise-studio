import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient, SelectionType } from '../app/generated/prisma/client';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL environment variable is not set.');
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

interface SeedQuestion {
  id: string;
  questionText: string;
  selectionType: SelectionType;
  choices: { id: string; text: string }[];
  trueAnswer: string[];
}

interface SeedQuestionSet {
  title: string;
  description: string;
  settings: {
    hasLimitedDuration: boolean;
    durationMinutes: number;
    randomizeChoices: boolean;
  };
  questions: SeedQuestion[];
}

const SAMPLE_QUESTION_SETS: SeedQuestionSet[] = [
  {
    title: 'TypeScript & Modern JavaScript Fundamentals',
    description:
      'Practice core TypeScript concepts including type narrowing, generics, union types, and immutability.',
    settings: {
      hasLimitedDuration: true,
      durationMinutes: 10,
      randomizeChoices: false,
    },
    questions: [
      {
        id: 'q1',
        questionText:
          'What is the safest type to use in TypeScript when a value comes from an external source (like `JSON.parse()`) and its shape is not yet known?',
        selectionType: 'select_one',
        choices: [
          { id: 'c1', text: 'any — because it disables type errors' },
          {
            id: 'c2',
            text: 'unknown — because it forces you to narrow or validate the type before using it',
          },
          { id: 'c3', text: 'never — because the value can never exist' },
          { id: 'c4', text: 'object — because all JSON values are objects' },
        ],
        trueAnswer: ['c2'],
      },
      {
        id: 'q2',
        questionText:
          'Given the following code snippet, what does `typeof defaultConfig` do?\n\n```typescript\nconst defaultConfig = {\n  retries: 3,\n  timeoutMs: 5000,\n};\n\ntype Config = typeof defaultConfig;\n```',
        selectionType: 'select_one',
        choices: [
          {
            id: 'c1',
            text: 'It returns the string "object" at runtime.',
          },
          {
            id: 'c2',
            text: 'It extracts the compile-time TypeScript type `{ retries: number; timeoutMs: number }` from the runtime variable.',
          },
          {
            id: 'c3',
            text: 'It freezes the object so its properties cannot be modified.',
          },
          {
            id: 'c4',
            text: 'It validates the object using Zod.',
          },
        ],
        trueAnswer: ['c2'],
      },
      {
        id: 'q3',
        questionText:
          'Which of the following statements about **Discriminated Unions** and **Type Narrowing** in TypeScript are true? *(Select all that apply)*',
        selectionType: 'at_least_one',
        choices: [
          {
            id: 'c1',
            text: 'A shared literal property (like `status: "loading" | "success"`) allows TypeScript to narrow the exact shape of the object inside an `if` or `switch` block.',
          },
          {
            id: 'c2',
            text: 'They prevent impossible UI states (such as `isLoading: true` and `isError: true` at the same time).',
          },
          {
            id: 'c3',
            text: 'They add heavy runtime overhead to the compiled JavaScript bundle.',
          },
          {
            id: 'c4',
            text: 'Built-in checks like `typeof`, `instanceof`, and `Array.isArray()` can also narrow types.',
          },
        ],
        trueAnswer: ['c1', 'c2', 'c4'],
      },
    ],
  },
  {
    title: 'Relational Databases & Prisma ORM Architecture',
    description:
      'Test your understanding of PostgreSQL relationships, cascading deletes, indexing, and Prisma Client patterns in Next.js.',
    settings: {
      hasLimitedDuration: true,
      durationMinutes: 15,
      randomizeChoices: true,
    },
    questions: [
      {
        id: 'q1',
        questionText:
          'Why do we attach a single `PrismaClient` instance to `globalThis` in a Next.js development environment?',
        selectionType: 'select_one',
        choices: [
          {
            id: 'c1',
            text: 'To expose the database client directly to browser Client Components.',
          },
          {
            id: 'c2',
            text: 'To prevent Hot Module Replacement (HMR) from creating new connection pools on every file save and exhausting database connections.',
          },
          {
            id: 'c3',
            text: 'Because PostgreSQL only allows one table to be queried at a time.',
          },
          {
            id: 'c4',
            text: 'To automatically run database migrations whenever a page loads.',
          },
        ],
        trueAnswer: ['c2'],
      },
      {
        id: 'q2',
        questionText:
          'Which of the following are benefits of setting `onDelete: Cascade` on the relation between `QuestionSet` and `Question`? *(Select all that apply)*',
        selectionType: 'at_least_one',
        choices: [
          {
            id: 'c1',
            text: 'Deleting a `QuestionSet` automatically deletes all of its child `Question` records in PostgreSQL.',
          },
          {
            id: 'c2',
            text: 'It prevents orphan `Question` rows from remaining in the database after their parent set is removed.',
          },
          {
            id: 'c3',
            text: 'It prevents users from ever deleting a `QuestionSet`.',
          },
        ],
        trueAnswer: ['c1', 'c2'],
      },
    ],
  },
];

async function main(): Promise<void> {
  console.log('🌱 Starting database seed...');

  // Clear existing question sets (cascade delete automatically cleans up questions & choices)
  await prisma.questionSet.deleteMany();

  for (const setData of SAMPLE_QUESTION_SETS) {
    const createdSet = await prisma.questionSet.create({
      data: {
        title: setData.title,
        description: setData.description,
        hasLimitedDuration: setData.settings.hasLimitedDuration,
        durationMinutes: setData.settings.durationMinutes,
        randomizeChoices: setData.settings.randomizeChoices,
        questions: {
          create: setData.questions.map((question, questionIndex) => ({
            questionKey: question.id,
            questionText: question.questionText,
            selectionType: question.selectionType,
            orderIndex: questionIndex,
            trueAnswerIds: question.trueAnswer,
            choices: {
              create: question.choices.map((choice, choiceIndex) => ({
                choiceKey: choice.id,
                text: choice.text,
                orderIndex: choiceIndex,
              })),
            },
          })),
        },
      },
    });

    console.log(`✅ Created QuestionSet: "${createdSet.title}" (${createdSet.id})`);
  }

  console.log('🎉 Seeding finished successfully!');
}

main()
  .catch((error: unknown) => {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

