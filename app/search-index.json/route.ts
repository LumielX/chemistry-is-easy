import { ELEMENTS } from '@/lib/chemistry-engine/data/elements';
import { DATA_TABLES } from '@/lib/content/data-tables';
import { createRegistry } from '@/lib/content/registry';
import { allChapters } from '@/lib/content/generated/index';
import { buildSearchIndex } from '@/lib/search/index';
import { SIMULATORS } from '@/lib/simulators/registry';

/** Built once at build time and served as a static file; the browser fetches it only when someone searches. */
export const dynamic = 'force-static';

export function GET() {
  const index = buildSearchIndex({ registry: createRegistry(allChapters), simulators: SIMULATORS, elements: ELEMENTS, dataTables: DATA_TABLES });
  return Response.json(index);
}
