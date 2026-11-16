import { getQuestionSetSummaries } from '@/lib/db/question-sets';
import { QuestionSetLibrary } from '@/components/library/QuestionSetLibrary';

export const dynamic = 'force-dynamic';

/**
 * Home Screen Server Component.
 * Fetches question set summaries directly from PostgreSQL on the server
 * and passes them to the interactive client library view.
 */
export default async function HomePage() {
  const questionSets = await getQuestionSetSummaries();

  return <QuestionSetLibrary questionSets={questionSets} />;
}
