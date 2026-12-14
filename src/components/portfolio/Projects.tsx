import { useState } from 'react';
import { useI18n } from '../../lib/client/i18n-store';
import { fallbackProjects } from '../../lib/portfolio-fallback';
import type { Lang } from '../../i18n';
import ProjectCard, {
  type Project,
  type ProjectStatus,
} from './ProjectCard';

type FilterValue = 'all' | ProjectStatus;

export default function Projects({
  projects,
  lang: initialLang = 'en',
}: {
  projects?: Project[];
  lang?: Lang;
}) {
  const { t } = useI18n(initialLang);
  const w = t.work;

  const filters: { label: string; value: FilterValue }[] = [
    { label: w.all, value: 'all' },
    { label: w.shipped, value: 'done' },
    { label: w.inProgress, value: 'in-progress' },
  ];

  const [activeProject, setActiveProject] = useState<string | null>(null);

  const [filter, setFilter] = useState<FilterValue>('all');

  const [slideIndexes, setSlideIndexes] = useState<Record<string, number>>({});

  const visibleProjects =
    projects && projects.length > 0
      ? projects
      : fallbackProjects;

  const filtered =
    filter === 'all'
      ? visibleProjects
      : visibleProjects.filter(
          (project) => project.status === filter,
        );

  const nextSlide = (projectId: string, total: number) => {
    if (total <= 0) return;

    setSlideIndexes((prev) => ({
      ...prev,
      [projectId]: ((prev[projectId] ?? 0) + 1) % total,
    }));
  };

  const prevSlide = (projectId: string, total: number) => {
    if (total <= 0) return;

    setSlideIndexes((prev) => ({
      ...prev,
      [projectId]: ((prev[projectId] ?? 0) - 1 + total) % total,
    }));
  };

  const goToSlide = (projectId: string, index: number) => {
    setSlideIndexes((prev) => ({ ...prev, [projectId]: index }));
  };

  const toggleProject = (projectId: string, isOpen: boolean) => {
    setActiveProject(isOpen ? null : projectId);
  };

  return (
    <section id="projects" className="section-padding">
      <div className="container-wide">
        {/* Header — centered on the axis */}
        <div className="pj-header" data-reveal>
          <p className="section-label section-label--center">{w.label}</p>

          <h2 className="text-section-title pj-header__title">
            {w.headingPart1}{' '}
            <em className="pj-header__accent">{w.headingPart2}</em>
          </h2>

          <div className="pj-filters" role="group" aria-label={w.label}>
            {filters.map(({ label, value }) => {
              const active = filter === value;

              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => {
                    setFilter(value);
                    setActiveProject(null);
                  }}
                  aria-pressed={active}
                  className="pj-filter"
                  data-active={active ? 'true' : 'false'}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Projects — centered card gallery.
            Mobile 1 · tablet 2 · desktop 3. Cards keep a fixed column width
            and the row is centered, so an incomplete last row (e.g. 3
            projects on a 2-column tablet) sits on the axis instead of
            hanging to the left. */}
        <div className="pj-grid">
          {filtered.length === 0 && <div className="pj-empty">{w.empty}</div>}

          {filtered.map((project, index) => (
            <ProjectCard
              key={project.id}
              project={project}
              index={index}
              isOpen={activeProject === project.id}
              slideIndex={slideIndexes[project.id] ?? 0}
              lang={initialLang}
              onToggle={toggleProject}
              onNextSlide={nextSlide}
              onPrevSlide={prevSlide}
              onGoToSlide={goToSlide}
            />
          ))}
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .pj-header {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          margin-bottom: clamp(3.5rem, 7vw, 6rem);
        }

        .pj-header__title {
          margin-top: 1.75rem;
          max-width: 22ch;
        }

        .pj-header__accent {
          font-style: italic;
          color: var(--text-faint);
        }

        .pj-filters {
          display: flex;
          gap: 0.5rem;
          align-items: center;
          flex-wrap: wrap;
          justify-content: center;
          margin-top: 2.5rem;
        }

        .pj-filter {
          padding: 0.45rem 1.1rem;
          border-radius: var(--radius-pill);
          border: 1px solid var(--line-soft);
          background: transparent;
          color: var(--text-faint);
          cursor: pointer;
          font-family: var(--font-body);
          font-size: 0.7rem;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          transition:
            color var(--dur-base) var(--ease-out),
            border-color var(--dur-base) var(--ease-out),
            background var(--dur-base) var(--ease-out);
        }

        .pj-filter[data-active='true'] {
          border-color: var(--glass-border-hover);
          background: var(--glass-2);
          color: var(--text);
        }

        .pj-filter:hover[data-active='false'] {
          color: var(--text-soft);
          border-color: var(--line);
        }

        /* ── Grid ──
           Flex-wrap instead of CSS grid so every row — including a partial
           last row — is centered. Column widths are derived from the gap so
           the cards line up exactly at 1 / 2 / 3 columns. */
        .pj-grid {
          --pj-gap: clamp(1.25rem, 2.6vw, 2.25rem);
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          align-items: flex-start;
          gap: var(--pj-gap);
          width: 100%;
          max-width: 78rem;
          margin-inline: auto;
        }

        .pj-grid > .pj-card {
          flex: 0 1 100%;
          width: 100%;
          max-width: 34rem;
        }

        @media (min-width: 720px) {
          .pj-grid > .pj-card {
            flex-basis: calc((100% - var(--pj-gap)) / 2);
            max-width: calc((100% - var(--pj-gap)) / 2);
          }
        }

        @media (min-width: 1100px) {
          .pj-grid > .pj-card {
            flex-basis: calc((100% - 2 * var(--pj-gap)) / 3);
            max-width: calc((100% - 2 * var(--pj-gap)) / 3);
          }
        }

        .pj-empty {
          width: 100%;
          padding: 4rem 0;
          text-align: center;
          color: var(--text-faint);
          font-size: 0.9rem;
        }
      `}} />
    </section>
  );
}
