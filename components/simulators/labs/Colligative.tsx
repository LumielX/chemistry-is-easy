'use client';

import { useState } from 'react';
import { Slider } from '@/components/ui/Slider';
import { SOLUTES } from '@/lib/chemistry-engine/data/solutes';
import { SOLVENTS, solvent as solventById } from '@/lib/chemistry-engine/data/solvents';
import { KB_LABEL, KF_LABEL, colligativeState, colligativeSummary, temp } from '@/lib/simulators/colligative';
import { getSimulator } from '@/lib/simulators/registry';
import type { Preset, Readout } from '@/lib/simulators/types';
import { ChoiceGroup } from '../Controls';
import { SimulatorShell } from '../SimulatorShell';

interface Scenario {
  id: string;
  label: string;
  solvent: string;
  solute: string;
  soluteMass: number;
  solventMass: number;
}

/** Problem values (ค่าในโจทย์). The antifreeze one follows CK-12 §16.13: 400 g ethylene glycol in 500 g water. */
const SCENARIOS: Scenario[] = [
  { id: 'glucose-water', label: 'กลูโคสในน้ำ', solvent: 'water', solute: 'glucose', soluteMass: 9, solventMass: 250 },
  { id: 'antifreeze', label: 'สารกันน้ำแข็งในหม้อน้ำ', solvent: 'water', solute: 'ethylene-glycol', soluteMass: 400, solventMass: 500 },
  { id: 'acetic', label: 'กลูโคสในกรดแอซีติก', solvent: 'acetic-acid', solute: 'glucose', soluteMass: 18, solventMass: 500 },
  { id: 'camphor', label: 'ตัวทำละลายการบูร', solvent: 'camphor', solute: 'glucose', soluteMass: 1.8, solventMass: 100 },
  { id: 'nacl', label: 'เกลือแกงในน้ำ', solvent: 'water', solute: 'nacl', soluteMass: 5.8, solventMass: 500 },
];
const PRESETS: Preset[] = SCENARIOS.map((s) => ({ id: s.id, label: s.label, values: {} }));

/** A vertical scale with the pure solvent (dashed) and the solution (solid) marked, values written beside them. */
function Thermometer({ x, title, pure, solution }: { x: number; title: string; pure: number; solution: number | null }) {
  const span = Math.max(Math.abs((solution ?? pure) - pure), 0.5);
  const lo = Math.min(pure, solution ?? pure) - span * 0.6;
  const hi = Math.max(pure, solution ?? pure) + span * 0.6;
  const y = (t: number) => 250 - ((t - lo) / (hi - lo)) * 200;
  return (
    <g>
      <text x={x + 30} y={24} textAnchor="middle" fontSize={15} fontWeight={600} fill="var(--text)">
        {title}
      </text>
      <rect x={x + 20} y={45} width={20} height={215} rx={10} fill="var(--surface-2)" stroke="var(--border-strong)" strokeWidth={1.5} />
      <circle cx={x + 30} cy={272} r={16} fill="var(--primary)" />
      {solution !== null && <rect x={x + 25} y={y(solution)} width={10} height={272 - y(solution)} fill="var(--primary)" />}
      <line x1={x + 10} x2={x + 50} y1={y(pure)} y2={y(pure)} stroke="var(--text)" strokeWidth={2} strokeDasharray="5 4" />
      <text x={x + 58} y={y(pure) + 5} fontSize={14} fill="var(--text)" className="cie-num">
        {temp(pure)} °C ตัวทำละลาย
      </text>
      {solution !== null && (
        <>
          <line x1={x + 10} x2={x + 50} y1={y(solution)} y2={y(solution)} stroke="var(--text)" strokeWidth={3} />
          <text x={x + 58} y={y(solution) + (solution > pure ? -6 : 18)} fontSize={14} fontWeight={700} fill="var(--text)" className="cie-num">
            {temp(solution)} °C สารละลาย
          </text>
        </>
      )}
    </g>
  );
}

