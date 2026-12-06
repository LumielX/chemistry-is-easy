'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Slider } from '@/components/ui/Slider';
import { METAL_HYDROXIDES, REAGENTS, SCENARIOS, type ReagentId } from '@/lib/chemistry-engine/data/treatment-scenarios';
import { criteriaTh, evaluate, neutralizerDose, precipitantDose, type Action } from '@/lib/chemistry-engine/treatment';
import { DESIGN_STEPS, massMax, reportLines, scenarioById } from '@/lib/simulators/treatment-plant';
import { getSimulator } from '@/lib/simulators/registry';
import type { Preset, Readout } from '@/lib/simulators/types';
import { ChoiceGroup } from '../Controls';
import { SimulatorShell } from '../SimulatorShell';

const PRESETS: Preset[] = SCENARIOS.map((s) => ({ id: s.id, label: s.titleTh, values: {} }));
const g = (x: number) => x.toLocaleString('en-US', { maximumFractionDigits: 0 });
const baht = (x: number) => x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const mg = (x: number) => (x >= 0.01 ? x.toLocaleString('en-US', { maximumFractionDigits: 2 }) : x.toExponential(1));

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <li className="grid gap-2 rounded-sm border border-line p-3">
      <p className="text-[0.95rem] font-semibold">
        ขั้นที่ {n} {title}
      </p>
      {children}
    </li>
  );
}

