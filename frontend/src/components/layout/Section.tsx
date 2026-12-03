import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface SectionProps extends HTMLAttributes<HTMLElement> {
  id?: string;
}

/**
 * Enforces the professional vertical rhythm (64px mobile → 96px desktop).
 * Centers content within the 1280px container (PDF Ch.9).
 */
export function Section({ id, className, children, ...props }: SectionProps) {
  return (
    <section id={id} className={cn('w-full py-16 md:py-24', className)} {...props}>
      <div className="mx-auto w-full max-w-7xl px-6">{children}</div>
    </section>
  );
}
