'use client';

import { useTheme } from '@/components/providers/ThemeProvider';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Sun, Moon } from 'lucide-react';

export default function HomePage() {
  const { theme, toggle } = useTheme();

  return (
    <main className="min-h-screen">
      {/* Theme Toggle — Fixed Top Right */}
      <button
        onClick={toggle}
        className="fixed top-4 right-4 z-50 w-11 h-11 flex items-center justify-center rounded-full bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-color)] transition-all duration-[var(--transition-fast)] hover:scale-110 hover:border-[var(--color-primary)]"
        aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      >
        {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
      </button>

      {/* Design System Preview */}
      <div className="max-w-5xl mx-auto px-6 py-24 space-y-16">
        <SectionHeading
          subtitle="Design System"
          title="Einsofi Frontend Foundation"
          description="Professional, modular, enterprise-grade components built on the 8px grid system with WCAG AA+ accessibility."
        />

        {/* Component Showcase */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card hover>
            <CardHeader>
              <CardTitle>Buttons</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-3">
                <Button size="md">Primary</Button>
                <Button size="md" variant="secondary">
                  Secondary
                </Button>
                <Button size="sm" variant="ghost">
                  Ghost
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card hover>
            <CardHeader>
              <CardTitle>Badges</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                <Badge>Default</Badge>
                <Badge variant="primary">Primary</Badge>
                <Badge variant="outline">Outline</Badge>
              </div>
            </CardContent>
          </Card>

          <Card hover>
            <CardHeader>
              <CardTitle>Theme</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm">
                Current: <strong>{theme}</strong>
              </p>
              <p className="text-sm mt-2">Click the sun/moon icon to toggle.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
