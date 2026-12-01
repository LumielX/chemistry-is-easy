import { renderEquationHtml } from '@/lib/content/rich-text';
import { toCe } from '@/lib/chemistry-engine/equation/toCe';
import type { ChemEquation } from '@/lib/chemistry-engine/equation/types';
import { RichMathBlock } from '@/components/ui/RichText';

/** Server component: a structured chemical equation rendered once at build time. */
export function EquationView({ equation, caption }: { equation: ChemEquation; caption?: string }) {
  return (
    <figure className="my-6">
      <RichMathBlock html={renderEquationHtml(equation)} label={`สมการ ${toCe(equation)}`} />
      {caption ? <figcaption className="mt-2 text-center text-sm text-muted">{caption}</figcaption> : null}
    </figure>
  );
}
