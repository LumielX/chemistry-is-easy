import type { Metadata } from 'next';
import { PageBackdrop } from '@/components/layout/PageBackdrop';
import Link from 'next/link';
import { CONSTANTS, SOURCES as CONSTANT_SOURCES } from '@/lib/chemistry-engine/data/constants';
import { ELEMENTS, SOURCES as ELEMENT_SOURCES } from '@/lib/chemistry-engine/data/elements';
import type { DataSource } from '@/lib/chemistry-engine/data/source';
import { dataTable } from '@/lib/content/data-tables';
import { IONIC_RADII, SOURCES as IONIC_SOURCES } from '@/lib/chemistry-engine/data/ionic-radii';
import { HALF_LIFE_UNIT_TH, ISOTOPES, SOURCES as ISOTOPE_SOURCES } from '@/lib/chemistry-engine/data/isotopes';
import { RADIUS_NOT_SHOWN, SOURCES as RADII_SOURCES } from '@/lib/chemistry-engine/data/radii';
import { BOND_TABLE, SOURCES as BOND_SOURCES } from '@/lib/chemistry-engine/data/bond-energies';
import { GASES_AT_STP, SOURCES as GAS_SOURCES } from '@/lib/chemistry-engine/data/gases-at-stp';
import { ISOTOPIC_COMPOSITION, SOURCES as COMPOSITION_SOURCES } from '@/lib/chemistry-engine/data/isotopic-abundance';
import { SOLVENTS, SOURCES as SOLVENT_SOURCES } from '@/lib/chemistry-engine/data/solvents';
import { ACID_CONSTANT_SOURCES, WEAK_ELECTROLYTES } from '@/lib/chemistry-engine/data/acid-constants';
import { INDICATORS, INDICATOR_SOURCE } from '@/lib/chemistry-engine/data/indicators';
import { HALF_CELLS, REDUCTION_POTENTIAL_SOURCE } from '@/lib/chemistry-engine/data/reduction-potentials';
import { prettyFormula } from '@/lib/chemistry-engine/formula/pretty';

