'use client';

import { useId, useState } from 'react';
import { parseEquation } from '@/lib/chemistry-engine/equation/parse';
import { SERIES_STYLES } from '@/lib/simulators/plot';
import { prettySpecies } from '@/lib/simulators/equation-balancer';
import { REACTIONS, UNIT_TH, limitingState, particleCounts, type AmountInput, type AmountUnit } from '@/lib/simulators/limiting-reagent';
import { getSimulator } from '@/lib/simulators/registry';
import type { Preset, Readout } from '@/lib/simulators/types';
import { SimulatorShell } from '../SimulatorShell';

const PRESETS: Preset[] = REACTIONS.map((r) => ({ id: r.id, label: r.label, values: {} }));
const INPUT = 'cie-num min-h-11 w-full min-w-0 rounded-sm border border-line-strong bg-surface px-3';
const UNITS = Object.keys(UNIT_TH) as AmountUnit[];
type Shape = 'circle' | 'square' | 'triangle' | 'diamond';
const SHAPES: Shape[] = ['circle', 'square', 'triangle', 'diamond'];
const fmt = (x: number) => String(Number(x.toPrecision(4)));

interface Row {
  unit: AmountUnit;
  value: string;
  volume: string;
}
const toRows = (inputs: readonly AmountInput[]): Row[] => inputs.map((i) => ({ unit: i.unit, value: String(i.value), volume: i.volumeMl === undefined ? '' : String(i.volumeMl) }));

function Mark({ shape, x, y, color }: { shape: Shape; x: number; y: number; color: string }) {
  if (shape === 'circle') return <circle cx={x} cy={y} r={6} fill={color} />;
  if (shape === 'square') return <rect x={x - 5.5} y={y - 5.5} width={11} height={11} fill={color} />;
  if (shape === 'triangle') return <path d={`M${x} ${y - 7} L${x + 7} ${y + 6} L${x - 7} ${y + 6} Z`} fill={color} />;
  return <path d={`M${x} ${y - 7} L${x + 7} ${y} L${x} ${y + 7} L${x - 7} ${y} Z`} fill={color} />;
}

/** One panel of particles: each kind in its own block of rows, 10 per row. */
function Panel({ title, groups, label }: { title: string; groups: { name: string; count: number; kind: number }[]; label: string }) {
  const heights = groups.map((g) => 22 + Math.max(1, Math.ceil(g.count / 10)) * 18);
  const blocks = groups.map((g, i) => ({ ...g, top: 40 + heights.slice(0, i).reduce((a, h) => a + h, 0) }));
  const height = Math.max(40 + heights.reduce((a, h) => a + h, 0) + 6, 80);
  return (
    <svg viewBox={`0 0 250 ${height}`} role="img" aria-label={label} className="block h-auto w-full">
      <text x={125} y={20} textAnchor="middle" fontSize={15} fontWeight={600} fill="var(--text)">
        {title}
      </text>
      {blocks.map((b) => (
        <g key={b.name}>
          <text x={8} y={b.top + 10} fontSize={13} fill="var(--text)">
            {b.name} · {b.count}
          </text>
          {Array.from({ length: b.count }, (_, i) => (
            <Mark key={i} shape={SHAPES[b.kind % SHAPES.length]!} x={16 + (i % 10) * 22} y={b.top + 26 + Math.floor(i / 10) * 18} color={SERIES_STYLES[b.kind % SERIES_STYLES.length]!.color} />
          ))}
        </g>
      ))}
    </svg>
  );
}