export default function TreatmentPlant() {
  const meta = getSimulator('treatment-plant')!;
  const [scenarioId, setScenarioId] = useState(SCENARIOS[0]!.id);
  const [reagentId, setReagentId] = useState<ReagentId>('NaOH');
  const [targetPH, setTargetPH] = useState(7);
  const [massG, setMassG] = useState(0);
  const [actions, setActions] = useState<Action[]>([]);
  const s = scenarioById(scenarioId);
  const reagent = REAGENTS.find((r) => r.id === reagentId)!;
  const dose = neutralizerDose(s, reagentId, targetPH);
  const stoich = precipitantDose(s, reagentId);
  const e = evaluate(s, actions);
  const max = massMax(s, reagentId);

  const reset = (id: string) => {
    setScenarioId(id);
    setActions([]);
    setMassG(0);
  };

  const summary = e.state
    ? `${s.titleTh}: pH ${e.state.pH.toFixed(2)} ${e.passes ? 'ผ่านเกณฑ์ทุกข้อ' : `ไม่ผ่าน ${e.failsTh.length} ข้อ`} ค่าใช้จ่าย ${baht(e.totalCost)} บาท (ค่าสมมุติในโจทย์)`
    : e.failsTh.join(' ');
  const readouts: Readout[] = [
    { label: 'pH ในถัง', value: e.state ? e.state.pH.toFixed(2) : '–', highlight: true },
    ...s.metals.map((m) => ({
      label: `${METAL_HYDROXIDES.find((x) => x.id === m.id)!.ionTh} ที่เหลือ`,
      value: e.state ? mg(e.state.remainingMgPerL[m.id] ?? 0) : '–',
      unit: 'mg/L',
      hint: `เกณฑ์ไม่เกิน ${s.limits[m.id]} mg/L (ค่าสมมุติในโจทย์)`,
    })),
    { label: 'ผลการทดสอบ', value: e.passes ? 'ผ่าน' : 'ไม่ผ่าน' },
    { label: 'ค่าใช้จ่าย (ราคาสมมุติ)', value: baht(e.totalCost), unit: 'บาท' },
  ];

  return (
    <SimulatorShell
      meta={meta}
      summary={summary}
      readouts={readouts}
      presets={PRESETS}
      activePreset={scenarioId}
      onPreset={reset}
      equations={[
        'H⁺ + OH⁻ → H₂O (การสะเทิน)',
        'Mⁿ⁺ + n OH⁻ → M(OH)ₙ(s) (การตกตะกอน)',
        'mol ของเบส = mol OH⁻ ที่ต้องใช้ ÷ จำนวน OH⁻ ต่อสูตร (NaOH 1, Ca(OH)₂ 2)',
        'โจทย์ เกณฑ์ และราคาเป็นค่าสมมุติในโจทย์ ไม่ใช่มาตรฐานน้ำทิ้งตามกฎหมาย',
      ]}
      extraControls={
        <div className="grid gap-4">
          <ChoiceGroup<ReagentId> legend="เบสที่ใช้" value={reagentId} options={REAGENTS.map((r) => ({ id: r.id, label: r.formula === 'NaOH' ? 'NaOH' : 'Ca(OH)₂' }))} onChange={(id) => {
              setReagentId(id);
              setMassG((m) => Math.min(m, massMax(s, id)));
            }} />
          <Slider label="pH เป้าหมาย (ใช้คำนวณ)" value={targetPH} min={6} max={10} step={0.1} decimals={1} onChange={setTargetPH} />
          <Slider label={`มวล ${reagent.formula === 'NaOH' ? 'NaOH' : 'Ca(OH)₂'} ที่จะเติม`} value={Math.min(massG, max)} min={0} max={max} step={1} unit="g" onChange={setMassG} />
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" disabled={!dose.ok} onClick={() => dose.ok && setMassG(dose.value.massG)}>
              ใช้มวลที่คำนวณ
            </Button>
            <Button size="sm" disabled={massG <= 0} onClick={() => setActions((a) => [...a, { reagentId, massG }])}>
              เติมลงถัง
            </Button>
            <Button variant="outline" size="sm" disabled={actions.length === 0} onClick={() => setActions([])}>
              เริ่มใหม่
            </Button>
          </div>
        </div>
      }
    >
      <ol className="grid gap-3">
        <Step n={1} title={DESIGN_STEPS[0]!.title}>
          <p className="text-[0.95rem]">{s.problemTh}</p>
          <p className="text-[0.92rem] text-muted">
            น้ำเสีย {g(s.volumeL)} L · กรดแก่ {s.acidMolPerL} mol/L · {s.metals.map((m) => `${METAL_HYDROXIDES.find((x) => x.id === m.id)!.ionTh} ${m.mgPerL} mg/L`).join(' · ')} (ค่าสมมุติในโจทย์)
          </p>
          <ul className="list-disc pl-5 text-[0.92rem]">
            {criteriaTh(s).map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </Step>
        <Step n={2} title={DESIGN_STEPS[1]!.title}>
          <p className="text-[0.92rem]">{DESIGN_STEPS[1]!.doTh} ไฮดรอกไซด์ในโจทย์นี้: {s.metals.map((m) => METAL_HYDROXIDES.find((x) => x.id === m.id)!.hydroxide.replace(/\)(\d)/, (_x, d: string) => `)${'₀₁₂₃₄₅₆₇₈₉'[Number(d)]}`)).join(', ')}</p>
        </Step>
        <Step n={3} title={DESIGN_STEPS[2]!.title}>
          <p className="text-[0.92rem]">
            {dose.ok ? `ทำให้น้ำเสียเริ่มต้น (ก่อนเติมสารใด ๆ) มี pH ${targetPH.toFixed(1)} ต้องใช้ ${reagent.formula === 'NaOH' ? 'NaOH' : 'Ca(OH)₂'} ${g(dose.value.massG)} g (${dose.value.mol.toLocaleString('en-US', { maximumFractionDigits: 2 })} mol) ราคา ${baht(dose.value.cost)} บาท` : dose.reasonTh}
          </p>
          <p className="text-[0.92rem] text-muted">ช่วง pH ใกล้ 7 ค่า pH เปลี่ยนเร็วมากเหมือนช่วงชันของกราฟการไทเทรต (บทที่ 10) เติมต่างจากที่คำนวณเพียงเล็กน้อยก็ทำให้ pH ต่างไปมาก</p>
          {stoich.ok && (
            <p className="text-[0.92rem] text-muted">
              ถ้าคิดตามอัตราส่วนโมลอย่างเดียว (บทที่ 6) โลหะต้องใช้เบสอีก {g(stoich.value.massG)} g นอกเหนือจากส่วนที่สะเทินกรด เมื่อเติมพอดีทั้งสองส่วน โลหะยังเหลือรวม {mg(stoich.value.remainingMgPerL)} mg/L
            </p>
          )}
        </Step>
        <Step n={4} title={DESIGN_STEPS[3]!.title}>
          {actions.length ? (
            <ul className="list-disc pl-5 text-[0.92rem]">
              {actions.map((a, i) => (
                <li key={i}>
                  ครั้งที่ {i + 1}: {a.reagentId === 'NaOH' ? 'NaOH' : 'Ca(OH)₂'} {g(a.massG)} g
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[0.92rem] text-muted">ยังไม่ได้เติมสาร ปรับมวลแล้วกดปุ่ม “เติมลงถัง”</p>
          )}
        </Step>
        <Step n={5} title={DESIGN_STEPS[4]!.title}>
          {e.passes ? (
            <p className="text-[0.95rem] font-semibold">ผ่านเกณฑ์ทุกข้อ</p>
          ) : (
            <ul className="list-disc pl-5 text-[0.92rem]">
              {e.failsTh.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          )}
          {e.state && e.state.undissolvedLimeG > 0.5 && <p className="text-[0.92rem]">มี Ca(OH)₂ ไม่ละลายเหลือประมาณ {g(e.state.undissolvedLimeG)} g</p>}
        </Step>
        <Step n={6} title={DESIGN_STEPS[5]!.title}>
          <ul className="list-disc pl-5 text-[0.92rem]">
            {reportLines(s, actions, e.state?.pH ?? null, e.passes, e.totalCost).map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </Step>
      </ol>
    </SimulatorShell>
  );
}
