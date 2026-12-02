import type { Element } from '@/lib/chemistry-engine/data/elements';
import { RADIUS_NOT_SHOWN } from '@/lib/chemistry-engine/data/radii';
import { CATEGORY_INFO, categoryOf } from '@/lib/chemistry-engine/periodic';

const STATE_TH: Record<string, string> = { Solid: 'ของแข็ง', Liquid: 'ของเหลว', Gas: 'แก๊ส' };

/** Properties of one element. Missing values say so in words; nothing is estimated. */
export function ElementDetail({ el }: { el: Element }) {
  const rows: [string, string][] = [
    ['เลขอะตอม', String(el.z)],
    ['มวลอะตอม (IUPAC 2024)', el.atomicWeight === null ? 'ไม่มีมวลอะตอมมาตรฐาน (ไม่มีไอโซโทปเสถียร)' : String(el.atomicWeight)],
    ['การจัดเรียงอิเล็กตรอน', el.electronConfiguration],
    ['คาบ / หมู่', `${el.period} / ${el.group ?? 'f-block'}`],
    ['กลุ่ม', CATEGORY_INFO[categoryOf(el)].labelTh],
    ['สถานะที่ภาวะมาตรฐาน', el.standardState ? (STATE_TH[el.standardState] ?? el.standardState) : 'ไม่มีข้อมูล'],
    ['รัศมีอะตอม (รัศมีโคเวเลนต์)', el.atomicRadius !== null ? `${el.atomicRadius} pm` : (RADIUS_NOT_SHOWN[el.z] ?? 'ไม่มีข้อมูล')],
    ['อิเล็กโทรเนกาติวิตี (พอลิง)', el.electronegativity === null ? 'ไม่มีข้อมูล' : String(el.electronegativity)],
    ['พลังงานไอออไนเซชันลำดับที่ 1', el.ionizationEnergy === null ? 'ไม่มีข้อมูล' : `${el.ionizationEnergy} kJ/mol (${el.ionizationEnergyEv} eV)`],
    ['สัมพรรคภาพอิเล็กตรอน', el.electronAffinity === null ? 'ไม่มีข้อมูล' : `${el.electronAffinity} kJ/mol (${el.electronAffinityEv} eV)`],
  ];
  return (
    <section aria-label={`สมบัติของ ${el.nameTh ?? el.nameEn}`} className="rounded-lg border border-line bg-surface p-5">
      <h2 className="text-[1.3rem]">
        <span className="mr-2 text-accent-ink">{el.symbol}</span>
        {el.nameTh ?? el.nameEn}
        {el.nameTh ? <span className="ml-2 text-[0.95rem] font-medium text-muted">{el.nameEn}</span> : null}
      </h2>
      <dl className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">
        {rows.map(([k, v]) => (
          <div key={k} className="border-b border-line pb-2">
            <dt className="text-[0.85rem] text-muted">{k}</dt>
            <dd className="cie-num">{v}</dd>
          </div>
        ))}
      </dl>
      {el.nameTh === null && el.z > 111 ? (
        <p className="mt-3 text-[0.85rem] text-muted">ยังไม่พบประกาศชื่อภาษาไทยอย่างเป็นทางการของธาตุนี้ จึงแสดงชื่อภาษาอังกฤษ</p>
      ) : null}
    </section>
  );
}