export const metadata: Metadata = {
  title: 'ข้อมูลอ้างอิง',
  description: 'ค่าคงตัวทางเคมี มวลอะตอม รัศมี ครึ่งชีวิต พลังงานพันธะ ปริมาณไอโซโทป สารที่เป็นแก๊สที่ STP และค่าคงที่ของตัวทำละลาย พร้อมแหล่งอ้างอิง',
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
    <div className="cie-container relative isolate py-10">
      <PageBackdrop />
      <h1 className="text-[2rem]">ข้อมูลอ้างอิง</h1>
      <p className="mt-2 max-w-[65ch] text-muted">
        ค่าที่เว็บนี้ใช้คำนวณทั้งหมด พร้อมแหล่งที่มา ตารางศักย์ไฟฟ้ามาตรฐานและค่าคงที่การแตกตัวของกรดและเบสจะเพิ่มพร้อมบทที่ใช้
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
                    {'exact' in c && c.exact ? 'ค่าแน่นอนตามนิยาม' : key === 'CELSIUS_OFFSET_COURSE' ? 'ค่าที่เว็บนี้ใช้' : 'ค่าที่หลักสูตรใช้'}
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
          รัศมีโคเวเลนต์พันธะเดี่ยว หน่วย pm เฉพาะธาตุที่แหล่งมีค่า ส่วน Mn, Fe และ Co ไม่แสดงค่าเพราะตาราง Cordero (2008) ที่ Wikipedia แสดงแยกค่าตามสถานะสปิน รัศมีไอออนเป็นแบบ effective ที่เลขโคออร์ดิเนชัน 6 ยกเว้นที่ระบุ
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

      <section aria-labelledby="bond-energies" className="mt-12">
        <h2 id="bond-energies" className="text-[1.4rem]">{dataTable('bond-energies').title}</h2>
        <p className="mt-1 max-w-[65ch] text-muted">ค่าเฉลี่ยจากหลายสารในสถานะแก๊ส การคำนวณพลังงานของปฏิกิริยาจากตารางนี้จึงได้ค่าประมาณ</p>
        <div className="mt-3 max-h-[28rem] overflow-auto rounded-md border border-line" role="region" aria-label="ตารางพลังงานพันธะ" tabIndex={0}>
          <table className="w-full min-w-[24rem] text-[0.93rem]">
            <thead className="sticky top-0 bg-surface-2">
              <tr className="border-b border-line text-left">
                <th scope="col" className="px-3 py-2">พันธะ</th>
                <th scope="col" className="px-3 py-2">พลังงานพันธะ (kJ/mol)</th>
                <th scope="col" className="px-3 py-2">ความยาวพันธะ (pm)</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(BOND_TABLE).map(([bond, v]) => (
                <tr key={bond} className="border-b border-line last:border-0">
                  <th scope="row" className="px-3 py-1.5 text-left font-semibold">{bond === 'O=C=O' ? 'C=O (ใน CO₂)' : bond.replace('#', '≡').replace('-', '–')}</th>
                  <td className="cie-num px-3 py-1.5">{v.energy}</td>
                  <td className="cie-num px-3 py-1.5">{v.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Sources list={BOND_SOURCES} />
      </section>

      <section aria-labelledby="isotopic-composition" className="mt-12">
        <h2 id="isotopic-composition" className="text-[1.4rem]">{dataTable('isotopic-composition').title}</h2>
        <div className="mt-3 overflow-x-auto rounded-md border border-line" role="region" aria-label="ตารางปริมาณไอโซโทป" tabIndex={0}>
          <table className="w-full min-w-[28rem] text-[0.93rem]">
            <thead>
              <tr className="border-b border-line bg-surface-2 text-left">
                <th scope="col" className="px-3 py-2">ไอโซโทป</th>
                <th scope="col" className="px-3 py-2">มวลอะตอมสัมพัทธ์</th>
                <th scope="col" className="px-3 py-2">ปริมาณในธรรมชาติ (%)</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(ISOTOPIC_COMPOSITION).flatMap(([symbol, list]) =>
                list.map((i) => (
                  <tr key={`${symbol}-${i.massNumber}`} className="border-b border-line last:border-0">
                    <th scope="row" className="px-3 py-1.5 text-left font-semibold">{symbol}-{i.massNumber}</th>
                    <td className="cie-num px-3 py-1.5">{i.mass}</td>
                    <td className="cie-num px-3 py-1.5">{Number((i.fraction * 100).toFixed(2))}</td>
                  </tr>
                )),
              )}
            </tbody>
          </table>
        </div>
        <Sources list={COMPOSITION_SOURCES} />
      </section>

      <section aria-labelledby="gases-at-stp" className="mt-12">
        <h2 id="gases-at-stp" className="text-[1.4rem]">{dataTable('gases-at-stp').title}</h2>
        <p className="mt-1 max-w-[65ch] text-muted">สารเหล่านี้เป็นแก๊สที่ 0 °C และ 1 atm จึงใช้ปริมาตร 22.4 dm³/mol ได้ สารประกอบเป็นแก๊สเพราะจุดเดือดต่ำกว่า 0 °C ส่วนธาตุเป็นโมเลกุลอะตอมคู่หรือแก๊สมีตระกูล</p>
        <div className="mt-3 overflow-x-auto rounded-md border border-line" role="region" aria-label="ตารางสารที่เป็นแก๊สที่ STP" tabIndex={0}>
          <table className="w-full min-w-[24rem] text-[0.93rem]">
            <thead>
              <tr className="border-b border-line bg-surface-2 text-left">
                <th scope="col" className="px-3 py-2">สาร</th>
                <th scope="col" className="px-3 py-2">สูตร</th>
                <th scope="col" className="px-3 py-2">จุดเดือดที่ 1 atm (°C)</th>
              </tr>
            </thead>
            <tbody>
              {GASES_AT_STP.map((g) => (
                <tr key={g.formula} className="border-b border-line last:border-0">
                  <th scope="row" className="px-3 py-1.5 text-left font-medium">{g.nameTh}</th>
                  <td className="cie-num px-3 py-1.5">{prettyFormula(g.formula)}</td>
                  <td className="cie-num px-3 py-1.5">
                    {g.boilingPointC === null ? <span className="text-muted">—</span> : `${String(g.boilingPointC).replace('-', '−')}${g.sublimes ? ' (ระเหิด)' : ''}`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Sources list={GAS_SOURCES} />
      </section>

      <section aria-labelledby="solvents" className="mt-12">
        <h2 id="solvents" className="text-[1.4rem]">{dataTable('solvents').title}</h2>
        <p className="mt-1 max-w-[65ch] text-muted">
          Kb ในตารางนี้คือค่าคงที่ของการเพิ่มขึ้นของจุดเดือด ไม่ใช่ค่าคงที่การแตกตัวของเบส หน่วย °C·kg/mol แหล่งเขียน Kf เป็นค่าลบ ที่นี่เขียนเป็นค่าบวก
        </p>
        <div className="mt-3 overflow-x-auto rounded-md border border-line" role="region" aria-label="ตารางค่าคงที่ของตัวทำละลาย" tabIndex={0}>
          <table className="w-full min-w-[40rem] text-[0.93rem]">
            <thead>
              <tr className="border-b border-line bg-surface-2 text-left">
                <th scope="col" className="px-3 py-2">ตัวทำละลาย</th>
                <th scope="col" className="px-3 py-2">จุดเยือกแข็ง (°C)</th>
                <th scope="col" className="px-3 py-2">Kf ค่าคงที่ของการลดลงของจุดเยือกแข็ง</th>
                <th scope="col" className="px-3 py-2">จุดเดือด (°C)</th>
                <th scope="col" className="px-3 py-2">Kb ค่าคงที่ของการเพิ่มขึ้นของจุดเดือด</th>
              </tr>
            </thead>
            <tbody>
              {SOLVENTS.map((v) => (
                <tr key={v.id} className="border-b border-line last:border-0">
                  <th scope="row" className="px-3 py-1.5 text-left font-medium">{v.nameTh}</th>
                  <td className="cie-num px-3 py-1.5">{v.printed.freezingPoint}</td>
                  <td className="cie-num px-3 py-1.5">{v.printed.kf}</td>
                  <td className="cie-num px-3 py-1.5">{v.printed.boilingPoint}</td>
                  <td className="cie-num px-3 py-1.5">{v.printed.kb}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Sources list={SOLVENT_SOURCES} />
      </section>

      <section aria-labelledby="acid-base-constants" className="mt-12">
        <h2 id="acid-base-constants" className="text-[1.4rem]">{dataTable('acid-base-constants').title}</h2>
        <p className="mt-1 max-w-[65ch] text-muted">ที่ 25 °C ค่าตามที่แหล่งพิมพ์ กรดหลายโปรตอนแสดงเฉพาะขั้นที่ 1</p>
        <div className="mt-3 overflow-x-auto rounded-md border border-line" role="region" aria-label="ตาราง Ka และ Kb" tabIndex={0}>
          <table className="w-full min-w-[30rem] text-[0.93rem]">
            <thead>
              <tr className="border-b border-line bg-surface-2 text-left">
                <th scope="col" className="px-3 py-2">สาร</th>
                <th scope="col" className="px-3 py-2">สูตร</th>
                <th scope="col" className="px-3 py-2">ชนิด</th>
                <th scope="col" className="px-3 py-2">Ka หรือ Kb</th>
              </tr>
            </thead>
            <tbody>
              {WEAK_ELECTROLYTES.map((w) => (
                <tr key={w.id} className="border-b border-line last:border-0">
                  <th scope="row" className="px-3 py-1.5 text-left font-medium">{w.nameTh}</th>
                  <td className="px-3 py-1.5">{prettyFormula(w.formula)}</td>
                  <td className="px-3 py-1.5">{w.kind === 'weak-acid' ? 'กรดอ่อน (Ka)' : 'เบสอ่อน (Kb)'}</td>
                  <td className="cie-num px-3 py-1.5">{w.K.toExponential().replace(/e([+-]?)(\d+)/, (_m, sign: string, d: string) => ` × 10${sign === '-' ? '⁻' : ''}${d.replace(/\d/g, (x) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(x)]!)}`)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Sources list={[ACID_CONSTANT_SOURCES.ka, ACID_CONSTANT_SOURCES.kb]} />
      </section>

      <section aria-labelledby="indicators" className="mt-12">
        <h2 id="indicators" className="text-[1.4rem]">{dataTable('indicators').title}</h2>
        <div className="mt-3 overflow-x-auto rounded-md border border-line" role="region" aria-label="ตารางอินดิเคเตอร์" tabIndex={0}>
          <table className="w-full min-w-[30rem] text-[0.93rem]">
            <thead>
              <tr className="border-b border-line bg-surface-2 text-left">
                <th scope="col" className="px-3 py-2">อินดิเคเตอร์</th>
                <th scope="col" className="px-3 py-2">ช่วง pH ที่เปลี่ยนสี</th>
                <th scope="col" className="px-3 py-2">สีในกรด</th>
                <th scope="col" className="px-3 py-2">สีในเบส</th>
              </tr>
            </thead>
            <tbody>
              {INDICATORS.map((i) => (
                <tr key={i.id} className="border-b border-line last:border-0">
                  <th scope="row" className="px-3 py-1.5 text-left font-medium">{i.nameTh}</th>
                  <td className="cie-num px-3 py-1.5">{i.low.toFixed(1)}–{i.high.toFixed(1)}</td>
                  <td className="px-3 py-1.5">{i.acidColorTh}</td>
                  <td className="px-3 py-1.5">{i.baseColorTh}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Sources list={[INDICATOR_SOURCE]} />
      </section>

      <section aria-labelledby="reduction-potentials" className="mt-12">
        <h2 id="reduction-potentials" className="text-[1.4rem]">{dataTable('reduction-potentials').title}</h2>
        <p className="mt-1 max-w-[65ch] text-muted">ที่ 25 °C ความเข้มข้น 1 mol/dm³ และแก๊ส 1 atm ค่าตามที่แหล่งพิมพ์ เรียงจากค่าน้อยไปมาก</p>
        <div className="mt-3 overflow-x-auto rounded-md border border-line" role="region" aria-label="ตารางศักย์ไฟฟ้ารีดักชันมาตรฐาน" tabIndex={0}>
          <table className="w-full min-w-[30rem] text-[0.93rem]">
            <thead>
              <tr className="border-b border-line bg-surface-2 text-left">
                <th scope="col" className="px-3 py-2">ครึ่งปฏิกิริยารีดักชัน</th>
                <th scope="col" className="px-3 py-2">E° (V)</th>
              </tr>
            </thead>
            <tbody>
              {HALF_CELLS.map((h) => (
                <tr key={h.id} className="border-b border-line last:border-0">
                  <th scope="row" className="cie-num px-3 py-1.5 text-left font-medium">
                    {h.oxidized.map((x) => `${x.coef > 1 ? x.coef : ''}${prettyFormula(x.formula)}`).join(' + ')} + {h.electrons > 1 ? h.electrons : ''}e⁻ → {h.reduced.map((x) => `${x.coef > 1 ? x.coef : ''}${prettyFormula(x.formula)}`).join(' + ')}
                  </th>
                  <td className="cie-num px-3 py-1.5">{h.E > 0 ? '+' : h.E < 0 ? '−' : ''}{Math.abs(h.E).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Sources list={[REDUCTION_POTENTIAL_SOURCE]} />
      </section>
    </div>
  );
}
