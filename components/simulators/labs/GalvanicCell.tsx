'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { cellPotential } from '@/lib/chemistry-engine/cell';
import { HALF_CELLS, REDUCTION_POTENTIAL_SOURCE } from '@/lib/chemistry-engine/data/reduction-potentials';
import { prettyFormula } from '@/lib/chemistry-engine/formula/pretty';
import { getSimulator } from '@/lib/simulators/registry';
import type { Preset, Readout } from '@/lib/simulators/types';
import { SimulatorShell } from '../SimulatorShell';

const volts = (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(2)}`;
const SELECT = 'min-h-11 w-full rounded-sm border border-line-strong bg-surface px-3';
const PRESET_PAIRS: { id: string; label: string; a: string; b: string }[] = [
  { id: 'daniell', label: 'เซลล์แดเนียล Zn กับ Cu', a: 'zn', b: 'cu' },
  { id: 'mg-ag', label: 'Mg กับ Ag', a: 'mg', b: 'ag' },
  { id: 'she-cu', label: 'ขั้วไฮโดรเจนมาตรฐานกับ Cu', a: 'h2', b: 'cu' },
];

const PICKER = HALF_CELLS.filter((h) => h.inPicker);

export default function GalvanicCell() {
  const meta = getSimulator('galvanic-cell')!;
  const pairs = PRESET_PAIRS.filter((p) => HALF_CELLS.some((h) => h.id === p.a) && HALF_CELLS.some((h) => h.id === p.b));
  const presets: Preset[] = pairs.map((p) => ({ id: p.id, label: p.label, values: {} }));
  const [a, setA] = useState(pairs[0]?.a ?? HALF_CELLS[0]?.id ?? '');
  const [b, setB] = useState(pairs[0]?.b ?? HALF_CELLS[1]?.id ?? '');
  const [preset, setPreset] = useState<string | null>(pairs[0]?.id ?? null);
  const [swapped, setSwapped] = useState(false);
  const ha = HALF_CELLS.find((h) => h.id === a);
  const hb = HALF_CELLS.find((h) => h.id === b);
  if (!ha || !hb) return null;

  // The half-cell with the higher E° is the cathode of the working cell; "swapped" forces the other way to show E° < 0.
  const natural = hb.E >= ha.E ? { cathode: hb, anode: ha } : { cathode: ha, anode: hb };
  const { cathode, anode } = swapped ? { cathode: natural.anode, anode: natural.cathode } : natural;
  const r = cellPotential(cathode.id, anode.id);
  const v = r.ok ? r.value : null;

  const summary = v
    ? `${v.notation} · E°cell = ${volts(cathode.E)} − (${volts(anode.E)}) = ${volts(v.eCell)} V · ${v.noteTh}`
    : r.ok
      ? ''
      : r.reasonTh;
  const readouts: Readout[] = v
    ? [
        { label: `E° แคโทด (${cathode.labelTh})`, value: volts(cathode.E), unit: 'V' },
        { label: `E° แอโนด (${anode.labelTh})`, value: volts(anode.E), unit: 'V' },
        { label: 'E°cell', value: volts(v.eCell), unit: 'V', highlight: true, hint: 'E°cell = E°แคโทด − E°แอโนด' },
        { label: 'ชนิดของเซลล์', value: v.spontaneous ? 'เซลล์กัลวานิก (เกิดเอง)' : 'ต้องจ่ายไฟฟ้า (ไม่เกิดเอง)' },
      ]
    : [{ label: 'ผล', value: 'คำนวณไม่ได้' }];

  const W = 440;
  const anodeName = prettyFormula(anode.electrode);
  const cathodeName = prettyFormula(cathode.electrode);
  const anodeIon = anode.oxidized.map((x) => prettyFormula(x.formula)).join(', ');
  const cathodeIon = cathode.oxidized.map((x) => prettyFormula(x.formula)).join(', ');

  return (
    <SimulatorShell
      meta={meta}
      summary={summary}
      readouts={readouts}
      presets={presets}
      activePreset={preset}
      onPreset={(id) => {
        const p = pairs.find((x) => x.id === id)!;
        setPreset(id);
        setA(p.a);
        setB(p.b);
        setSwapped(false);
      }}
      equations={[
        'E°cell = E°แคโทด − E°แอโนด (ใช้ศักย์ไฟฟ้ารีดักชันมาตรฐานทั้งสองค่า)',
        'แอโนด: เกิดออกซิเดชัน · แคโทด: เกิดรีดักชัน · อิเล็กตรอนไหลในลวดจากแอโนดไปแคโทด',
        'E°cell เป็นบวก: เกิดขึ้นเอง (เซลล์กัลวานิก) · ติดลบ: ต้องจ่ายไฟฟ้า',
        'ทุกครึ่งเซลล์อยู่ที่ภาวะมาตรฐาน (1 mol/dm³, 1 atm, 25 °C)',
      ]}
      extraControls={
        <div className="grid gap-4">
          <label className="grid gap-1 text-[0.9rem] font-medium">
            ครึ่งเซลล์ที่ 1
            <select value={a} onChange={(e) => {
                setPreset(null);
                setSwapped(false);
                setA(e.target.value);
              }} className={SELECT}>
              {PICKER.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.labelTh} (E° = {volts(h.E)} V)
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-[0.9rem] font-medium">
            ครึ่งเซลล์ที่ 2
            <select value={b} onChange={(e) => {
                setPreset(null);
                setSwapped(false);
                setB(e.target.value);
              }} className={SELECT}>
              {PICKER.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.labelTh} (E° = {volts(h.E)} V)
                </option>
              ))}
            </select>
          </label>
          <Button variant="outline" onClick={() => setSwapped((s) => !s)}>
            {swapped ? 'ใช้ขั้วตามที่เกิดขึ้นเอง' : 'ลองสลับแอโนดกับแคโทด'}
          </Button>
        </div>
      }
    >
      {v ? (
        <>
          <svg viewBox={`0 0 ${W} 250`} role="img" aria-label={`${v.notation}: ${v.electronFlowTh} E°cell ${volts(v.eCell)} V`} className="block h-auto w-full">
            {/* wire and voltmeter */}
            <polyline points="110,70 110,30 330,30 330,70" fill="none" stroke="var(--text)" strokeWidth={2} />
            <rect x={180} y={15} width={80} height={30} rx={15} fill="var(--surface)" stroke="var(--text)" strokeWidth={2} />
            <text x={220} y={35} textAnchor="middle" fontSize={13} fill="var(--text)" className="cie-num">
              {v.spontaneous ? `${volts(v.eCell)} V` : 'จ่ายไฟ'}
            </text>
            <text x={160} y={20} textAnchor="middle" fontSize={13} fill="var(--text)">
              e⁻ →
            </text>
            {/* beakers */}
            <rect x={50} y={110} width={120} height={110} rx={6} fill="var(--surface-2)" stroke="var(--border-strong)" strokeWidth={2} />
            <rect x={270} y={110} width={120} height={110} rx={6} fill="var(--surface-2)" stroke="var(--border-strong)" strokeWidth={2} />
            {/* electrodes */}
            <rect x={100} y={70} width={20} height={120} fill={anode.electrode === 'Pt' ? 'var(--text-muted)' : 'var(--strand-structure)'} />
            <rect x={320} y={70} width={20} height={120} fill={cathode.electrode === 'Pt' ? 'var(--text-muted)' : 'var(--strand-quantities)'} />
            {/* salt bridge */}
            <path d="M150 150 L150 95 L290 95 L290 150" fill="none" stroke="var(--border-strong)" strokeWidth={14} strokeLinejoin="round" opacity={0.6} />
            <text x={220} y={122} textAnchor="middle" fontSize={15} fill="var(--text)">
              สะพานเกลือ
            </text>
            <text x={110} y={240} textAnchor="middle" fontSize={16} fill="var(--text)">
              แอโนด ({v.anodeSign}) {anodeName}
            </text>
            <text x={330} y={240} textAnchor="middle" fontSize={16} fill="var(--text)">
              แคโทด ({v.cathodeSign}) {cathodeName}
            </text>
            <text x={110} y={208} textAnchor="middle" fontSize={15} fill="var(--text)">
              {anodeIon}
            </text>
            <text x={330} y={208} textAnchor="middle" fontSize={15} fill="var(--text)">
              {cathodeIon}
            </text>
          </svg>
          <ul className="grid gap-1 text-[0.95rem]">
            <li className="cie-num">{v.anodeHalf}</li>
            <li className="cie-num">{v.cathodeHalf}</li>
            <li className="cie-num">
              ปฏิกิริยารวม: <span className="font-semibold">{v.reaction}</span>
            </li>
            <li className="cie-num">แผนภาพเซลล์: {v.notation}</li>
            <li>{v.electronFlowTh} · ในสะพานเกลือ ไอออนลบเคลื่อนไปทางแอโนด ไอออนบวกเคลื่อนไปทางแคโทด</li>
          </ul>
          <p role="status" className="rounded-sm border border-line-strong bg-surface-2 px-3 py-2 text-[0.95rem]">
            {v.noteTh}
          </p>
          {REDUCTION_POTENTIAL_SOURCE && (
            <p className="text-[0.85rem] text-muted">
              ที่มาของ E°: <a href={REDUCTION_POTENTIAL_SOURCE.url} className="underline">{REDUCTION_POTENTIAL_SOURCE.title}</a> ({REDUCTION_POTENTIAL_SOURCE.publisher}, เข้าถึง {REDUCTION_POTENTIAL_SOURCE.accessed})
            </p>
          )}
        </>
      ) : (
        <p role="status" className="rounded-sm border border-line-strong bg-surface-2 px-3 py-2 text-[0.95rem]">
          {r.ok ? '' : r.reasonTh}
        </p>
      )}
    </SimulatorShell>
  );
}
