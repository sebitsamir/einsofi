import { cn } from '@/lib/utils';

/**
 * Section heading component — PDF Ch.2 type scale.
 * Subtitle: 14px, uppercase, letter-spacing 2px, primary color.
 * Title: 30px (text-2xl), bold, line-height 1.2.
 */

interface SectionHeadingProps {
  subtitle: string;
  title: string;
  description?: string;
  className?: string;
}

export function SectionHeading({ subtitle, title, description, className }: SectionHeadingProps) {
  return (
    <div className={cn('text-center mb-12', className)}>
      <span className="block text-sm font-semibold uppercase tracking-[2px] text-[var(--color-primary)] mb-3">
        {subtitle}
      </span>
      <h2 className="text-3xl font-bold text-[var(--text-color)] leading-tight">{title}</h2>
      {description && (
        <p className="mt-4 text-base text-[var(--text-muted)] max-w-2xl mx-auto">{description}</p>
      )}
    </div>
  );
}
