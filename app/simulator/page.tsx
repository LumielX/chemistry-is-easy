import type { Metadata } from 'next';
import { PageBackdrop } from '@/components/layout/PageBackdrop';
import { CardLink } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { getAllChapters } from '@/lib/content/registry';
import { STRAND_MAP } from '@/lib/content/taxonomy';
import { getAllSimulators } from '@/lib/simulators/registry';

export const metadata: Metadata = {
  title: 'เครื่องจำลอง',
  description: 'รวมเครื่องจำลองเคมีทุกตัวของ Chemistry is Easy ที่คำนวณจริงทุกตัว ปรับค่าแล้วเห็นผลทันที',
};

export default function SimulatorIndex() {
  const sims = getAllSimulators();
  const chapters = getAllChapters();
  const groups = chapters
    .map((c) => ({ chapter: c, sims: sims.filter((s) => s.chapterId === c.id) }))
    .filter((g) => g.sims.length > 0);

  return (
    <div className="cie-container relative isolate py-10">
      <PageBackdrop />
      <h1 className="text-[2rem]">เครื่องจำลอง</h1>
      <p className="mt-2 max-w-[65ch] text-muted">
        ทุกตัวคำนวณจากสมการหรือข้อมูลเคมีจริง ปรับค่าแล้วตัวเลขและภาพจะเปลี่ยนตามทันที ใช้ด้วยคีย์บอร์ดได้ และมีประโยคสรุปผลสำหรับโปรแกรมอ่านหน้าจอ
      </p>

      {groups.length === 0 ? (
        <p className="mt-10 rounded-md border border-dashed border-line-strong bg-surface-2 px-4 py-6 text-muted">
          ยังไม่มีเครื่องจำลองที่เปิดใช้ เครื่องจำลองจะเพิ่มขึ้นทีละบทตามเนื้อหา
        </p>
      ) : (
        <div className="mt-8 grid gap-10">
          {groups.map(({ chapter, sims: list }) => (
            <section key={chapter.id} data-accent={chapter.strand} aria-labelledby={`sim-${chapter.id}`}>
              <h2 id={`sim-${chapter.id}`} className="text-[1.2rem]">
                บทที่ {chapter.number} · {chapter.title}
                <span className="ml-2 text-[0.85rem] font-medium text-muted">{STRAND_MAP[chapter.strand].label}</span>
              </h2>
              <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                {list.map((s) => (
                  <li key={s.id}>
                    <CardLink href={`/simulator/${s.id}`} className="h-full">
                      <h3 className="flex items-center gap-2 text-[1.02rem]">
                        <Icon name="flask" size={18} className="text-accent-ink" />
                        {s.title}
                      </h3>
                      <p className="mt-1 text-[0.92rem] text-muted">{s.subtitle}</p>
                      <p className="mt-2 text-[0.85rem]">
                        <span className="font-semibold">ลองทำดู:</span> {s.tryThis[0]}
                      </p>
                    </CardLink>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
