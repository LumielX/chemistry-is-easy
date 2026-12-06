import type { Metadata } from 'next';
import { PageBackdrop } from '@/components/layout/PageBackdrop';
import Link from 'next/link';
import { FormulaCard } from '@/components/learning/FormulaCard';
import { chapterHref, getAllChapters } from '@/lib/content/registry';

export const metadata: Metadata = {
  title: 'รวมสูตร',
  description: 'รวมสูตรเคมี ม.4–ม.6 ทุกบท พร้อมความหมายและหน่วยของตัวแปรทุกตัว',
};

export default function FormulasPage() {
  const chapters = getAllChapters().filter((c) => c.formulas.length > 0);
  return (
    <div className="cie-container relative isolate py-10">
      <PageBackdrop />
      <h1 className="text-[2rem]">รวมสูตร</h1>
      <p className="mt-2 max-w-[65ch] text-muted">ทุกสูตรบอกความหมายและหน่วยของตัวแปรครบ และเงื่อนไขที่สูตรใช้ได้ กดชื่อบทเพื่อกลับไปอ่านที่มาของสูตร</p>
      {chapters.length ? (
        <div className="mt-8 grid gap-12">
          {chapters.map((c) => (
            <section key={c.id} data-accent={c.strand} aria-labelledby={`f-${c.id}`}>
              <h2 id={`f-${c.id}`} className="text-[1.3rem]">
                <Link href={chapterHref(c)} className="hover:text-accent-ink">
                  บทที่ {c.number} {c.title}
                </Link>
              </h2>
              <div className="mt-4 grid gap-4 lg:grid-cols-2">
                {c.formulas.map((f) => (
                  <FormulaCard key={f.id} formula={f} anchorId={`${c.id}-${f.id}`} />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <p className="mt-8 rounded-md border border-dashed border-line-strong bg-surface-2 px-4 py-4 text-muted">ยังไม่มีสูตร จะเพิ่มขึ้นพร้อมเนื้อหาแต่ละบท</p>
      )}
    </div>
  );
}
