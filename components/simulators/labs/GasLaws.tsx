'use client';

import { useRef, useState } from 'react';
import { Slider } from '@/components/ui/Slider';
import type { GasKey, GasState } from '@/lib/chemistry-engine/gas';
import { createBox, stepBox, type Box } from '@/lib/chemistry-engine/particles';
import { CELSIUS_OFFSET, GAS_LAWS, NAME_TH, UNIT, applyChange, gasCurve, gasLaw, gasSummary, initialGas, realGasNote, type GasLawId } from '@/lib/simulators/gas-laws';
import { getSimulator } from '@/lib/simulators/registry';
import type { FrameEnv, Preset, Readout } from '@/lib/simulators/types';
import { ChoiceGroup } from '../Controls';
import { Plot } from '../Plot';
import { SimCanvas } from '../SimCanvas';
import { SimulatorShell } from '../SimulatorShell';

const PRESETS: Preset[] = GAS_LAWS.map((l) => ({ id: l.id, label: l.nameTh, description: l.ruleTh, values: {} }));
const RANGE: Record<GasKey, { min: number; max: number; step: number }> = {
  P: { min: 0.2, max: 5, step: 0.1 },
  V: { min: 1, max: 200, step: 1 },
  n: { min: 0.2, max: 5, step: 0.1 },
  T: { min: 50, max: 1000, step: 5 },
};
/** Particles drawn per mol (capped at the box maximum of 200). */
const PER_MOL = 40;

