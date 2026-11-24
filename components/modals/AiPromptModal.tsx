'use client';

import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { buildAiQuestionPrompt } from '@/lib/utils/ai-prompt';

const QUESTION_COUNT_OPTIONS = [5, 10, 15] as const;
const COPY_FEEDBACK_DURATION_MS = 2000;

export interface AiPromptModalProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly onProceedToImport?: () => void;
}

/**
 * Modal helping users generate a standardized prompt for ChatGPT, Gemini,
 * or Claude and copy it to the clipboard in one click.
 */
export function AiPromptModal({
  isOpen,
  onClose,
  onProceedToImport,
}: AiPromptModalProps) {
  const [topic, setTopic] = useState('');
  const [questionCount, setQuestionCount] = useState<number>(5);
  const [isCopied, setIsCopied] = useState(false);

  const generatedPrompt = buildAiQuestionPrompt(topic, questionCount);

  async function handleCopyPrompt(): Promise<void> {
    try {
      await navigator.clipboard.writeText(generatedPrompt);
      setIsCopied(true);
      window.setTimeout(() => setIsCopied(false), COPY_FEEDBACK_DURATION_MS);
    } catch {
      // Fallback: user can still copy manually from the preview box
      setIsCopied(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="AI Question Set Prompt Builder"
      description="Enter a topic, copy the prompt into ChatGPT, Gemini, or Claude, and paste the JSON response back."
      maxWidth="2xl"
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Close
          </Button>
          {onProceedToImport && (
            <Button
              variant="soft"
              size="sm"
              onClick={() => {
                onClose();
                onProceedToImport();
              }}
            >
              Open JSON Import &rarr;
            </Button>
          )}
          <Button variant="primary" size="sm" onClick={handleCopyPrompt}>
            {isCopied ? '✓ Copied to Clipboard' : 'Copy AI Prompt'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {/* Topic & Count Controls */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="flex-1 space-y-1.5">
            <span className="text-xs font-medium text-foreground">
              Topic or Subject
            </span>
            <input
              type="text"
              value={topic}
              onChange={(event) => setTopic(event.target.value)}
              placeholder="e.g. PostgreSQL Indexing, Laravel Eloquent, React Hooks..."
              className="w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2 text-sm text-foreground placeholder:text-foreground-muted/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </label>

          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-foreground">
              Questions
            </span>
            <div className="flex items-center gap-1.5">
              {QUESTION_COUNT_OPTIONS.map((count) => {
                const isSelected = questionCount === count;
                return (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setQuestionCount(count)}
                    className={`rounded-xl px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-primary text-white'
                        : 'border border-border-subtle bg-surface text-foreground-muted hover:text-foreground'
                    }`}
                  >
                    {count}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Prompt Preview */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-foreground-muted">
            Prompt Preview
          </span>
          <pre className="max-h-72 overflow-y-auto whitespace-pre-wrap rounded-xl bg-[#0f172a] p-4 font-mono text-xs leading-relaxed text-slate-100">
            {generatedPrompt}
          </pre>
        </div>
      </div>
    </Modal>
  );
}
