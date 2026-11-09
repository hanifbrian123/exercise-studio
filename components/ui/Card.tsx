import type { HTMLAttributes, ReactNode } from 'react';

export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  readonly padding?: CardPadding;
  readonly isInteractive?: boolean;
  readonly children: ReactNode;
}

const PADDING_CLASSES: Record<CardPadding, string> = {
  none: '',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
};

/**
 * Elevated surface card container styled with the Marina palette.
 */
export function Card({
  padding = 'md',
  isInteractive = false,
  className = '',
  children,
  ...restProps
}: CardProps) {
  const interactiveClasses = isInteractive
    ? 'transition-all duration-150 hover:border-primary/40 hover:shadow-md'
    : '';

  return (
    <div
      className={`rounded-2xl border border-border-subtle bg-surface shadow-xs ${PADDING_CLASSES[padding]} ${interactiveClasses} ${className}`.trim()}
      {...restProps}
    >
      {children}
    </div>
  );
}