export default function GasLaws() {
  const meta = getSimulator('gas-laws')!;
  const [law, setLaw] = useState<GasLawId>('boyle');
  const [state, setState] = useState<GasState>(initialGas);
  const boxRef = useRef<{ box: Box; count: number } | null>(null);

  const L = gasLaw(law);
  const curve = gasCurve(state, law);
  const note = realGasNote(state);
  const summary = gasSummary(state, law) + (note ? ` · ${note}` : '');
  const count = Math.min(200, Math.max(1, Math.round(state.n * PER_MOL)));
  const speed = 60 * Math.sqrt(state.T / CELSIUS_OFFSET);
  // The box width is proportional to V, scaled to the largest volume this law can reach with its sliders.
  const vMax = Math.max(
    state.V,
    ...L.inputs.flatMap((k) => [RANGE[k].min, RANGE[k].max].map((v) => applyChange(state, law, k, v).V)),
  );
  const widthFrac = Math.max(0.06, state.V / vMax);

  const draw = ({ ctx, width, height, dt, colors }: FrameEnv) => {
    const pad = 16;
    const boxH = height - 2 * pad;
    const boxW = (width - 2 * pad) * widthFrac;
    if (boxW < 20 || boxH < 20) return; // canvas not measured yet
    // (Re)build the box when the number of particles changes (or it was made before the canvas had a size); keep positions inside when the width changes.
    if (!boxRef.current || boxRef.current.count !== count || boxRef.current.box.height < 20) {
      boxRef.current = { box: createBox({ count, radius: 4, width: boxW, height: boxH, speed, seed: 11 }), count };
    }
    const box = boxRef.current.box;
    if (box.width !== boxW || box.height !== boxH) {
      const sx = boxW / box.width;
      const sy = boxH / box.height;
      for (const p of box.particles) {
        p.x = Math.min(boxW - box.radius, Math.max(box.radius, p.x * sx));
        p.y = Math.min(boxH - box.radius, Math.max(box.radius, p.y * sy));
      }
      box.width = boxW;
      box.height = boxH;
    }
    // Match the speed to the temperature (keeps directions).
    for (const p of box.particles) {
      const v = Math.hypot(p.vx, p.vy) || 1;
      p.vx = (p.vx / v) * speed;
      p.vy = (p.vy / v) * speed;
    }
    if (dt > 0) stepBox(box, dt);

    ctx.strokeStyle = colors.borderStrong;
    ctx.lineWidth = 2;
    ctx.strokeRect(pad, pad, boxW, boxH);
    ctx.fillStyle = colors.primary;
    for (const p of box.particles) {
      ctx.beginPath();
      ctx.arc(pad + p.x, pad + p.y, box.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    // Piston edge on the right of the box.
    ctx.fillStyle = colors.muted;
    ctx.fillRect(pad + boxW, pad, 6, boxH);
  };

  const readouts: Readout[] = (['P', 'V', 'n', 'T'] as GasKey[]).map((k) => ({
    label: `${NAME_TH[k]}${L.locked.includes(k) ? ' (คงที่)' : k === L.dependent ? ' (คำนวณได้)' : ''}`,
    value: k === 'T' ? state[k].toFixed(1) : state[k].toFixed(2),
    unit: UNIT[k],
    highlight: k === L.dependent,
    ...(k === 'T' ? { hint: `${(state.T - CELSIUS_OFFSET).toFixed(1).replace('-', '−')} °C` } : {}),
  }));

  const xs = curve.points.map((p) => p[0]);
  const ys = curve.points.map((p) => p[1]);

  return (
    <SimulatorShell
      meta={meta}
      summary={summary}
      readouts={readouts}
      presets={PRESETS}
      activePreset={law}
      onPreset={(id) => {
        setLaw(id as GasLawId);
        setState(initialGas());
      }}
      equations={[L.ruleTh, 'PV = nRT โดย R = 0.08206 dm³·atm/(mol·K) (คิดจาก R ของ CODATA และ 1 atm = 101 325 Pa)', 'อุณหภูมิต้องใช้หน่วยเคลวิน: K = °C + 273 (ค่าแน่นอนคือ 273.15)', 'อนุภาคในภาพไม่ชนกันเอง และชนผนังแบบยืดหยุ่น ตามแบบจำลองแก๊สอุดมคติ']}
      extraControls={
        <div className="grid gap-4">
          <ChoiceGroup legend="กฎที่ดู" value={law} options={GAS_LAWS.map((l) => ({ id: l.id, label: l.nameTh }))} onChange={(id) => setLaw(id)} />
          {L.inputs.map((k) => (
            <Slider
              key={k}
              label={NAME_TH[k]}
              value={Number(state[k].toFixed(k === 'T' ? 0 : 1))}
              min={RANGE[k].min}
              max={RANGE[k].max}
              step={RANGE[k].step}
              unit={UNIT[k]}
              onChange={(v) => setState((s) => applyChange(s, law, k, v))}
            />
          ))}
          <p className="text-[0.88rem] text-muted">คงที่: {L.locked.length ? L.locked.map((k) => NAME_TH[k]).join(', ') : 'ไม่มี'} · คำนวณ: {NAME_TH[L.dependent]}</p>
        </div>
      }
    >
      <SimCanvas draw={draw} animate label={`ภาชนะแก๊ส ${count} อนุภาค ปริมาตร ${state.V.toFixed(1)} dm³ อุณหภูมิ ${state.T.toFixed(0)} K`} aspect={16 / 8} minHeight={200} />
      {note && (
        <p role="status" className="rounded-sm border border-line-strong bg-surface-2 px-3 py-2 text-[0.92rem]">
          {note}
        </p>
      )}
      <Plot
        title={`${NAME_TH[curve.yKey]} กับ${NAME_TH[curve.xKey]} (${L.nameTh})`}
        desc={summary}
        xLabel={`${NAME_TH[curve.xKey]} (${UNIT[curve.xKey]})`}
        yLabel={`${NAME_TH[curve.yKey]} (${UNIT[curve.yKey]})`}
        xDomain={[Math.min(...xs), Math.max(...xs)]}
        yDomain={[0, Math.max(...ys.filter(Number.isFinite)) * 1.05]}
        series={[
          { id: 'curve', label: L.nameTh, points: curve.points },
          { id: 'now', label: 'สถานะตอนนี้', points: [[state[curve.xKey], state[curve.yKey]]] },
        ]}
      />
    </SimulatorShell>
  );
}
