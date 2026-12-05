'use client';

import { useId, useState } from 'react';
import { Slider } from '@/components/ui/Slider';
import { prettyFormula } from '@/lib/chemistry-engine/formula/pretty';
import { SERIES_STYLES } from '@/lib/simulators/plot';
import { GRAHAM_PAIRS, fronts, grahamState, grahamSummary } from '@/lib/simulators/graham-diffusion';
import { getSimulator } from '@/lib/simulators/registry';
import type { Preset, Readout } from '@/lib/simulators/types';
import { SimulatorShell } from '../SimulatorShell';

const PRESETS: Preset[] = GRAHAM_PAIRS.map((p) => ({ id: p.id, label: p.label, values: {} }));
const INPUT = 'cie-num min-h-11 w-full min-w-0 rounded-sm border border-line-strong bg-surface px-3 font-mono';

export default function GrahamDiffusion() {
  const meta = getSimulator('graham-diffusion')!;
  const [preset, setPreset] = useState<string | null>(GRAHAM_PAIRS[0]!.id);
  const [a, setA] = useState(GRAHAM_PAIRS[0]!.a);
  const [b, setB] = useState(GRAHAM_PAIRS[0]!.b);
  const [length, setLength] = useState(100);
  const [progress, setProgress] = useState(100);
  const aId = useId();
  const bId = useId();

  const s = grahamState(a.trim(), b.trim(), length);
  const summary = s.ok ? grahamSummary(s) : s.reasonTh;
  const readouts: Readout[] = s.ok
    ? [
        { label: `มวลต่อโมลของ ${prettyFormula(s.a)}`, value: s.m1.toFixed(2), unit: 'g/mol' },
        { label: `มวลต่อโมลของ ${prettyFormula(s.b)}`, value: s.m2.toFixed(2), unit: 'g/mol' },
        { label: `อัตราการแพร่ ${prettyFormula(s.a)} : ${prettyFormula(s.b)}`, value: `${s.ratio.toFixed(3)} : 1` },
        { label: `จุดที่พบกัน (จากปลาย ${prettyFormula(s.a)})`, value: s.meetCm.toFixed(1), unit: 'cm', highlight: true },
      ]
    : [{ label: 'ผล', value: 'คำนวณไม่ได้' }];

  let picture = null;
  if (s.ok) {
    const f = fronts(s, progress / 100);
    const W = 420;
    const x0 = 24;
    const span = W - 2 * x0;
    const X = (cm: number) => x0 + (cm / s.lengthCm) * span;
    const met = progress >= 100;
    picture = (
      <svg viewBox={`0 0 ${W} 150`} role="img" aria-label={summary} className="block h-auto w-full">
        <rect x={x0} y={50} width={span} height={36} rx={18} fill="var(--surface-2)" stroke="var(--border-strong)" strokeWidth={2} />
        <rect x={x0} y={52} width={X(f.left) - x0} height={32} rx={16} fill={SERIES_STYLES[0]!.color} opacity={0.45} />
        <rect x={X(f.right)} y={52} width={x0 + span - X(f.right)} height={32} rx={16} fill={SERIES_STYLES[1]!.color} opacity={0.45} />
        {met && (
          <>
            <line x1={X(s.meetCm)} x2={X(s.meetCm)} y1={42} y2={94} stroke="var(--text)" strokeWidth={3} />
            <text x={Math.min(W - 70, Math.max(70, X(s.meetCm)))} y={34} textAnchor="middle" fontSize={17} fontWeight={700} fill="var(--text)" className="cie-num">
              พบกันที่ {s.meetCm.toFixed(1)} cm
            </text>
          </>
        )}
        <text x={x0} y={116} fontSize={17} fill="var(--text)">
          {prettyFormula(s.a)} →
        </text>
        <text x={x0 + span} y={116} textAnchor="end" fontSize={17} fill="var(--text)">
          ← {prettyFormula(s.b)}
        </text>
        <text x={W / 2} y={142} textAnchor="middle" fontSize={15} fill="var(--text)" className="cie-num">
          หลอดยาว {s.lengthCm} cm
        </text>
      </svg>
    );
  }

  return (
    <SimulatorShell
      meta={meta}
      summary={summary}
      readouts={readouts}
      presets={PRESETS}
      activePreset={preset}
      onPreset={(id) => {
        const p = GRAHAM_PAIRS.find((x) => x.id === id)!;
        setPreset(id);
        setA(p.a);
        setB(p.b);
        setProgress(100);
      }}
      equations={['อัตราการแพร่ ∝ 1 ÷ √(มวลต่อโมล)', 'อัตรา₁ ÷ อัตรา₂ = √(M₂ ÷ M₁)', 'แบบจำลองอย่างง่าย: แก๊สแต่ละชนิดเคลื่อนที่ด้วยอัตราคงที่ตามกฎของเกรแฮม']}
      extraControls={
        <div className="grid gap-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label htmlFor={aId} className="grid gap-1 text-[0.9rem] font-medium">
              แก๊สปลายซ้าย
              <input id={aId} value={a} onChange={(e) => {
                  setPreset(null);
                  setA(e.target.value);
                }} autoCapitalize="none" spellCheck={false} className={INPUT} />
            </label>
            <label htmlFor={bId} className="grid gap-1 text-[0.9rem] font-medium">
              แก๊สปลายขวา
              <input id={bId} value={b} onChange={(e) => {
                  setPreset(null);
                  setB(e.target.value);
                }} autoCapitalize="none" spellCheck={false} className={INPUT} />
            </label>
          </div>
          <Slider label="ความยาวหลอด" value={length} min={20} max={200} step={5} unit="cm" onChange={setLength} />
          <Slider label="เวลาที่ผ่านไป (จนพบกัน = 100%)" value={progress} min={0} max={100} step={5} unit="%" onChange={setProgress} />
        </div>
      }
    >
      {picture}
      {!s.ok && (
        <p role="status" className="rounded-sm border border-line-strong bg-surface-2 px-3 py-2 text-[0.95rem]">
          {s.reasonTh}
        </p>
      )}
    </SimulatorShell>
  );
}
