'use client';

import { ArrowRight, Terminal, Code2, Cpu } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

export function Hero() {
  return (
    <section id="home" className="relative flex min-h-screen items-center pt-16 overflow-hidden">
      {/* Subtle Background Grid */}
      <div
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 -z-10 bg-[radial-gradient(circle_800px_at_50%_200px,#3b82f615,transparent)]"
        aria-hidden="true"
      />

      <div className="mx-auto w-full max-w-7xl px-6 py-20 md:py-32">
        <div className="flex flex-col items-center text-center">
          {/* Badge */}
          <Badge variant="primary" className="mb-6">
            <span className="mr-2 h-2 w-2 rounded-full bg-[var(--color-primary)] animate-pulse" />
            Available for new projects
          </Badge>

          {/* Headline - PDF Ch.2: clamp() for fluid scaling */}
          <h1
            className="
            max-w-4xl text-4xl font-bold tracking-tight text-[var(--text-color)]
            sm:text-5xl md:text-6xl lg:text-7xl
            [text-wrap:balance]
          "
          >
            Software, <span className="text-[var(--color-primary)]">engineered</span> to ship.
          </h1>

          {/* Subtitle - PDF Ch.2: 1.5-1.6 line height, max-width 65ch */}
          <p className="mt-6 max-w-2xl text-lg text-[var(--text-muted)] md:text-xl leading-relaxed">
            Einsofi is an engineering studio building high-performance web platforms, native
            applications, and applied AI systems for ambitious teams.
          </p>

          {/* CTA Buttons - PDF Ch.3: 44px height, 12px gap */}
          <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row sm:gap-4">
            <Button size="lg" className="group">
              Start a Project
              <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
            </Button>
            <Button size="lg" variant="secondary">
              View Case Studies
            </Button>
          </div>

          {/* Tech Stack / Trust Indicators */}
          <div className="mt-16 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 text-sm text-[var(--text-muted)]">
            <span className="font-medium">Powering products with:</span>
            <div className="flex items-center gap-6">
              <span className="flex items-center gap-2">
                <Terminal size={16} /> Next.js
              </span>
              <span className="flex items-center gap-2">
                <Code2 size={16} /> TypeScript
              </span>
              <span className="flex items-center gap-2">
                <Cpu size={16} /> AI/ML
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
