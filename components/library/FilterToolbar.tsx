'use client';

import { SearchInput } from '@/components/ui/SearchInput';

export type LibraryFilter = 'all' | 'completed' | 'unattempted' | 'timed';

export interface FilterToolbarProps {
  readonly activeFilter: LibraryFilter;
  readonly onFilterChange: (filter: LibraryFilter) => void;
  readonly searchQuery: string;
  readonly onSearchChange: (query: string) => void;
  readonly counts: Record<LibraryFilter, number>;
}

const FILTER_OPTIONS: readonly { readonly value: LibraryFilter; readonly label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'completed', label: 'Completed' },
  { value: 'unattempted', label: 'Unattempted' },
  { value: 'timed', label: 'Timed' },
];

/**
 * Top toolbar for the Question Sets Library containing the heading,
 * search bar, and filter chip tabs.
 */
export function FilterToolbar({
  activeFilter,
  onFilterChange,
  searchQuery,
  onSearchChange,
  counts,
}: FilterToolbarProps) {
  return (
    <div className="space-y-6">
      {/* Page Title & Search Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Question Sets
          </h1>
          <p className="mt-1 text-sm text-foreground-muted">
            Choose a practice set or import new questions with AI JSON.
          </p>
        </div>

        <SearchInput
          value={searchQuery}
          onChange={onSearchChange}
          placeholder="Search sets..."
          className="w-full sm:w-64"
          aria-label="Search question sets"
        />
      </div>

      {/* Filter Pills */}
      <div
        className="inline-flex flex-wrap items-center gap-1 rounded-2xl border border-border-subtle bg-surface-muted/70 p-1"
        role="tablist"
        aria-label="Filter question sets"
      >
        {FILTER_OPTIONS.map((option) => {
          const isActive = activeFilter === option.value;
          const count = counts[option.value];
          const showCount = option.value === 'all' || count > 0;

          return (
            <button
              key={option.value}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onFilterChange(option.value)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                isActive
                  ? 'bg-surface text-foreground shadow-xs'
                  : 'text-foreground-muted hover:text-foreground'
              }`}
            >
              {option.label}
              {showCount && (
                <span className="ml-1 text-foreground-muted">({count})</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

