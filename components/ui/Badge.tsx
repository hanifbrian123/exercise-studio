import type { HTMLAttributes, ReactNode } from 'react';

export type BadgeVariant =
  | 'neutral'
  | 'primary'
  | 'warm'
  | 'success'
  | 'danger'
  | 'warning';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  readonly variant?: BadgeVariant;
  readonly children: ReactNode;
}

const BADGE_VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral:
    'bg-surface-muted text-foreground-muted border-border-subtle',
  primary:
    'bg-primary-soft/45 text-primary border-primary-soft',
  warm:
    'bg-marina-cream text-accent-warm border-border-subtle',
  success:
    'bg-emerald-50 text-emerald-700 border-emerald-200',
  danger:
    'bg-rose-50 text-rose-700 border-rose-200',
  warning:
    'bg-amber-50 text-amber-700 border-amber-200',
};

/**
 * Compact status pill/badge for labels like "Single Choice", "Correct", "Flagged", etc.
 */
export function Badge({
  variant = 'neutral',
  className = '',
  children,
  ...restProps
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${BADGE_VARIANT_CLASSES[variant]} ${className}`.trim()}
      {...restProps}
    >
      {children}
    </span>
  );
}

