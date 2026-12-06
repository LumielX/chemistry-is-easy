import type { Metadata } from 'next';
import { PageBackdrop } from '@/components/layout/PageBackdrop';
import { PeriodicTable } from '@/components/chem/PeriodicTable';
import { SOURCES } from '@/lib/chemistry-engine/data/elements';

export const metadata: Metadata = {
  title: 'ตารางธาตุ',
  description: 'ตารางธาตุแบบโต้ตอบ 118 ธาตุ กดดูสมบัติแต่ละธาตุ และดูแนวโน้มอิเล็กโทรเนกาติวิตี พลังงานไอออไนเซชัน และสัมพรรคภาพอิเล็กตรอน',
};

export default function PeriodicTablePage() {
  return (
    <div className="cie-container relative isolate py-10">
      <PageBackdrop />
      <h1 className="text-[2rem]">ตารางธาตุ</h1>
      <p className="mt-2 max-w-[65ch] text-muted">
        กดที่ธาตุเพื่อดูสมบัติ หรือเลือกดูแนวโน้มเป็นแผนที่สี ใช้ปุ่มลูกศรเลื่อนไปธาตุข้างเคียงได้ ธาตุที่ไม่มีข้อมูลจะแสดงว่าไม่มีข้อมูล ไม่ใช้ค่าประมาณ
      </p>
      <div className="mt-6">
        <PeriodicTable />
      </div>
      <section aria-labelledby="pt-sources" className="mt-12 max-w-[75ch]">
        <h2 id="pt-sources" className="text-[1.15rem]">แหล่งข้อมูล</h2>
        <ul className="mt-2 grid gap-2 text-[0.92rem]">
          {SOURCES.map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-accent-ink underline underline-offset-4">{s.title}</a>
              . {s.publisher}. เข้าถึงเมื่อ <span className="cie-num">{s.accessed}</span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-[0.88rem] text-muted">พลังงานจาก PubChem อยู่ในหน่วย eV และแปลงเป็น kJ/mol ด้วยค่าคงตัว CODATA (e × N<sub>A</sub>)</p>
      </section>
    </div>
  );
}
