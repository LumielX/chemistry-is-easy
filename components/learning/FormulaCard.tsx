import { renderMathHtml, toRich } from '@/lib/content/rich-text';
import type { Formula } from '@/lib/content/types';
import { Rich, RichMathBlock } from '@/components/ui/RichText';

/** A formula with every variable's meaning and unit (brief §2.3). Server component. */
export function FormulaCard({ formula, anchorId }: { formula: Formula; anchorId?: string }) {
  return (
    <article id={anchorId} className="min-w-0 rounded-lg border border-line bg-surface p-5">
      <h3 className="text-[1.02rem]">{formula.name}</h3>
      <RichMathBlock html={renderMathHtml(formula.latex, true)} label={`สูตร ${formula.name}`} className="my-3" />
      {/* Long symbols (e.g. ΔH with a Thai subscript) scroll inside the card instead of widening the page at 360 px. */}
      <div className="overflow-x-auto">
      <table className="w-full text-[0.92rem]">
        <caption className="sr-only">ความหมายและหน่วยของตัวแปรในสูตร {formula.name}</caption>
        <thead>
          <tr className="border-b border-line text-left text-muted">
            <th scope="col" className="py-1.5 pr-3 font-medium">ตัวแปร</th>
            <th scope="col" className="py-1.5 pr-3 font-medium">ความหมาย</th>
            <th scope="col" className="py-1.5 font-medium">หน่วย</th>
          </tr>
        </thead>
        <tbody>
          {formula.variables.map((v) => (
            <tr key={v.symbol} className="border-b border-line last:border-0 align-top">
              <th scope="row" className="py-1.5 pr-3 font-normal">
                <span dangerouslySetInnerHTML={{ __html: renderMathHtml(v.symbol) }} />
              </th>
              <td className="py-1.5 pr-3">
                <Rich segments={toRich(v.meaning)} />
                {v.note ? <span className="block text-[0.85rem] text-muted">{v.note}</span> : null}
              </td>
              <td className="cie-num py-1.5">{v.unit}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
      {formula.conditions?.length ? (
        <p className="mt-3 text-[0.88rem] text-muted">
          <span className="font-semibold text-text">ใช้ได้เมื่อ:</span> {formula.conditions.join(' · ')}
        </p>
      ) : null}
      {formula.note ? <p className="mt-2 text-[0.88rem] text-muted">{formula.note}</p> : null}
    </article>
  );
}
