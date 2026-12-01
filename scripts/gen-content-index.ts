import { writeFileSync } from 'node:fs';
import { buildChapterIdsSource, buildContentIndexSource, listChapterFiles } from '../lib/content/index-source';

const files = listChapterFiles('content/chemistry');
writeFileSync('lib/content/generated/index.ts', buildContentIndexSource('content/chemistry', files));
writeFileSync('lib/content/generated/chapter-ids.ts', buildChapterIdsSource(files));
console.log(`gen: lib/content/generated/{index,chapter-ids}.ts (${files.length} chapters)`);