export default function LimitingReagent() {
  const meta = getSimulator('limiting-reagent')!;
  const first = REACTIONS[0]!;
  const [preset, setPreset] = useState<string | null>(first.id);
  const [equation, setEquation] = useState(first.equation);
  const [rows, setRows] = useState<Row[]>(toRows(first.inputs));
  const [productIndex, setProductIndex] = useState(first.productIndex);
  const [actual, setActual] = useState('');
  const eqId = useId();
  const actualId = useId();

  // One input row per reactant of the typed equation (rows the learner has not filled default to 1 mol).
  const parsed = parseEquation(equation);
  const shown: Row[] = parsed.ok ? parsed.reactants.map((_, i) => rows[i] ?? { unit: 'mol', value: '1', volume: '' }) : rows;
  const inputs: AmountInput[] = shown.map((r) => ({ unit: r.unit, value: Number(r.value), ...(r.unit === 'solution' ? { volumeMl: Number(r.volume) } : {}) }));
  const s = limitingState({ equation, inputs, productIndex, ...(actual.trim() ? { actualMass: Number(actual) } : {}) });
  const touched = () => setPreset(null);
  /** The chosen product, kept in range when a typed equation has fewer products. */
  const pi = s.ok && productIndex < s.products.length ? productIndex : 0;


  let readouts: Readout[] = [{ label: 'ผล', value: 'ยังคำนวณไม่ได้' }];
  let picture = null;
  if (s.ok) {
    const lim = s.reactants[s.result.limitingIndex]!;
    readouts = [
      { label: 'สารกำหนดปริมาณ', value: s.result.exact ? 'ไม่มี (พอดีกัน)' : prettySpecies(lim.formula), highlight: true },
      {
        label: `ผลได้ทางทฤษฎีของ ${prettySpecies(s.products[pi]!.formula)}`,
        value: Number.isFinite(s.theoreticalMass[pi]!) ? fmt(s.theoreticalMass[pi]!) : '–',
        unit: Number.isFinite(s.theoreticalMass[pi]!) ? 'g' : undefined,
      },
      { label: 'จำนวนโมลที่เกิด', value: fmt(s.result.productMol[pi]!), unit: 'mol' },
      ...(s.percent ? [{ label: 'ผลได้ร้อยละ', value: s.percent.ok ? s.percent.value.toFixed(1) : 'เป็นไปไม่ได้', unit: s.percent.ok ? '%' : undefined }] : []),
    ];
    const nR = s.reactants.length;
    const all = [...s.molIn, ...s.result.productMol, ...s.result.excessMol];
    const { counts, noteTh } = particleCounts(all);
    const before = s.reactants.map((r, i) => ({ name: prettySpecies(r.formula), count: counts[i]!, kind: i }));
    const after = [
      ...s.products.map((p, i) => ({ name: prettySpecies(p.formula), count: counts[nR + i]!, kind: nR + i })),
      ...s.reactants.map((r, i) => ({ name: `${prettySpecies(r.formula)} ที่เหลือ`, count: counts[nR + s.products.length + i]!, kind: i })).filter((g) => g.count > 0),
    ];
    picture = (
      <>
        <div className="grid gap-4 sm:grid-cols-2">
          <Panel title="ก่อนทำปฏิกิริยา" groups={before} label={`ก่อนทำปฏิกิริยา: ${before.map((g) => `${g.name} ${g.count} อนุภาค`).join(', ')}`} />
          <Panel title="หลังทำปฏิกิริยา" groups={after} label={`หลังทำปฏิกิริยา: ${after.map((g) => `${g.name} ${g.count} อนุภาค`).join(', ')}`} />
        </div>
        <p className="text-[0.85rem] text-muted">{noteTh ?? 'อนุภาคแต่ละจุดแทน 1 mol'} · แต่ละสารมีสีและรูปร่างต่างกัน</p>
      </>
    );
  }

  return (
    <SimulatorShell
      meta={meta}
      summary={s.ok ? s.summary : s.reasonTh}
      readouts={readouts}
      presets={PRESETS}
      activePreset={preset}
      onPreset={(id) => {
        const r = REACTIONS.find((x) => x.id === id)!;
        setPreset(id);
        setEquation(r.equation);
        setRows(toRows(r.inputs));
        setProductIndex(r.productIndex);
        setActual('');
      }}
      equations={[
        'เปลี่ยนปริมาณของสารตั้งต้นทุกตัวเป็นโมล แล้วหารด้วยสัมประสิทธิ์ ตัวที่ได้ค่าน้อยที่สุดคือสารกำหนดปริมาณ',
        'ผลได้ทางทฤษฎีคิดจากสารกำหนดปริมาณตามอัตราส่วนโมลในสมการที่ดุลแล้ว',
        'ผลได้ร้อยละ = ผลได้จริง ÷ ผลได้ทางทฤษฎี × 100',
        'ปริมาตรแก๊สใช้ 22.4 dm³/mol เฉพาะแก๊สที่ STP (0 °C, 1 atm)',
      ]}
    >
      <label htmlFor={eqId} className="grid gap-1 text-[0.95rem] font-medium">
        สมการ (ไม่ต้องดุล เครื่องจะดุลให้)
        <input
          id={eqId}
          value={equation}
          onChange={(e) => {
            touched();
            setEquation(e.target.value);
          }}
          autoCapitalize="none"
          spellCheck={false}
          className={`${INPUT} font-mono`}
        />
      </label>
      {s.ok && (
        <div className="grid gap-3">
          {s.reactants.map((r, i) => {
            const row = shown[i]!;
            const set = (patch: Partial<Row>) => {
              touched();
              setRows(shown.map((x, k) => (k === i ? { ...x, ...patch } : x)));
            };
            return (
              <fieldset key={i} className="grid gap-2 rounded-md border border-line p-3 sm:grid-cols-3">
                <legend className="px-1 text-[0.9rem] font-semibold">{prettySpecies(r.formula)}</legend>
                <label className="grid gap-1 text-[0.85rem] text-muted">
                  บอกปริมาณเป็น
                  <select value={row.unit} onChange={(e) => set({ unit: e.target.value as AmountUnit })} className={INPUT}>
                    {UNITS.map((u) => (
                      <option key={u} value={u}>
                        {UNIT_TH[u]}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-1 text-[0.85rem] text-muted">
                  {row.unit === 'solution' ? 'ความเข้มข้น (mol/dm³)' : 'ปริมาณ'}
                  <input value={row.value} onChange={(e) => set({ value: e.target.value })} inputMode="decimal" className={INPUT} />
                </label>
                {row.unit === 'solution' && (
                  <label className="grid gap-1 text-[0.85rem] text-muted">
                    ปริมาตร (mL)
                    <input value={row.volume} onChange={(e) => set({ volume: e.target.value })} inputMode="decimal" className={INPUT} />
                  </label>
                )}
              </fieldset>
            );
          })}
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-[0.85rem] text-muted">
              ผลิตภัณฑ์ที่สนใจ
              <select value={pi} onChange={(e) => {
                  touched();
                  setProductIndex(Number(e.target.value));
                }} className={INPUT}>
                {s.products.map((p, i) => (
                  <option key={i} value={i}>
                    {prettySpecies(p.formula)}
                  </option>
                ))}
              </select>
            </label>
            <label htmlFor={actualId} className="grid gap-1 text-[0.85rem] text-muted">
              ผลได้จริงจากการทดลอง (g) ถ้ามี
              <input id={actualId} value={actual} onChange={(e) => setActual(e.target.value)} inputMode="decimal" className={INPUT} />
            </label>
          </div>
        </div>
      )}
      {!s.ok && (
        <p role="status" className="rounded-sm border border-line-strong bg-surface-2 px-3 py-2 text-[0.95rem]">
          {s.reasonTh}
        </p>
      )}
      {s.ok && s.percent && !s.percent.ok && (
        <p role="status" className="rounded-sm border border-line-strong bg-surface-2 px-3 py-2 text-[0.95rem]">
          {s.percent.reasonTh}
        </p>
      )}
      {picture}
    </SimulatorShell>
  );
}
