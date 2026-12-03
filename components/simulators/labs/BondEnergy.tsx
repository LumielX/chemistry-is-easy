'use client';

import { useState } from 'react';
import { bondEnergy } from '@/lib/chemistry-engine/data/bond-energies';
import { REACTIONS, bondLabel, reactionEnergy, reactionSummary, type BondReaction } from '@/lib/simulators/bond-energy';
import { getSimulator } from '@/lib/simulators/registry';
import type { Preset, Readout } from '@/lib/simulators/types';
import { SimulatorShell } from '../SimulatorShell';

const PRESETS: Preset[] = REACTIONS.map((r) => ({ id: r.id, label: r.equation.replace(/\(g\)/g, ''), values: {} }));

function BondTable({ title, list }: { title: string; list: BondReaction['broken'] }) {
  return (
    <table className="w-full text-[0.9rem]">
      <caption className="mb-1 text-left text-[0.85rem] font-semibold text-muted">{title}</caption>
      <thead>
        <tr className="border-b border-line text-left text-muted">
          <th scope="col" className="py-1 pr-2 font-medium">พันธะ</th>
          <th scope="col" className="py-1 pr-2 font-medium">จำนวน</th>
          <th scope="col" className="py-1 font-medium">พลังงาน (kJ/mol)</th>
        </tr>
      </thead>
      <tbody>
        {list.map((b) => (
          <tr key={b.bond} className="border-b border-line last:border-0">
            <th scope="row" className="py-1 pr-2 text-left font-medium">{bondLabel(b.bond)}</th>
            <td className="cie-num py-1 pr-2">{b.count}</td>
            <td className="cie-num py-1">
              {b.count} × {bondEnergy(b.bond)} = {b.count * bondEnergy(b.bond)!}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Reactants → separate atoms (up by the bonds broken) → products (down by the bonds formed). */
function EnergyDiagram({ broken, formed, label }: { broken: number; formed: number; label: string }) {
  const top = Math.max(broken, broken - formed, 0);
  const bottom = Math.min(0, broken - formed);
  const y = (e: number) => 30 + ((top - e) / (top - bottom || 1)) * 200;
  const level = (x: number, e: number, text: string) => (
    <g>
      <line x1={x} x2={x + 110} y1={y(e)} y2={y(e)} stroke="var(--text)" strokeWidth={3} />
      <text x={x + 55} y={y(e) - 8} textAnchor="middle" fontSize={12} fill="var(--text)">{text}</text>
    </g>
  );
  const arrow = (x: number, from: number, to: number, text: string) => (
    <g>
      <line x1={x} x2={x} y1={y(from)} y2={y(to)} stroke="var(--primary)" strokeWidth={2} />
      <path d={`M${x - 5} ${y(to) + (to > from ? 9 : -9)} L${x} ${y(to)} L${x + 5} ${y(to) + (to > from ? 9 : -9)}`} fill="none" stroke="var(--primary)" strokeWidth={2} />
      <text x={x + 8} y={(y(from) + y(to)) / 2} fontSize={12} fill="var(--text)" className="cie-num">{text}</text>
    </g>
  );
  return (
    <svg viewBox="0 0 560 260" role="img" aria-label={label} className="block h-auto w-full">
      {level(20, 0, 'สารตั้งต้น')}
      {level(225, broken, 'อะตอมที่แยกกัน')}
      {level(430, broken - formed, 'ผลิตภัณฑ์')}
      {arrow(165, 0, broken, `+${broken}`)}
      {arrow(395, broken, broken - formed, `−${formed}`)}
      <line x1={130} x2={430} y1={y(0)} y2={y(0)} stroke="var(--border-strong)" strokeDasharray="5 4" />
      <text x={280} y={252} textAnchor="middle" fontSize={13} fill="var(--text)" className="cie-num">
        ΔH ≈ {broken - formed} kJ/mol
      </text>
    </svg>
  );
}

export default function BondEnergy() {
  const meta = getSimulator('bond-energy')!;
  const [id, setId] = useState(REACTIONS[0]!.id);
  const r = REACTIONS.find((x) => x.id === id)!;
  const e = reactionEnergy(r);
  const summary = reactionSummary(r);
  const v = e.ok ? e.value : { deltaH: 0, broken: 0, formed: 0 };

  const readouts: Readout[] = [
    { label: 'พลังงานที่ใช้สลายพันธะ', value: `+${v.broken}`, unit: 'kJ/mol' },
    { label: 'พลังงานที่คายเมื่อเกิดพันธะ', value: `−${v.formed}`, unit: 'kJ/mol' },
    { label: 'ΔH (ประมาณ)', value: String(v.deltaH), unit: 'kJ/mol', highlight: true },
    { label: 'ปฏิกิริยา', value: v.deltaH < 0 ? 'คายพลังงาน' : 'ดูดพลังงาน' },
  ];

  return (
    <SimulatorShell
      meta={meta}
      summary={summary}
      readouts={readouts}
      presets={PRESETS}
      activePreset={id}
      onPreset={setId}
      equations={['ΔH ≈ Σ(พลังงานพันธะที่สลาย) − Σ(พลังงานพันธะที่เกิด)', 'ค่าพลังงานพันธะเป็นค่าเฉลี่ยในสถานะแก๊ส ผลจึงเป็นค่าประมาณ', 'ตารางพลังงานพันธะ: Moore, Zhou & Garand (LibreTexts)']}
    >
      <p className="text-[1.05rem] font-medium">{r.equation}</p>
      <EnergyDiagram broken={v.broken} formed={v.formed} label={summary} />
      <div className="grid gap-4 sm:grid-cols-2">
        <BondTable title="พันธะที่สลาย (สารตั้งต้น)" list={r.broken} />
        <BondTable title="พันธะที่เกิด (ผลิตภัณฑ์)" list={r.formed} />
      </div>
    </SimulatorShell>
  );
}
