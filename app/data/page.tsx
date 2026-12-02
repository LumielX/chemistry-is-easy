import type { Metadata } from 'next';
import Link from 'next/link';
import { CONSTANTS, SOURCES as CONSTANT_SOURCES } from '@/lib/chemistry-engine/data/constants';
import { ELEMENTS, SOURCES as ELEMENT_SOURCES } from '@/lib/chemistry-engine/data/elements';
import type { DataSource } from '@/lib/chemistry-engine/data/source';
import { dataTable } from '@/lib/content/data-tables';
import { IONIC_RADII, SOURCES as IONIC_SOURCES } from '@/lib/chemistry-engine/data/ionic-radii';
import { HALF_LIFE_UNIT_TH, ISOTOPES, SOURCES as ISOTOPE_SOURCES } from '@/lib/chemistry-engine/data/isotopes';
import { RADIUS_NOT_SHOWN, SOURCES as RADII_SOURCES } from '@/lib/chemistry-engine/data/radii';

export const metadata: Metadata = {
  title: 'ข้อมูลอ้างอิง',
  description: 'ค่าคงตัวทางเคมี (CODATA 2022 และค่าที่ใช้ในหลักสูตร) และมวลอะตอมของธาตุ (IUPAC CIAAW 2024) พร้อมแหล่งอ้างอิง',
};

/** 6.02214076e23 → 6.02214076 × 10²³ with a real superscript. */
function Sci({ v }: { v: number }) {
  if (v !== 0 && (Math.abs(v) >= 1e5 || Math.abs(v) < 1e-3)) {
    const [m, e] = v.toExponential().split("e");
    return (
      <>
        {m} × 10<sup>{Number(e)}</sup>
      </>
    );
  }
  return <>{v}</>;
}

function Sources({ list }: { list: DataSource[] }) {
  return (
    <ul className="mt-2 grid gap-1 text-[0.88rem] text-muted">
      {list.map((s) => (
        <li key={s.url}>
          ที่มา:{' '}
          <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-accent-ink underline underline-offset-4">{s.title}</a>
          . {s.publisher}. เข้าถึงเมื่อ <span className="cie-num">{s.accessed}</span>
        </li>
      ))}
    </ul>
  );
}

