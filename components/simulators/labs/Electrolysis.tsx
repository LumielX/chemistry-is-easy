'use client';

import { useState } from 'react';
import { ELECTROLYSIS_SETUPS } from '@/lib/chemistry-engine/data/electrolysis-setups';
import { getSimulator } from '@/lib/simulators/registry';
import type { Preset, Readout } from '@/lib/simulators/types';
import { SimulatorShell } from '../SimulatorShell';

const PRESETS: Preset[] = ELECTROLYSIS_SETUPS.map((s) => ({ id: s.id, label: s.labelTh, values: {} }));
const KIND_TH = { decomposition: 'การแยกสารด้วยไฟฟ้า', plating: 'การชุบโลหะ', refining: 'การทำโลหะให้บริสุทธิ์' } as const;

export default function Electrolysis() {
  const meta = getSimulator('electrolysis')!;
  const [id, setId] = useState(ELECTROLYSIS_SETUPS[0]!.id);
  const s = ELECTROLYSIS_SETUPS.find((x) => x.id === id)!;

  const summary = `${KIND_TH[s.kind]}: ${s.labelTh} · แคโทด (ขั้วลบ) ${s.cathodeReaction} ได้${s.cathodeProductTh} · แอโนด (ขั้วบวก) ${s.anodeReaction} ได้${s.anodeProductTh}`;
  const readouts: Readout[] = [
    { label: 'สารละลายหรือสารหลอมเหลว', value: s.electrolyteTh },
    { label: 'แคโทด (ขั้วลบ, รีดักชัน)', value: s.cathodeProductTh, hint: s.cathodeReaction, highlight: true },
    { label: 'แอโนด (ขั้วบวก, ออกซิเดชัน)', value: s.anodeProductTh, hint: s.anodeReaction, highlight: true },
  ];

  const W = 440;
  return (
    <SimulatorShell
      meta={meta}
      summary={summary}
      readouts={readouts}
      presets={PRESETS}
      activePreset={id}
      onPreset={setId}
      equations={[
        'เซลล์อิเล็กโทรลิติกใช้ไฟฟ้าทำให้ปฏิกิริยาที่ไม่เกิดเอง (E°cell ติดลบ) เกิดขึ้น',
        'แคโทดต่อกับขั้วลบของแหล่งไฟฟ้า เกิดรีดักชัน · แอโนดต่อกับขั้วบวก เกิดออกซิเดชัน',
        'ไอออนบวกเคลื่อนที่ไปแคโทด ไอออนลบเคลื่อนที่ไปแอโนด',
        'ผลิตภัณฑ์ของแต่ละชุดมาจากแหล่งอ้างอิง เครื่องนี้ไม่ทำนายผลของสารละลายอื่น และไม่คำนวณมวลตามกฎของฟาราเดย์',
      ]}
    >
      <svg viewBox={`0 0 ${W} 290`} role="img" aria-label={summary} className="block h-auto w-full">
        {/* power supply */}
        <rect x={180} y={8} width={80} height={34} rx={4} fill="var(--surface)" stroke="var(--text)" strokeWidth={2} />
        <text x={220} y={31} textAnchor="middle" fontSize={16} fill="var(--text)">
          แหล่งไฟฟ้า
        </text>
        <text x={172} y={30} textAnchor="end" fontSize={18} fontWeight={700} fill="var(--text)">
          −
        </text>
        <text x={268} y={30} fontSize={18} fontWeight={700} fill="var(--text)">
          +
        </text>
        <polyline points="180,25 120,25 120,80" fill="none" stroke="var(--text)" strokeWidth={2} />
        <polyline points="260,25 320,25 320,80" fill="none" stroke="var(--text)" strokeWidth={2} />
        {/* cell */}
        <rect x={70} y={90} width={300} height={130} rx={8} fill="var(--surface-2)" stroke="var(--border-strong)" strokeWidth={2} />
        <rect x={110} y={70} width={20} height={130} fill="var(--strand-structure)" />
        <rect x={310} y={70} width={20} height={130} fill="var(--strand-quantities)" />
        {/* ion movement */}
        <text x={150} y={135} fontSize={18} fill="var(--text)">
          ← {s.toCathode.join(' ')}
        </text>
        <text x={290} y={178} textAnchor="end" fontSize={18} fill="var(--text)">
          {s.toAnode.join(' ')} →
        </text>
        <text x={120} y={244} textAnchor="middle" fontSize={17} fontWeight={600} fill="var(--text)">
          แคโทด (−)
        </text>
        <text x={320} y={244} textAnchor="middle" fontSize={17} fontWeight={600} fill="var(--text)">
          แอโนด (+)
        </text>
        <text x={120} y={268} textAnchor="middle" fontSize={15} fill="var(--text)">
          {s.cathodeTh}
        </text>
        <text x={320} y={268} textAnchor="middle" fontSize={15} fill="var(--text)">
          {s.anodeTh}
        </text>
      </svg>
      <ul className="grid gap-1 text-[0.95rem]">
        <li className="cie-num">
          แคโทด: {s.cathodeReaction} → <span className="font-semibold">{s.cathodeProductTh}</span>
        </li>
        <li className="cie-num">
          แอโนด: {s.anodeReaction} → <span className="font-semibold">{s.anodeProductTh}</span>
        </li>
      </ul>
      <p className="text-[0.95rem]">{s.whyTh}</p>
      {s.supplementTh && <p className="rounded-sm border border-line px-3 py-2 text-[0.9rem]">{s.supplementTh} (ไม่ออกข้อสอบ)</p>}
      <p className="text-[0.85rem] text-muted">
        ที่มา: <a href={s.source.url} className="underline">{s.source.title}</a> ({s.source.publisher}, เข้าถึง {s.source.accessed})
      </p>
    </SimulatorShell>
  );
}
