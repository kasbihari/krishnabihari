/* Server-side i18n helpers for Astro pages (frontmatter / layouts). */
import { getDict, type Lang } from './index';

export function localizedMeta(lang: Lang): { title: string; description: string } {
  const t = getDict(lang).meta;
  return { title: t.title, description: t.description };
}