export default function DataPage() {
  const constants = Object.entries(CONSTANTS);
  return (
    <div className="cie-container py-10">
      <h1 className="text-[2rem]">ข้อมูลอ้างอิง</h1>
      <p className="mt-2 max-w-[65ch] text-muted">
        ค่าที่เว็บนี้ใช้คำนวณทั้งหมด พร้อมแหล่งที่มา ตารางศักย์ไฟฟ้ามาตรฐาน ค่า K<sub>a</sub>/K<sub>b</sub> และค่าคงที่ของตัวทำละลายจะเพิ่มพร้อมบทที่ใช้
      </p>

      <section aria-labelledby="constants" className="mt-10">
        <h2 id="constants" className="text-[1.4rem]">{dataTable('constants').title}</h2>
        <div className="mt-3 overflow-x-auto rounded-md border border-line" role="region" aria-label="ตารางค่าคงตัว" tabIndex={0}>
          <table className="w-full min-w-[36rem] text-[0.93rem]">
            <thead>
              <tr className="border-b border-line bg-surface-2 text-left">
                <th scope="col" className="px-3 py-2">ค่าคงตัว</th>
                <th scope="col" className="px-3 py-2">ค่า</th>
                <th scope="col" className="px-3 py-2">หน่วย</th>
                <th scope="col" className="px-3 py-2">หมายเหตุ</th>
              </tr>
            </thead>
            <tbody>
              {constants.map(([key, c]) => (
                <tr key={key} className="border-b border-line last:border-0">
                  <th scope="row" className="px-3 py-2 text-left font-medium">{c.nameTh}</th>
                  <td className="cie-num px-3 py-2"><Sci v={c.value} /></td>
                  <td className="px-3 py-2">{c.unit}</td>
                  <td className="px-3 py-2 text-muted">
                    {'exact' in c && c.exact ? 'ค่าแน่นอนตามนิยาม SI' : 'ค่าที่หลักสูตรใช้'}
                    {'note' in c && c.note ? ` · ${c.note}` : ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Sources list={CONSTANT_SOURCES} />
      </section>

      <section aria-labelledby="weights" className="mt-12">
        <h2 id="weights" className="text-[1.4rem]">{dataTable('weights').title}</h2>
        <p className="mt-1 max-w-[65ch] text-muted">
          ค่ามาตรฐานแบบย่อของ IUPAC ปี 2024 ธาตุที่ไม่มีไอโซโทปเสถียรไม่มีมวลอะตอมมาตรฐาน ดูสมบัติอื่นได้ที่<Link href="/periodic-table" className="text-accent-ink underline underline-offset-4">ตารางธาตุ</Link>
        </p>
        <div className="mt-3 max-h-[32rem] overflow-auto rounded-md border border-line" role="region" aria-label="ตารางมวลอะตอม" tabIndex={0}>
          <table className="w-full min-w-[28rem] text-[0.93rem]">
            <thead className="sticky top-0 bg-surface-2">
              <tr className="border-b border-line text-left">
                <th scope="col" className="px-3 py-2">Z</th>
                <th scope="col" className="px-3 py-2">สัญลักษณ์</th>
                <th scope="col" className="px-3 py-2">ชื่อ</th>
                <th scope="col" className="px-3 py-2">มวลอะตอม</th>
              </tr>
            </thead>
            <tbody>
              {ELEMENTS.map((e) => (
                <tr key={e.z} className="border-b border-line last:border-0">
                  <td className="cie-num px-3 py-1.5">{e.z}</td>
                  <th scope="row" className="px-3 py-1.5 text-left font-semibold">{e.symbol}</th>
                  <td className="px-3 py-1.5">{e.nameTh ?? e.nameEn}</td>
                  <td className="cie-num px-3 py-1.5">{e.atomicWeight ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Sources list={ELEMENT_SOURCES.filter((s) => s.fields.includes('atomicWeight') || s.fields.includes('nameTh'))} />
      </section>

      <section aria-labelledby="radii" className="mt-12">
        <h2 id="radii" className="text-[1.4rem]">{dataTable('radii').title}</h2>
        <p className="mt-1 max-w-[65ch] text-muted">
          รัศมีโคเวเลนต์พันธะเดี่ยว หน่วย pm เฉพาะธาตุที่แหล่งมีค่า ส่วน Mn, Fe และ Co ไม่แสดงค่าเพราะต้นฉบับแยกตามสถานะสปิน รัศมีไอออนเป็นแบบ effective ที่เลขโคออร์ดิเนชัน 6 ยกเว้นที่ระบุ
        </p>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          <div className="max-h-[28rem] overflow-auto rounded-md border border-line" role="region" aria-label="ตารางรัศมีโคเวเลนต์" tabIndex={0}>
            <table className="w-full text-[0.93rem]">
              <thead className="sticky top-0 bg-surface-2">
                <tr className="border-b border-line text-left">
                  <th scope="col" className="px-3 py-2">ธาตุ</th>
                  <th scope="col" className="px-3 py-2">รัศมีโคเวเลนต์ (pm)</th>
                </tr>
              </thead>
              <tbody>
                {ELEMENTS.filter((e) => e.atomicRadius !== null || RADIUS_NOT_SHOWN[e.z]).map((e) => (
                  <tr key={e.z} className="border-b border-line last:border-0">
                    <th scope="row" className="px-3 py-1.5 text-left font-semibold">{e.symbol}</th>
                    <td className="cie-num px-3 py-1.5">{e.atomicRadius ?? <span className="text-muted">ไม่แสดง (แยกตามสถานะสปิน)</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="max-h-[28rem] overflow-auto rounded-md border border-line" role="region" aria-label="ตารางรัศมีไอออน" tabIndex={0}>
            <table className="w-full text-[0.93rem]">
              <thead className="sticky top-0 bg-surface-2">
                <tr className="border-b border-line text-left">
                  <th scope="col" className="px-3 py-2">ไอออน</th>
                  <th scope="col" className="px-3 py-2">รัศมี (pm)</th>
                  <th scope="col" className="px-3 py-2">เลขโคออร์ดิเนชัน</th>
                </tr>
              </thead>
              <tbody>
                {IONIC_RADII.map((r) => (
                  <tr key={`${r.symbol}${r.charge}`} className="border-b border-line last:border-0">
                    <th scope="row" className="px-3 py-1.5 text-left font-semibold">
                      {r.symbol}
                      <sup>{`${Math.abs(r.charge) === 1 ? '' : Math.abs(r.charge)}${r.charge > 0 ? '+' : '−'}`}</sup>
                    </th>
                    <td className="cie-num px-3 py-1.5">{r.pm}</td>
                    <td className="cie-num px-3 py-1.5">{r.cn}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <Sources list={[...RADII_SOURCES, ...IONIC_SOURCES]} />
      </section>

      <section aria-labelledby="half-lives" className="mt-12">
        <h2 id="half-lives" className="text-[1.4rem]">{dataTable('half-lives').title}</h2>
        <div className="mt-3 overflow-x-auto rounded-md border border-line" role="region" aria-label="ตารางครึ่งชีวิต" tabIndex={0}>
          <table className="w-full min-w-[32rem] text-[0.93rem]">
            <thead>
              <tr className="border-b border-line bg-surface-2 text-left">
                <th scope="col" className="px-3 py-2">ไอโซโทป</th>
                <th scope="col" className="px-3 py-2">ครึ่งชีวิต</th>
                <th scope="col" className="px-3 py-2">การสลายตัว</th>
                <th scope="col" className="px-3 py-2">ได้เป็น</th>
              </tr>
            </thead>
            <tbody>
              {ISOTOPES.map((i) => (
                <tr key={i.id} className="border-b border-line last:border-0">
                  <th scope="row" className="px-3 py-2 text-left font-semibold">{i.id}</th>
                  <td className="cie-num px-3 py-2">
                    <Sci v={i.halfLife} /> ± <Sci v={i.uncertainty} /> {HALF_LIFE_UNIT_TH[i.unit]}
                  </td>
                  <td className="px-3 py-2">{i.mode === 'alpha' ? 'แอลฟา (α)' : i.mode === 'beta-' ? 'บีตา (β)' : 'แกมมา (γ)'}</td>
                  <td className="px-3 py-2">{i.daughter}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Sources list={ISOTOPE_SOURCES} />
      </section>
    </div>
  );
}
