'use client';

import { useState } from 'react';
import { Slider } from '@/components/ui/Slider';
import { solvePH, type AcidBaseKind } from '@/lib/chemistry-engine/acid-base';
import { WEAK_ELECTROLYTES } from '@/lib/chemistry-engine/data/acid-constants';
import { INDICATORS } from '@/lib/chemistry-engine/data/indicators';
import { prettyFormula } from '@/lib/chemistry-engine/formula/pretty';
import { indicatorColor, ph2, sci } from '@/lib/simulators/acid-base';
import { getSimulator } from '@/lib/simulators/registry';
import type { Preset, Readout } from '@/lib/simulators/types';
import { ChoiceGroup } from '../Controls';
import { SimulatorShell } from '../SimulatorShell';

type Choice = 'HCl' | 'NaOH' | string;
const STRONG: { id: Choice; label: string; kind: AcidBaseKind }[] = [
  { id: 'HCl', label: 'HCl (กรดแก่)', kind: 'strong-acid' },
  { id: 'NaOH', label: 'NaOH (เบสแก่)', kind: 'strong-base' },
];
const OPTIONS = [
  ...STRONG.map((s) => ({ id: s.id, label: s.label })),
  ...WEAK_ELECTROLYTES.map((w) => ({ id: w.id, label: `${prettyFormula(w.formula)} ${w.nameTh} (${w.kind === 'weak-acid' ? 'กรดอ่อน' : 'เบสอ่อน'})` })),
];
/** Universal indicator bands (Wikipedia "Universal indicator", D-024): ≤ 3 red, 4–6 orange/yellow, 7 green, 8–10 blue, ≥ 11 indigo/violet. */
const at = (pH: number) => `${((pH / 14) * 100).toFixed(1)}%`;
const UNIVERSAL_GRADIENT = `linear-gradient(to right, #d1352b ${at(0)}, #d1352b ${at(3)}, #f08a24 ${at(4)}, #f2c230 ${at(6)}, #3a9b45 ${at(7)}, #2f6fd0 ${at(8)}, #2f6fd0 ${at(10)}, #4b3a9b ${at(11)}, #7a3a9b ${at(14)})`;

const PRESETS: Preset[] = [
  { id: 'strong-0.01', label: 'HCl 0.010 mol/dm³', values: {} },
  { id: 'dilute', label: 'HCl เจือจางมาก (10⁻⁸)', description: 'น้ำแตกตัวด้วย จึงไม่ได้ pH 8', values: {} },
  ...(WEAK_ELECTROLYTES[0] ? [{ id: 'weak-0.1', label: `${prettyFormula(WEAK_ELECTROLYTES[0].formula)} 0.10 mol/dm³`, values: {} }] : []),
];

