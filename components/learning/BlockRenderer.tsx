import { renderFigure } from '@/components/figures/registry';
import { SimulatorEmbed } from '@/components/simulators/SimulatorEmbed';
import { Callout } from '@/components/ui/Callout';
import { Rich, RichMathBlock } from '@/components/ui/RichText';
import { renderMathHtml, toRich, type RichContext } from '@/lib/content/rich-text';
import type { Block } from '@/lib/content/types';
import { EquationView } from './EquationView';
import { FormulaCard } from './FormulaCard';
import { SafetyBox } from './SafetyBox';

/** Renders lesson content blocks to static HTML (server component — KaTeX never reaches the browser). */
export function BlockRenderer({ blocks, ctx }: { blocks: Block[]; ctx: RichContext }) {
  const r = (s: string) => <Rich segments={toRich(s, ctx)} />;
  return (
    <div className="cie-prose">
      {blocks.map((b, i) => {
        switch (b.kind) {
          case 'heading':
            return b.level === 3 ? (
              <h3 key={i} id={b.id} className="!mt-8 text-[1.15rem]">{b.text}</h3>
            ) : (
              <h2 key={i} id={b.id} className="!mt-12 text-[1.45rem]">{b.text}</h2>
            );
          case 'lead':
            return <p key={i} className="text-[1.08em] text-muted">{r(b.text)}</p>;
          case 'text':
            return <p key={i}>{r(b.text)}</p>;
          case 'list': {
            const L = b.ordered ? 'ol' : 'ul';
            return (
              <L key={i} className={`grid gap-1.5 pl-6 ${b.ordered ? 'list-decimal' : 'list-disc'}`}>
                {b.items.map((it, j) => <li key={j}>{r(it)}</li>)}
              </L>
            );
          }
          case 'definition':
            return (
              <p key={i} className="rounded-md bg-surface-2 px-4 py-3">
                <dfn className="font-semibold not-italic">{b.term}</dfn> — {r(b.text)}
              </p>
            );
          case 'formula':
            return <FormulaCard key={i} formula={b.formula} />;
          case 'formulaRef':
            return null; // rendered in the Explore stage from chapter.formulas
          case 'math':
            return (
              <figure key={i}>
                <RichMathBlock html={renderMathHtml(b.latex, true)} />
                {b.caption ? <figcaption className="mt-1 text-center text-[0.88rem] text-muted">{b.caption}</figcaption> : null}
              </figure>
            );
          case 'equation':
            return <EquationView key={i} equation={b.equation} caption={b.caption} />;
          case 'safety':
            return <SafetyBox key={i} hazards={b.hazards} title={b.title}>{r(b.text)}</SafetyBox>;
          case 'callout':
            return <Callout key={i} variant={b.variant} title={b.title}>{r(b.text)}</Callout>;
          case 'example':
            return (
              <section key={i} aria-label={`ตัวอย่าง: ${b.title}`} className="rounded-lg border border-line bg-surface p-5">
                <h3 className="text-[1.05rem]">ตัวอย่าง · {b.title}</h3>
                <p className="mt-2">{r(b.problem)}</p>
                {b.given?.length ? (
                  <ul className="mt-2 grid gap-0.5 text-[0.95rem] text-muted">
                    {b.given.map((g, j) => <li key={j}>{r(g)}</li>)}
                  </ul>
                ) : null}
                <details className="mt-3 rounded-md bg-surface-2 px-4 py-2">
                  <summary className="min-h-10 cursor-pointer py-1.5 font-semibold">ดูวิธีทำทีละขั้น</summary>
                  <ol className="mt-2 grid gap-3">
                    {b.steps.map((s, j) => (
                      <li key={j}>
                        <p className="font-medium">{j + 1}. {r(s.label)}</p>
                        {s.detail ? <p className="text-muted">{r(s.detail)}</p> : null}
                        {s.latex ? <RichMathBlock html={renderMathHtml(s.latex, true)} /> : null}
                      </li>
                    ))}
                  </ol>
                  <p className="mt-3 font-semibold">คำตอบ: {r(b.answer)}</p>
                  {b.insight ? <p className="mt-1 text-muted">{r(b.insight)}</p> : null}
                </details>
              </section>
            );
          case 'table':
            return (
              <div key={i} className="overflow-x-auto rounded-md border border-line" tabIndex={0} role="region" aria-label={b.caption ?? 'ตาราง'}>
                <table className="w-full min-w-[28rem] text-[0.93rem]">
                  {b.caption ? <caption className="bg-surface-2 px-3 py-2 text-left font-semibold">{b.caption}</caption> : null}
                  <thead>
                    <tr className="border-b border-line bg-surface-2 text-left">
                      {b.headers.map((h, j) => <th key={j} scope="col" className="px-3 py-2 font-semibold">{r(h)}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {b.rows.map((row, j) => (
                      <tr key={j} className="border-b border-line last:border-0">
                        {row.map((cell, k) => <td key={k} className="cie-num px-3 py-2 align-top">{r(cell)}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case 'figure':
            return (
              <figure key={i} className="rounded-md border border-line bg-surface p-3">
                {renderFigure(b.figure.id, b.figure.props)}
                {b.caption ? <figcaption className="mt-2 text-center text-[0.88rem] text-muted">{r(b.caption)}</figcaption> : null}
              </figure>
            );
          case 'simulator':
            return (
              <div key={i} className="!mt-8">
                <SimulatorEmbed id={b.simulatorId} />
                {b.note ? <p className="mt-2 text-[0.9rem] text-muted">{r(b.note)}</p> : null}
              </div>
            );
          case 'compare':
            return (
              <section key={i} aria-label={b.title ?? 'เปรียบเทียบ'}>
                {b.title ? <h3 className="mb-2 text-[1.05rem]">{b.title}</h3> : null}
                <div className="grid gap-3 sm:grid-cols-2">
                  {[b.left, b.right].map((side, j) => (
                    <div key={j} className="rounded-md border border-line bg-surface p-4">
                      {/* Without a block title the side titles sit directly under the section's h2. */}
                      {b.title ? <h4 className="font-semibold">{side.title}</h4> : <h3 className="text-[1rem] font-semibold">{side.title}</h3>}
                      <ul className="mt-2 grid list-disc gap-1 pl-5">{side.items.map((it, k) => <li key={k}>{r(it)}</li>)}</ul>
                    </div>
                  ))}
                </div>
              </section>
            );
          case 'steps':
            return (
              <section key={i} aria-label={b.title ?? 'ขั้นตอน'}>
                {b.title ? <h3 className="mb-2 text-[1.05rem]">{b.title}</h3> : null}
                <ol className="grid gap-2">
                  {b.steps.map((s, j) => (
                    <li key={j} className="grid grid-cols-[2rem_1fr] gap-2">
                      <span className="cie-num grid h-8 w-8 place-items-center rounded-full bg-accent-soft font-semibold text-accent-ink" aria-hidden="true">{j + 1}</span>
                      <div>
                        <p className="font-semibold">{s.title}</p>
                        <p>{r(s.text)}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            );
        }
      })}
    </div>
  );
}
