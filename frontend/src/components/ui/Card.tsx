import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

/**
 * Card component — PDF Ch.6 specifications.
 * Default padding: 24px (standard card).
 * Border radius: 12px (content card).
 * Hover: translateY(-4px) + shadow increase.
 */

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
}

export function Card({ className, hover = false, children, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'bg-[var(--card-bg)] border border-[var(--card-border)] rounded-[var(--radius-lg)] p-6 transition-all duration-[var(--transition-base)]',
        hover &&
          'cursor-pointer hover:-translate-y-1 hover:shadow-[var(--shadow-lg)] hover:border-[var(--color-primary)]/30',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('mb-4', className)} {...props}>
      {children}
    </div>
  );
}

export function CardTitle({ className, children, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3 className={cn('text-lg font-semibold text-[var(--text-color)]', className)} {...props}>
      {children}
    </h3>
  );
}

export function CardContent({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('text-sm text-[var(--text-muted)] leading-relaxed', className)} {...props}>
      {children}
    </div>
  );
}
