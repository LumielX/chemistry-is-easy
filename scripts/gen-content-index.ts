import { writeFileSync } from 'node:fs';
import { buildContentIndexSource, listChapterFiles } from '../lib/content/index-source';

writeFileSync('lib/content/generated/index.ts', buildContentIndexSource('content/chemistry'));
console.log(`gen: lib/content/generated/index.ts (${listChapterFiles('content/chemistry').length} chapters)`);
