'use client';

import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

/**
 * Button component — PDF Ch.3 specifications.
 * Default height: 44px (WCAG AAA touch target).
 * Padding formula: vertical = font-size × 0.625, horizontal = vertical × 2.
 */

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'destructive';
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', disabled, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled}
        className={cn(
          // Base styles
          'inline-flex items-center justify-center gap-2 rounded-[var(--radius-md)] font-semibold transition-all duration-[var(--transition-fast)] cursor-pointer select-none',
          // Focus ring
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)]',
          // Disabled state (PDF: 40-50% opacity)
          'disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none',

          // Variants
          variant === 'primary' &&
            'bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-hover)] hover:-translate-y-0.5 hover:shadow-[var(--shadow-md)] active:scale-[0.98] active:translate-y-0',
          variant === 'secondary' &&
            'border-2 border-[var(--border-color)] text-[var(--text-color)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]',
          variant === 'ghost' &&
            'text-[var(--text-muted)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-color)]',
          variant === 'destructive' && 'bg-[var(--color-error)] text-white hover:opacity-90',

          // Sizes (PDF Ch.3 — height and padding)
          size === 'sm' && 'h-9 px-3 text-[13px]', // 36px height
          size === 'md' && 'h-11 px-5 text-[14px]', // 44px height (WCAG AAA)
          size === 'lg' && 'h-12 px-6 text-[16px]', // 48px height
          size === 'xl' && 'h-14 px-8 text-[18px]', // 56px height

          className,
        )}
        {...props}
      >
        {children}
      </button>
    );
  },
);

Button.displayName = 'Button';
export { Button };
