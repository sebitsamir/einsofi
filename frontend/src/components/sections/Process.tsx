import { Section } from '@/components/layout/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';

const steps = [
  {
    number: '01',
    title: 'Discovery',
    description:
      'We audit your current systems, interview stakeholders, and define the technical roadmap.',
  },
  {
    number: '02',
    title: 'Architecture',
    description:
      'We design the database schema, API contracts, and component hierarchy before writing code.',
  },
  {
    number: '03',
    title: 'Execution',
    description:
      'Agile sprints with weekly demos. You see progress in production, not just in Figma.',
  },
  {
    number: '04',
    title: 'Launch & Scale',
    description: 'We handle deployment, CI/CD setup, and post-launch performance monitoring.',
  },
];

export function Process() {
  return (
    <Section id="process" className="bg-[var(--bg-secondary)]">
      <SectionHeading
        subtitle="How we work"
        title="Our process"
        description="A transparent, engineering-first approach to building software."
      />

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
        {steps.map((step) => (
          <div key={step.number} className="relative">
            <div className="mb-4 text-5xl font-bold tracking-tighter text-[var(--color-primary)]/20">
              {step.number}
            </div>

            <h3 className="mb-3 text-xl font-semibold text-[var(--text-color)]">{step.title}</h3>

            <p className="text-sm leading-relaxed text-[var(--text-muted)]">{step.description}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}
