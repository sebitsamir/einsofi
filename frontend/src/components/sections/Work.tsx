import { Section } from '@/components/layout/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';
import Image from 'next/image';

const categories = ['All', 'Web', 'Mobile', 'AI'] as const;

const projects = [
  {
    title: 'FinTech Dashboard',
    category: 'Web',
    description: 'Real-time analytics platform processing 1M+ transactions daily.',
    tags: ['Next.js', 'TypeScript', 'WebSockets'],
    image:
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80',
  },
  {
    title: 'HealthTrack Mobile',
    category: 'Mobile',
    description: 'Cross-platform patient monitoring app with offline-first architecture.',
    tags: ['React Native', 'Node.js', 'PostgreSQL'],
    image:
      'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=80',
  },
  {
    title: 'Legal AI Assistant',
    category: 'AI',
    description: 'LLM-powered document analysis reducing research time by 80%.',
    tags: ['Python', 'RAG', 'Vector DB'],
    image:
      'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=800&q=80',
  },
];

export function Work() {
  return (
    <Section id="projects">
      <SectionHeading
        subtitle="Selected work"
        title="Recent projects"
        description="A glimpse into the systems we've engineered for ambitious teams."
      />

      {/* Filter Pills - PDF Ch.8: 24px height, pill shape */}
      <div className="mb-12 flex flex-wrap justify-center gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            className={cn(
              'h-8 rounded-full px-4 text-xs font-medium transition-all duration-200',
              'hover:bg-[var(--bg-secondary)] hover:text-[var(--text-color)]',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)]',
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Project Grid - PDF Ch.9: 24px gap */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((project) => (
          <article
            key={project.title}
            className={cn(
              'group overflow-hidden rounded-xl border border-[var(--card-border)] bg-[var(--card-bg)]',
              'transition-all duration-200 ease-[cubic-bezier(0.2,0,0,1)]',
              'hover:-translate-y-1 hover:shadow-lg',
            )}
          >
            {/* Image Container - PDF Ch.6: 16:9 aspect ratio */}
            <div className="aspect-video w-full overflow-hidden bg-[var(--bg-secondary)] relative">
              <Image
                src={project.image}
                alt={project.title}
                fill
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                loading="lazy"
              />
            </div>

            <div className="p-6">
              <div className="mb-3 flex flex-wrap gap-2">
                {project.tags.map((tag) => (
                  <Badge key={tag} variant="outline" className="h-6 px-2.5 text-[11px]">
                    {tag}
                  </Badge>
                ))}
              </div>

              <h3 className="mb-2 text-lg font-semibold text-[var(--text-color)]">
                {project.title}
              </h3>

              <p className="text-sm leading-relaxed text-[var(--text-muted)]">
                {project.description}
              </p>
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}
