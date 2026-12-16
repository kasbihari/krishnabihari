import type { Lang } from '../../i18n';
import { portfolioCopy } from '../../i18n/portfolio';
import { fallbackProjects } from '../portfolio-fallback';

export interface MindItem {
  readonly id: string;
  /** Permanent published identity. Never derive from array order or reuse an ID. */
  readonly anchorId: number;
  readonly category: 'projects' | 'expertise';
  readonly copyIndex: number;
  readonly particleAnchor: readonly [number, number];
  readonly technologies: readonly string[];
  readonly link?: string;
}
export const MIND_ITEMS: readonly MindItem[] = Object.freeze(([
  { id: 'ai-callbot', anchorId: 101, category: 'projects', copyIndex: 0, particleAnchor: [.67,.12], technologies: ['Node.js','Express 5','Twilio','OpenAI','ElevenLabs','Prisma','PostgreSQL','Redis','WebSocket','Winston'] },
  { id: 'blackout', anchorId: 102, category: 'projects', copyIndex: 1, particleAnchor: [.88,.48], technologies: [] },
  { id: 'budget-buddy', anchorId: 103, category: 'projects', copyIndex: 2, particleAnchor: [.74,.83], technologies: fallbackProjects[1].stack, link: fallbackProjects[1].link },
  { id: 'sdg-dashboard', anchorId: 104, category: 'projects', copyIndex: 3, particleAnchor: [.43,.94], technologies: fallbackProjects[2].stack, link: fallbackProjects[2].link },
  { id: 'ai-engineering', anchorId: 201, category: 'expertise', copyIndex: 0, particleAnchor: [.31,.1], technologies: ['LLMs','AI Agents','RAG','Agentic Systems','Multi-Agent Systems'] },
  { id: 'software-engineering', anchorId: 202, category: 'expertise', copyIndex: 1, particleAnchor: [.09,.35], technologies: ['TypeScript','JavaScript','React','Node.js'] },
  { id: 'backend-architecture', anchorId: 203, category: 'expertise', copyIndex: 2, particleAnchor: [.47,.5], technologies: ['APIs','PostgreSQL','Prisma','System Design'] },
  { id: 'automation', anchorId: 204, category: 'expertise', copyIndex: 3, particleAnchor: [.12,.72], technologies: ['Workflow Automation','Docker','Linux','Windows Server','Integrations'] },
] satisfies MindItem[]).map(item => Object.freeze(item)));
// Unconfirmed ideas are deliberately NOT imported, bundled or assigned IDs.
export const ITEM_BY_ID = new Map(MIND_ITEMS.map(item => [item.id, item]));
export const CATEGORIES = [...new Set(MIND_ITEMS.map(item => item.category))];
export function itemCopy(item: MindItem, lang: Lang) {
  const c = portfolioCopy[lang];
  if (item.category === 'projects') return c.projects[item.copyIndex];
  const d = c.disciplines[item.copyIndex];
  return { title: d[0], description: d[1], detail: c.expertiseSub, role: '', category: c.expertise };
}