export default function PhIndicator() {
  const meta = getSimulator('ph-indicator')!;
  const [choice, setChoice] = useState<Choice>('HCl');
  const [logC, setLogC] = useState(-2);
  const [preset, setPreset] = useState<string | null>('strong-0.01');
  const strong = STRONG.find((s) => s.id === choice);
  const weak = WEAK_ELECTROLYTES.find((w) => w.id === choice);
  const kind: AcidBaseKind = strong ? strong.kind : weak!.kind;
  const c = 10 ** logC;
  const r = solvePH([{ kind, c, ...(weak ? { K: weak.K } : {}) }]);
  const name = strong ? strong.id : prettyFormula(weak!.formula);

  const summary = r.ok
    ? `${name} ${sci(c)} mol/dm³: pH ${ph2(r.value.pH)} · [H₃O⁺] ${sci(r.value.h)} · [OH⁻] ${sci(r.value.oh)} mol/dm³ · แตกตัว ${sci(r.value.percentIonization!)}%`
    : r.reasonTh;

  const readouts: Readout[] = r.ok
    ? [
        { label: 'pH', value: ph2(r.value.pH), highlight: true },
        { label: 'pOH', value: ph2(14 - r.value.pH) },
        { label: '[H₃O⁺]', value: sci(r.value.h), unit: 'mol/dm³' },
        { label: '[OH⁻]', value: sci(r.value.oh), unit: 'mol/dm³' },
        { label: 'ร้อยละการแตกตัว', value: sci(r.value.percentIonization!), unit: '%' },
        ...(r.value.approxPH !== undefined
          ? [{ label: `pH จากสูตรประมาณ √(${kind === 'weak-acid' ? 'Ka' : 'Kb'}·C)`, value: ph2(r.value.approxPH), hint: r.value.approxValid ? 'ใช้ได้: แตกตัวไม่เกิน 5%' : 'ใช้ไม่ได้: แตกตัวเกิน 5% ต้องคิดแบบไม่ประมาณ' }]
          : []),
      ]
    : [{ label: 'ผล', value: 'คำนวณไม่ได้' }];

  const pickPreset = (id: string) => {
    setPreset(id);
    if (id === 'strong-0.01') {
      setChoice('HCl');
      setLogC(-2);
    } else if (id === 'dilute') {
      setChoice('HCl');
      setLogC(-8);
    } else if (id === 'weak-0.1' && WEAK_ELECTROLYTES[0]) {
      setChoice(WEAK_ELECTROLYTES[0].id);
      setLogC(-1);
    }
  };

  return (
    <SimulatorShell
      meta={meta}
      summary={summary}
      readouts={readouts}
      presets={PRESETS}
      activePreset={preset}
      onPreset={pickPreset}
      equations={[
        'pH = −log[H₃O⁺] · pOH = −log[OH⁻] · pH + pOH = 14 ที่ 25 °C (Kw = 1.0 × 10⁻¹⁴)',
        'ร้อยละการแตกตัว = (ความเข้มข้นที่แตกตัว ÷ ความเข้มข้นเริ่มต้น) × 100',
        'เครื่องนี้คิดการแตกตัวของน้ำด้วยเสมอ จึงไม่มีกรดที่ให้ pH มากกว่า 7',
        'กรดหลายโปรตอนคิดเฉพาะการแตกตัวขั้นแรก',
      ]}
      extraControls={
        <div className="grid gap-4">
          <ChoiceGroup legend="สาร" value={choice} options={OPTIONS} onChange={(v) => {
              setPreset(null);
              setChoice(v);
            }} />
          <Slider label="ความเข้มข้น (เลขชี้กำลังของ 10)" value={logC} min={-8} max={0} step={0.1} decimals={1} description={`C = ${sci(c)} mol/dm³`} onChange={(v) => {
              setPreset(null);
              setLogC(v);
            }} />
        </div>
      }
    >
      {weak?.polyprotic && (
        <p className="rounded-sm border border-line-strong bg-surface-2 px-3 py-2 text-[0.92rem]">กรดนี้ให้โปรตอนได้มากกว่า 1 ตัว เครื่องนี้คิดเฉพาะการแตกตัวขั้นแรก ซึ่งมีผลต่อ pH มากที่สุด</p>
      )}
      {r.ok && (
        <>
          <div aria-hidden className="relative h-8 rounded-sm" style={{ background: UNIVERSAL_GRADIENT }}>
            <span className="absolute top-[-6px] h-[44px] w-[3px] rounded bg-[var(--text)]" style={{ left: `calc(${Math.min(100, Math.max(0, (r.value.pH / 14) * 100))}% - 1.5px)` }} />
          </div>
          <div aria-hidden className="cie-num flex justify-between text-[0.8rem] text-muted">
            {[0, 2, 4, 6, 7, 8, 10, 12, 14].map((n) => (
              <span key={n}>{n}</span>
            ))}
          </div>
          <p className="text-[0.85rem] text-muted">แถบสีตามอินดิเคเตอร์ยูนิเวอร์ซัล: pH 3 หรือต่ำกว่าสีแดง · 4–6 สีส้มหรือเหลือง · 7 สีเขียว · 8–10 สีน้ำเงิน · 11 ขึ้นไปสีคราม หรือม่วง</p>
          {INDICATORS.length > 0 && (
            <ul className="grid gap-2 sm:grid-cols-2" aria-label="สีของอินดิเคเตอร์ที่ pH นี้">
              {INDICATORS.map((ind) => {
                const col = indicatorColor(ind, r.value.pH);
                return (
                  <li key={ind.id} className="flex items-center gap-3 rounded-sm border border-line px-3 py-2">
                    <span aria-hidden className="inline-block size-7 shrink-0 rounded-full border border-line-strong" style={{ background: col.css }} />
                    <span className="text-[0.92rem]">
                      <span className="font-medium">{ind.nameTh}</span> ({ind.low.toFixed(1)}–{ind.high.toFixed(1)}): {col.colorTh}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
      {!r.ok && (
        <p role="status" className="rounded-sm border border-line-strong bg-surface-2 px-3 py-2 text-[0.95rem]">
          {r.reasonTh}
        </p>
      )}
    </SimulatorShell>
  );
}
