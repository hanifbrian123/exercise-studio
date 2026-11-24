'use client';

import { useState, useTransition } from 'react';
import { Header } from '@/components/layout/Header';
import {
  FilterToolbar,
  type LibraryFilter,
} from '@/components/library/FilterToolbar';
import { QuestionSetCard } from '@/components/library/QuestionSetCard';
import { AiPromptBanner } from '@/components/library/AiPromptBanner';
import {
  JsonEditorModal,
  type JsonEditorMode,
} from '@/components/modals/JsonEditorModal';
import { AiPromptModal } from '@/components/modals/AiPromptModal';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import {
  deleteQuestionSetAction,
  getQuestionSetJsonAction,
} from '@/actions/question-sets';
import type { QuestionSetSummary } from '@/types/exam';

export interface QuestionSetLibraryProps {
  readonly questionSets: readonly QuestionSetSummary[];
}

/**
 * Interactive container for the Home Screen Question Sets Library.
 * Handles client-side filtering, searching, AI prompt generation,
 * JSON import/editing, and delete confirmations.
 */
export function QuestionSetLibrary({ questionSets }: QuestionSetLibraryProps) {
  const [activeFilter, setActiveFilter] = useState<LibraryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<QuestionSetSummary | null>(
    null
  );
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [jsonEditorMode, setJsonEditorMode] = useState<JsonEditorMode | null>(
    null
  );
  const [isAiPromptOpen, setIsAiPromptOpen] = useState(false);
  const [loadJsonError, setLoadJsonError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Compute filter tab counts dynamically (no separate useState needed!)
  const counts: Record<LibraryFilter, number> = {
    all: questionSets.length,
    completed: questionSets.filter((set) => set.lastAttempt !== null).length,
    unattempted: questionSets.filter((set) => set.lastAttempt === null).length,
    timed: questionSets.filter((set) => set.settings.hasLimitedDuration).length,
  };

  // Derive filtered sets during render
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredSets = questionSets.filter((set) => {
    const matchesFilter =
      activeFilter === 'all' ||
      (activeFilter === 'completed' && set.lastAttempt !== null) ||
      (activeFilter === 'unattempted' && set.lastAttempt === null) ||
      (activeFilter === 'timed' && set.settings.hasLimitedDuration);

    if (!matchesFilter) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    return (
      set.title.toLowerCase().includes(normalizedQuery) ||
      set.description.toLowerCase().includes(normalizedQuery)
    );
  });

  function handleRequestDelete(questionSetId: string): void {
    const target = questionSets.find((set) => set.id === questionSetId) ?? null;
    setDeleteError(null);
    setDeleteTarget(target);
  }

  function handleConfirmDelete(): void {
    if (!deleteTarget) {
      return;
    }

    const targetId = deleteTarget.id;
    startTransition(async () => {
      const result = await deleteQuestionSetAction(targetId);
      if (!result.success) {
        setDeleteError(result.error);
        return;
      }
      setDeleteTarget(null);
    });
  }

  function handleOpenEditJson(questionSetId: string): void {
    const target = questionSets.find((set) => set.id === questionSetId);
    if (!target) {
      return;
    }

    setLoadJsonError(null);
    startTransition(async () => {
      const result = await getQuestionSetJsonAction(questionSetId);
      if (!result.success) {
        setLoadJsonError(result.error);
        return;
      }

      setJsonEditorMode({
        type: 'edit',
        questionSetId,
        title: target.title,
        initialJson: JSON.stringify(result.data, null, 2),
      });
    });
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        onOpenImportModal={() => setJsonEditorMode({ type: 'create' })}
      />

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6 sm:py-10">
        {loadJsonError && (
          <div className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            <span>{loadJsonError}</span>
            <button
              type="button"
              onClick={() => setLoadJsonError(null)}
              className="text-xs font-medium hover:underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        <FilterToolbar
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          counts={counts}
        />

        {/* Question Sets Grid or Empty State */}
        {filteredSets.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {filteredSets.map((questionSet) => (
              <QuestionSetCard
                key={questionSet.id}
                questionSet={questionSet}
                onInspectJson={handleOpenEditJson}
                onDelete={handleRequestDelete}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border-subtle bg-surface/60 px-6 py-14 text-center">
            <p className="text-base font-semibold text-foreground">
              No question sets found
            </p>
            <p className="mt-1 text-sm text-foreground-muted">
              {searchQuery || activeFilter !== 'all'
                ? 'Try clearing your search query or switching filter tabs.'
                : 'Click "Add Set (JSON)" to import your first practice set.'}
            </p>
            {(searchQuery || activeFilter !== 'all') && (
              <div className="mt-4">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setSearchQuery('');
                    setActiveFilter('all');
                  }}
                >
                  Reset Filters
                </Button>
              </div>
            )}
          </div>
        )}

        <div className="mt-auto pt-4">
          <AiPromptBanner
            onCopyAiPrompt={() => setIsAiPromptOpen(true)}
            onImportJson={() => setJsonEditorMode({ type: 'create' })}
          />
        </div>
      </main>

      {/* AI Prompt Builder Modal */}
      <AiPromptModal
        isOpen={isAiPromptOpen}
        onClose={() => setIsAiPromptOpen(false)}
        onProceedToImport={() => setJsonEditorMode({ type: 'create' })}
      />

      {/* JSON Import / Edit Modal (keyed by mode to reset initial state cleanly) */}
      <JsonEditorModal
        key={
          jsonEditorMode?.type === 'edit'
            ? `edit-${jsonEditorMode.questionSetId}`
            : jsonEditorMode?.type ?? 'closed'
        }
        mode={jsonEditorMode}
        onClose={() => setJsonEditorMode(null)}
        onOpenAiPrompt={() => setIsAiPromptOpen(true)}
      />

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteTarget !== null}
        onClose={() => !isPending && setDeleteTarget(null)}
        title="Delete Question Set?"
        description="This action cannot be undone."
        maxWidth="sm"
        footer={
          <>
            <Button
              variant="secondary"
              size="sm"
              disabled={isPending}
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              isLoading={isPending}
              onClick={handleConfirmDelete}
            >
              Delete Set
            </Button>
          </>
        }
      >
        <p className="text-sm text-foreground-muted">
          Are you sure you want to delete{' '}
          <span className="font-semibold text-foreground">
            {deleteTarget?.title}
          </span>
          ? All associated questions and past attempts will be permanently
          removed.
        </p>

        {deleteError && (
          <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700 border border-rose-200">
            {deleteError}
          </p>
        )}
      </Modal>
    </div>
  );
}