export default function Colligative() {
  const meta = getSimulator('colligative')!;
  const [preset, setPreset] = useState<string | null>(SCENARIOS[0]!.id);
  const [solventId, setSolventId] = useState(SCENARIOS[0]!.solvent);
  const [soluteId, setSoluteId] = useState(SCENARIOS[0]!.solute);
  const [soluteMass, setSoluteMass] = useState(SCENARIOS[0]!.soluteMass);
  const [solventMass, setSolventMass] = useState(SCENARIOS[0]!.solventMass);

  const sv = solventById(solventId);
  const s = colligativeState(solventId, soluteId, soluteMass, solventMass);
  const summary = colligativeSummary(s);
  const bp = s.bp.ok ? s.bp.value : null;
  const fp = s.fp.ok ? s.fp.value : null;
  const edit = <T,>(set: (v: T) => void) => (v: T) => {
    setPreset(null);
    set(v);
  };

  const readouts: Readout[] = [
    { label: 'โมแลลิตี (m)', value: Number.isFinite(s.molality) ? s.molality.toFixed(3) : '–', unit: 'mol/kg', hint: s.molality > 1 ? 'เกิน 1 mol/kg: ผลอาจคลาดจากค่าจริง' : undefined },
    { label: 'จุดเดือดของสารละลาย', value: bp ? temp(bp.newTemperature) : '–', unit: '°C', highlight: !!bp, hint: bp ? `เพิ่มขึ้น ${bp.deltaT.toFixed(3)} °C` : undefined },
    { label: 'จุดเยือกแข็งของสารละลาย', value: fp ? temp(fp.newTemperature) : '–', unit: '°C', highlight: !!fp, hint: fp ? `ลดลง ${fp.deltaT.toFixed(3)} °C` : undefined },
    { label: `${KB_LABEL} / ${KF_LABEL}`, value: `${sv.printed.kb} / ${sv.printed.kf}`, unit: '°C·kg/mol' },
  ];

  return (
    <SimulatorShell
      meta={meta}
      summary={summary}
      readouts={readouts}
      presets={PRESETS}
      activePreset={preset}
      onPreset={(id) => {
        const sc = SCENARIOS.find((x) => x.id === id)!;
        setPreset(id);
        setSolventId(sc.solvent);
        setSoluteId(sc.solute);
        setSoluteMass(sc.soluteMass);
        setSolventMass(sc.solventMass);
      }}
      equations={[
        'โมแลลิตี m = จำนวนโมลของตัวถูกละลาย ÷ มวลของตัวทำละลาย (kg)',
        `ΔTb = Kb × m โดย ${KB_LABEL}`,
        `ΔTf = Kf × m โดย ${KF_LABEL}`,
        'ใช้กับตัวถูกละลายที่ไม่ระเหยและไม่แตกตัวเป็นไอออน และใช้ได้ดีกับสารละลายเจือจาง',
        'ค่าคงที่จาก CK-12 (LibreTexts) ซึ่งเขียน Kf เป็นค่าลบ ที่นี่เขียนเป็นค่าบวกและ ΔTf คือจุดเยือกแข็งที่ลดลง',
        'เตือนเมื่อโมแลลิตีเกิน 1 mol/kg เป็นเกณฑ์ของเครื่องมือนี้เอง',
      ]}
      extraControls={
        <div className="grid gap-4">
          <ChoiceGroup legend="ตัวทำละลาย" value={solventId} options={SOLVENTS.map((x) => ({ id: x.id, label: x.nameTh }))} onChange={edit(setSolventId)} />
          <ChoiceGroup
            legend="ตัวถูกละลาย"
            value={soluteId}
            options={SOLUTES.map((x) => ({ id: x.id, label: x.electrolyte ? `${x.nameTh} (แตกตัวเป็นไอออน)` : x.nameTh }))}
            onChange={edit(setSoluteId)}
          />
          <Slider label="มวลของตัวถูกละลาย" value={soluteMass} min={0.1} max={500} step={0.1} unit="g" onChange={edit(setSoluteMass)} />
          <Slider label="มวลของตัวทำละลาย" value={solventMass} min={10} max={1000} step={10} unit="g" onChange={edit(setSolventMass)} />
        </div>
      }
    >
      {/* One drawing per thermometer: side by side on wide screens, stacked on narrow ones so the labels stay readable. */}
      <div className="grid gap-4 sm:grid-cols-2">
        <svg viewBox="0 0 280 300" role="img" aria-label={bp ? `จุดเดือด: ตัวทำละลาย ${temp(sv.boilingPoint)} °C สารละลาย ${temp(bp.newTemperature)} °C` : `จุดเดือดของตัวทำละลาย ${temp(sv.boilingPoint)} °C`} className="mx-auto block h-auto w-full max-w-[320px]">
          <Thermometer x={10} title="จุดเดือด" pure={sv.boilingPoint} solution={bp?.newTemperature ?? null} />
        </svg>
        <svg viewBox="0 0 280 300" role="img" aria-label={fp ? `จุดเยือกแข็ง: ตัวทำละลาย ${temp(sv.freezingPoint)} °C สารละลาย ${temp(fp.newTemperature)} °C` : `จุดเยือกแข็งของตัวทำละลาย ${temp(sv.freezingPoint)} °C`} className="mx-auto block h-auto w-full max-w-[320px]">
          <Thermometer x={10} title="จุดเยือกแข็ง" pure={sv.freezingPoint} solution={fp?.newTemperature ?? null} />
        </svg>
      </div>
      <p className="text-center text-[0.85rem] text-muted">เส้นประ = ตัวทำละลายบริสุทธิ์ · เส้นทึบ = สารละลาย</p>
      {(!s.bp.ok || !s.fp.ok) && (
        <p role="status" className="rounded-sm border border-line-strong bg-surface-2 px-3 py-2 text-[0.92rem]">
          {!s.bp.ok ? s.bp.reasonTh : !s.fp.ok ? s.fp.reasonTh : ''}
        </p>
      )}
    </SimulatorShell>
  );
}
