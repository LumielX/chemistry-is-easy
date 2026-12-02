import type { MetadataRoute } from 'next';
import { chapterHref, getAllChapters, quizHref } from '@/lib/content/registry';
import { GRADES } from '@/lib/content/taxonomy';
import { getAllSimulators } from '@/lib/simulators/registry';

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://chemistry-is-easy.vercel.app';

export const STATIC_ROUTES = ['/', '/lessons', '/simulator', '/quiz', '/formulas', '/periodic-table', '/data', '/search', '/progress', '/settings', '/about'];

/** Built from the registries, so a new chapter or simulator appears here automatically. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    ...STATIC_ROUTES,
    ...GRADES.map((g) => `/lessons/${g.id}`),
    ...getAllChapters().flatMap((c) => [chapterHref(c), quizHref(c)]),
    ...getAllSimulators().map((s) => `/simulator/${s.id}`),
  ];
  return paths.map((p) => ({ url: `${SITE}${p}` }));
}
