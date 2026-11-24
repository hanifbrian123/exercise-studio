import type { ImportQuestionSetInput } from '@/lib/validations/exam-schema';

/**
 * Generates a standardized prompt that users can paste into ChatGPT, Gemini,
 * or Claude to produce Lumina-compatible JSON question sets.
 */
export function buildAiQuestionPrompt(
  topic: string,
  questionCount = 5
): string {
  const cleanTopic = topic.trim() || 'TypeScript & Modern Web Development';

  return `Generate ${questionCount} multiple-choice practice questions about "${cleanTopic}" in valid JSON format matching this exact schema. Return ONLY the raw JSON object without markdown fences or extra commentary.

{
  "title": "Short descriptive title for ${cleanTopic}",
  "description": "1-2 sentence summary of what this practice set covers.",
  "settings": {
    "hasLimitedDuration": true,
    "durationMinutes": 10,
    "randomizeChoices": false
  },
  "questions": [
    {
      "id": "q1",
      "questionText": "Markdown question text (**bold**, \`inline code\`, or fenced code blocks allowed)",
      "selectionType": "select_one",
      "choices": [
        { "id": "c1", "text": "Plain text option 1 (do NOT prefix with A, B, C)" },
        { "id": "c2", "text": "Plain text option 2" },
        { "id": "c3", "text": "Plain text option 3" },
        { "id": "c4", "text": "Plain text option 4" }
      ],
      "trueAnswer": ["c1"]
    }
  ]
}

Rules:
1. "selectionType" must be either "select_one" (1 correct answer) or "at_least_one" (1 or more correct answers).
2. Every question must have at least 2 choices with unique "id" values.
3. Every ID in "trueAnswer" must match an existing choice "id" in that question.
4. For "select_one", "trueAnswer" must contain exactly 1 ID.`;
}

/**
 * Sample JSON payload loaded when clicking "Load Sample" inside the JSON editor.
 */
export const SAMPLE_QUESTION_SET_JSON: ImportQuestionSetInput = {
  title: 'HTTP & REST API Fundamentals',
  description:
    'Quick practice covering HTTP status codes, idempotency, and RESTful conventions.',
  settings: {
    hasLimitedDuration: true,
    durationMinutes: 10,
    randomizeChoices: false,
  },
  questions: [
    {
      id: 'q1',
      questionText:
        'Which HTTP status code indicates that a new resource was **successfully created** on the server?',
      selectionType: 'select_one',
      choices: [
        { id: 'c1', text: '200 OK' },
        { id: 'c2', text: '201 Created' },
        { id: 'c3', text: '204 No Content' },
        { id: 'c4', text: '400 Bad Request' },
      ],
      trueAnswer: ['c2'],
    },
    {
      id: 'q2',
      questionText:
        'Which of the following HTTP methods are **idempotent** by specification? *(Select all that apply)*',
      selectionType: 'at_least_one',
      choices: [
        { id: 'c1', text: 'GET' },
        { id: 'c2', text: 'POST' },
        { id: 'c3', text: 'PUT' },
        { id: 'c4', text: 'DELETE' },
      ],
      trueAnswer: ['c1', 'c3', 'c4'],
    },
  ],
};
