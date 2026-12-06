'use client';

import { useId, useState } from 'react';
import { Slider } from '@/components/ui/Slider';
import { MONOMERS } from '@/lib/chemistry-engine/data/monomers';
import { prettyFormula } from '@/lib/chemistry-engine/formula/pretty';
import { polymerize } from '@/lib/chemistry-engine/polymer';
import { NONE, POLYMER_PRESETS, STRUCTURE_NOTES, equationText, monomerById, pretty, repeatUnitText, type Structure } from '@/lib/simulators/polymerization';
import { getSimulator } from '@/lib/simulators/registry';
import type { Preset, Readout } from '@/lib/simulators/types';
import { ChoiceGroup } from '../Controls';
import { SimulatorShell } from '../SimulatorShell';

const PRESETS: Preset[] = POLYMER_PRESETS.map((p) => ({ id: p.id, label: p.label, values: {} }));
const SELECT = 'min-h-11 rounded-sm border border-line-strong bg-surface px-2';
/** Range of n on the slider (the engine accepts up to MAX_N). */
const N_MIN = 10;
const N_MAX = 10_000;
const fmt = (x: number, d = 0) => x.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

/** Chain picture: the first few repeat units as beads, small molecules leaving above each new link. */
function Chain({ two, condensation, lost }: { two: boolean; condensation: boolean; lost: string | null }) {
  const beads = 5;
  const W = 74;
  const y = 92;
  return (
    <svg viewBox={`0 0 ${beads * W + 60} 125`} role="img" aria-label={`สายพอลิเมอร์ ${beads} หน่วยแรก${lost ? ` และ ${lost} ที่หลุดออกที่พันธะใหม่แต่ละพันธะ` : ''}`} className="mx-auto block h-auto w-full max-w-xl">
      <line x1={10} y1={y} x2={beads * W + 50} y2={y} stroke="var(--text)" strokeWidth={3} strokeDasharray="0" />
      <text x={0} y={y + 7} fontSize={22} fill="var(--text-muted)">
        …
      </text>
      <text x={beads * W + 44} y={y + 6} fontSize={20} fill="var(--text-muted)">
        …
      </text>
      {Array.from({ length: beads }, (_, i) => {
        const x = 40 + i * W;
        const isB = two && i % 2 === 1;
        return (
          <g key={i}>
            {condensation && lost && i > 0 && (
              <text x={x - W / 2} y={y - 40} textAnchor="middle" fontSize={19} fontWeight={600} fill="var(--accent)">
                {lost}
              </text>
            )}
            {isB ? <rect x={x - 19} y={y - 19} width={38} height={38} rx={7} fill="var(--surface-2)" stroke="var(--text)" strokeWidth={2} /> : <circle cx={x} cy={y} r={20} fill="var(--surface)" stroke="var(--text)" strokeWidth={2} />}
            <text x={x} y={y + 7} textAnchor="middle" fontSize={19} fontWeight={700} fill="var(--text)">
              {isB ? 'B' : 'A'}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/** Schematic of a linear, branched or network structure. */
function StructurePicture({ s }: { s: Structure }) {
  const chains = [30, 70, 110];
  return (
    <svg viewBox="0 0 320 140" role="img" aria-label={`โครงสร้าง${STRUCTURE_NOTES[s].label}`} className="mx-auto block h-auto w-full max-w-sm">
      {chains.map((cy) => (
        <path key={cy} d={`M10 ${cy} q 25 -12 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0`} fill="none" stroke="var(--text)" strokeWidth={2.5} />
      ))}
      {s === 'branched' &&
        chains.flatMap((cy) => [70, 170, 250].map((x) => <line key={`${cy}-${x}`} x1={x} y1={cy} x2={x + 18} y2={cy + 16} stroke="var(--text)" strokeWidth={2.5} />))}
      {s === 'network' &&
        [60, 140, 220, 290].flatMap((x, i) => [
          <line key={`a${x}`} x1={x} y1={30} x2={x} y2={70} stroke="var(--text)" strokeWidth={2.5} strokeDasharray={i % 2 ? '0' : '5 3'} />,
          <line key={`b${x}`} x1={x + 20} y1={70} x2={x + 20} y2={110} stroke="var(--text)" strokeWidth={2.5} strokeDasharray={i % 2 ? '5 3' : '0'} />,
        ])}
    </svg>
  );
}

export default function Polymerization() {
  const meta = getSimulator('polymerization')!;
  const [preset, setPreset] = useState<string | null>(POLYMER_PRESETS[0]!.id);
  const [pick, setPick] = useState<[string, string]>(POLYMER_PRESETS[0]!.monomers);
  const [n, setN] = useState(1000);
  const [structure, setStructure] = useState<Structure>('linear');
  const headingId = useId();
  const ids = [...new Set(pick.filter((m) => m !== NONE))];
  const r = polymerize(ids, n);
  const v = r.ok ? r.value : null;
  const lost = v?.byproduct === 'H2O' ? 'H₂O' : v?.byproduct === 'HCl' ? 'HCl' : null;

  const summary = v
    ? `${v.nameEn ?? 'พอลิเมอร์'} แบบ${v.type === 'addition' ? 'เติม' : 'ควบแน่น'} หน่วยซ้ำ ${prettyFormula(v.repeatUnitFormula)} n = ${fmt(n)}${lost ? ` เสีย ${lost} ${fmt(v.byproductCount)} โมเลกุล` : ' ไม่มีโมเลกุลเล็กหลุดออก'} · โครงสร้าง${STRUCTURE_NOTES[structure].label}`
    : `${r.ok ? '' : r.reasonTh} · โครงสร้าง${STRUCTURE_NOTES[structure].label}`;
  const readouts: Readout[] = v
    ? [
        { label: 'ประเภท', value: v.type === 'addition' ? 'พอลิเมอร์แบบเติม' : `พอลิเมอร์แบบควบแน่น (${v.link === 'amide' ? 'พอลิเอไมด์' : 'พอลิเอสเตอร์'})`, highlight: true },
        { label: 'ชื่อ', value: v.nameEn ?? 'ไม่มีชื่อเฉพาะในแหล่งที่ใช้' },
        { label: 'สูตรของหน่วยซ้ำ', value: prettyFormula(v.repeatUnitFormula) },
        { label: 'โมเลกุลเล็กที่หลุดออก', value: lost ? `${fmt(v.byproductCount)} โมเลกุล ${lost}` : 'ไม่มี' },
        { label: 'มวลโมเลกุลของสาย (เสริม)', value: fmt(v.molarMass), unit: 'g/mol', hint: `n × ${fmt(v.repeatUnitMass, 2)} ไม่คิดหมู่ปลายสาย` },
      ]
    : [{ label: 'ผล', value: 'ต่อเป็นพอลิเมอร์ไม่ได้' }];

  const choose = (i: 0 | 1, id: string) => {
    setPreset(null);
    setPick((p) => (i === 0 ? [id, p[1]] : [p[0], id]));
  };

  return (
    <SimulatorShell
      meta={meta}
      summary={summary}
      readouts={readouts}
      presets={PRESETS}
      activePreset={preset}
      onPreset={(id) => {
        setPreset(id);
        setPick(POLYMER_PRESETS.find((p) => p.id === id)!.monomers);
      }}
      equations={[
        'แบบเติม: มอนอเมอร์มีพันธะคู่ C=C หน่วยซ้ำมีอะตอมเท่ากับมอนอเมอร์',
        'แบบควบแน่น: หมู่ –COOH (หรือ –COCl) ทำปฏิกิริยากับ –NH₂ หรือ –OH แล้วเสียโมเลกุลเล็ก',
        'นับต่อหน่วยซ้ำโดยไม่คิดหมู่ปลายสาย: มอนอเมอร์สองชนิดเสีย 2 โมเลกุลต่อหน่วยซ้ำ ชนิดเดียวที่มีสองหมู่เสีย 1',
        'มวลโมเลกุลของสาย ≈ n × มวลของหน่วยซ้ำ',
      ]}
      extraControls={
        <div className="grid gap-4">
          {([0, 1] as const).map((i) => (
            <label key={i} className="grid gap-1 text-[0.9rem] font-medium">
              มอนอเมอร์ชนิดที่ {i + 1}
              <select value={pick[i]} onChange={(e) => choose(i, e.target.value)} className={SELECT}>
                {i === 1 && <option value={NONE}>ไม่มี (ใช้ชนิดเดียว)</option>}
                {MONOMERS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nameEn} · {prettyFormula(m.formula)}
                  </option>
                ))}
              </select>
            </label>
          ))}
          <Slider label="จำนวนหน่วยซ้ำ n" value={n} min={N_MIN} max={N_MAX} step={10} description="สายจริงมีหลายพันถึงหลายหมื่นหน่วย" onChange={(x) => setN(x)} />
        </div>
      }
    >
      <div className="grid gap-4">
        {v ? (
          <>
            <p className="text-center text-[1.15rem] font-semibold break-words">{equationText(ids, v)}</p>
            <Chain two={ids.length === 2} condensation={v.type === 'condensation'} lost={lost} />
            <p className="text-[0.92rem] text-muted">
              {ids.length === 2 ? `A = ${monomerById(ids[0]!)!.nameEn} · B = ${monomerById(ids[1]!)!.nameEn}` : `A = หน่วยจาก ${monomerById(ids[0]!)!.nameEn}`} · หน่วยซ้ำ [–{pretty(repeatUnitText(ids, v))}–]
            </p>
            <p className="rounded-sm border border-line px-3 py-2 text-[0.95rem]">{v.reasonTh}</p>
          </>
        ) : (
          <p role="status" className="rounded-sm border border-line-strong bg-surface-2 px-3 py-2 text-[0.95rem]">
            {r.ok ? '' : r.reasonTh}
          </p>
        )}
        <section aria-labelledby={headingId} className="grid gap-3 border-t border-line pt-4">
          <h3 id={headingId} className="text-[1rem] font-semibold">
            โครงสร้างของพอลิเมอร์ (เชิงคุณภาพ)
          </h3>
          <ChoiceGroup<Structure> legend="รูปแบบโครงสร้าง" value={structure} options={(Object.keys(STRUCTURE_NOTES) as Structure[]).map((s) => ({ id: s, label: STRUCTURE_NOTES[s].label }))} onChange={setStructure} />
          <StructurePicture s={structure} />
          <p className="text-[0.95rem]">{STRUCTURE_NOTES[structure].textTh}</p>
        </section>
      </div>
    </SimulatorShell>
  );
}
