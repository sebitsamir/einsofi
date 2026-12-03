import { Code2, Smartphone, Cpu, Database, ArrowUpRight } from 'lucide-react';
import { Section } from '@/components/layout/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { cn } from '@/lib/utils';

const services = [
  {
    icon: Code2,
    title: 'Web Platforms',
    description: 'High-performance Next.js applications built for scale, SEO, and conversion.',
  },
  {
    icon: Smartphone,
    title: 'Native Mobile',
    description:
      'Cross-platform React Native apps that feel indistinguishable from Swift or Kotlin.',
  },
  {
    icon: Cpu,
    title: 'Applied AI',
    description: 'Integrating LLMs and custom models into real-world business workflows.',
  },
  {
    icon: Database,
    title: 'Backend Systems',
    description: 'Resilient Node.js APIs, event-driven architectures, and database design.',
  },
];

export function Services() {
  return (
    <Section id="services" className="bg-[var(--bg-secondary)]">
      <SectionHeading
        subtitle="What we do"
        title="Engineering capabilities"
        description="We don't just write code. We architect systems that drive measurable business outcomes."
      />

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {services.map((service) => (
          <div
            key={service.title}
            className={cn(
              'group relative flex flex-col rounded-xl border border-[var(--card-border)] bg-[var(--card-bg)] p-6',
              'transition-all duration-200 ease-[cubic-bezier(0.2,0,0,1)]',
              'hover:-translate-y-1 hover:shadow-lg hover:border-[var(--color-primary)]/30',
            )}
          >
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-lg bg-[var(--color-primary)]/10 text-[var(--color-primary)] transition-colors group-hover:bg-[var(--color-primary)] group-hover:text-white">
              <service.icon size={24} strokeWidth={1.5} />
            </div>

            <h3 className="mb-3 text-lg font-semibold text-[var(--text-color)]">{service.title}</h3>

            <p className="mb-6 flex-1 text-sm leading-relaxed text-[var(--text-muted)]">
              {service.description}
            </p>

            <div className="flex items-center text-sm font-medium text-[var(--color-primary)] opacity-0 transition-opacity duration-200 group-hover:opacity-100">
              Learn more <ArrowUpRight size={16} className="ml-1" />
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}
