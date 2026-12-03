'use client';

import { Sun, Moon } from 'lucide-react';
import { useTheme } from '@/components/providers/ThemeProvider';

export function ThemeToggle() {
  const { theme, toggle } = useTheme();

  return (
    <button
      onClick={toggle}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      className="
        relative flex h-10 w-10 items-center justify-center
        rounded-full border border-[var(--border-color)]
        bg-[var(--bg-secondary)] text-[var(--text-muted)]
        transition-all duration-[var(--transition-fast)]
        hover:scale-105 hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]
        focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)]
      "
    >
      {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}
