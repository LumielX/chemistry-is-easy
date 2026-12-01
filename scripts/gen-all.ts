/**
 * Runs every code generator before dev/build/test/typecheck so generated files
 * (theme CSS, chapter index) can never drift from their sources.
 * Generators are added here as the tasks that own them land.
 */
const generators: string[] = [];

for (const g of generators) {
  await import(new URL(g, import.meta.url).href);
}
console.log(`gen: ${generators.length} generator(s) ran`);
