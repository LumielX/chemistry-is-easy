/**
 * Plain formula text → display text with Unicode subscripts and superscript
 * charges, for places that do not render KaTeX (simulators, summaries).
 * Uses the parser's conventions: a charge after "^" ("SO4^2-"), or a final
 * sign alone ("NH4+" is NH₄ with charge 1+); the number after a hydrate dot
 * ("·5H2O") is a count of molecules and stays full size.
 */
const SUB = '₀₁₂₃₄₅₆₇₈₉';
const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '+': '⁺', '-': '⁻' };

const subscripts = (s: string) => s.replace(/\d/g, (d) => SUB[Number(d)]!);

export function prettyFormula(formula: string): string {
  const text = formula.replace(/[*•∙]/g, '·').replace(/[−–]/g, '-').trim();
  let body = text;
  let charge = '';
  const caret = text.indexOf('^');
  if (caret >= 0) {
    body = text.slice(0, caret);
    charge = text.slice(caret + 1);
  } else if (/[+-]$/.test(text)) {
    body = text.slice(0, -1);
    charge = text.slice(-1);
  }
  const parts = body.split('·').map((part, i) => {
    if (i === 0) return subscripts(part);
    const lead = /^\d+/.exec(part)?.[0] ?? '';
    return lead + subscripts(part.slice(lead.length));
  });
  return parts.join('·') + [...charge].map((c) => SUP[c] ?? c).join('');
}
