import Link from 'next/link';
import { Button } from '@/components/ui/Button';

export interface HeaderProps {
  readonly onOpenImportModal?: () => void;
}

/**
 * Top navigation header displaying the Lumina brand
 * and "+ Add Set (JSON)" trigger button.
 */
export function Header({ onOpenImportModal }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-border-subtle bg-surface/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        {/* Brand Logo & Title */}
        <Link
          href="/"
          className="flex items-center gap-3 group focus-visible:outline-none"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-white shadow-xs transition-transform group-hover:scale-105">
            <svg
              className="h-5 w-5"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4.26 10.147a60.438 60.438 0 0 0-.491 6.347A48.62 48.62 0 0 1 12 20.904a48.62 48.62 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.636 50.636 0 0 0-2.658-.813A59.906 59.906 0 0 1 12 3.493a59.903 59.903 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0 1 12 13.489a50.702 50.702 0 0 1 7.74-3.342M6.75 15a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm0 0v-3.675A55.378 55.378 0 0 1 12 8.443m-7.007 11.55A5.981 5.981 0 0 0 6.75 15.75v-1.5"
              />
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="text-base font-bold leading-tight text-foreground">
              Lumina
            </span>
            <span className="text-xs text-foreground-muted">
              Exercise Studio
            </span>
          </div>
        </Link>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          {onOpenImportModal && (
            <Button
              variant="primary"
              size="md"
              onClick={onOpenImportModal}
              leftIcon={
                <svg
                  className="h-4 w-4"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2.5}
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 4.5v15m7.5-7.5h-15"
                  />
                </svg>
              }
            >
              Add Set (JSON)
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}

