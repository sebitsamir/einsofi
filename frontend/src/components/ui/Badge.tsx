import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

/**
 * Badge/Tag component — PDF Ch.8 specifications.
 * Height: 24-28px, pill shape, 12-13px text.
 */

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'primary' | 'outline';
}

export function Badge({ className, variant = 'default', children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-[var(--radius-full)] px-3 py-1 text-xs font-medium transition-colors duration-[var(--transition-fast)]',
        variant === 'default' && 'bg-[var(--bg-secondary)] text-[var(--text-muted)]',
        variant === 'primary' && 'bg-[var(--color-primary)]/10 text-[var(--color-primary)]',
        variant === 'outline' && 'border border-[var(--border-color)] text-[var(--text-muted)]',
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
