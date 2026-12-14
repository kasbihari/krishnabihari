import type { Project, ProjectCategory, ProjectStatus } from '../components/portfolio/ProjectCard';
import { fallbackProjects } from './portfolio-fallback';
import { supabase } from './client/supabase';

/**
 * Build-time portfolio data source.
 *
 * Every page is prerendered, so this runs once per build — never per request.
 * It reads published rows from the public `portfolio_projects` table with the
 * anon key (RLS-safe, no service role). When Supabase is not configured, the
 * table does not exist, or it returns no rows, the static fallback in
 * `portfolio-fallback.ts` is the source of truth.
 */

type PortfolioProjectRow = {
  id: string;
  title: string;
  category: ProjectCategory;
  category_label: string | null;
  tagline: string | null;
  description: string | null;
  outcome: string | null;
  architecture: string[] | null;
  stack: string[] | null;
  github_url: string | null;
  live_url: string | null;
  accent: string | null;
  status: ProjectStatus;
  images: string[] | null;
};

function toProject(row: PortfolioProjectRow): Project {
  return {
    id: row.id,
    category: row.category_label ?? row.category,
    projectCategory: row.category,
    title: row.title,
    tagline: row.tagline ?? '',
    description: row.description ?? '',
    outcome: row.outcome ?? '',
    architecture: row.architecture ?? [],
    stack: row.stack ?? [],
    link: row.github_url ?? '',
    accent: row.accent ?? 'var(--sand-light)',
    live: row.live_url ?? undefined,
    status: row.status,
    images: row.images && row.images.length > 0 ? row.images : 'empty',
  };
}

async function loadProjects(): Promise<Project[]> {
  if (!supabase) return fallbackProjects;

  try {
    const { data, error } = await supabase
      .from('portfolio_projects')
      .select(
        'id,title,category,category_label,tagline,description,outcome,architecture,stack,github_url,live_url,accent,status,images',
      )
      .eq('published', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true });

    if (error || !data || data.length === 0) {
      if (error) {
        console.info(
          `[portfolio-data] Using static fallback projects (${error.code ?? 'error'}: ${error.message}).`,
        );
      }
      return fallbackProjects;
    }

    return (data as PortfolioProjectRow[]).map(toProject);
  } catch (error) {
    console.info('[portfolio-data] Using static fallback projects:', error);
    return fallbackProjects;
  }
}

let cached: Promise<Project[]> | null = null;

/** Published portfolio projects, resolved once per build and memoized. */
export function getPortfolioProjects(): Promise<Project[]> {
  cached ??= loadProjects();
  return cached;
}
