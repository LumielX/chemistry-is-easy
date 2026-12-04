'use client';

import { useId, useState, type ReactNode } from 'react';
import { CONC_UNIT_TH, type ConcUnit } from '@/lib/chemistry-engine/concentration';
import { prettyFormula } from '@/lib/chemistry-engine/formula/pretty';
import { liquid } from '@/lib/chemistry-engine/data/liquids';
import { convertForLab, dilutionSummary, planDilution, preparePlan, prepareSteps, prepareSummary } from '@/lib/simulators/solution-prep';
import { getSimulator } from '@/lib/simulators/registry';
import type { Preset, Readout } from '@/lib/simulators/types';
import { ChoiceGroup } from '../Controls';
import { SimulatorShell } from '../SimulatorShell';

type Mode = 'prepare' | 'dilute' | 'convert';
type DilKey = 'c1' | 'v1' | 'c2' | 'v2';

const INPUT = 'cie-num min-h-11 w-full min-w-0 rounded-sm border border-line-strong bg-surface px-3';
const sub = prettyFormula;
const fmt = (x: number, d = 4) => String(Number(x.toPrecision(d)));
const UNITS = Object.keys(CONC_UNIT_TH) as ConcUnit[];

/** Solutes offered for conversions: two solids by formula, and ethanol with its sourced density (D-017). */
const CONVERT_SOLUTES = [
  { id: 'nacl', label: 'โซเดียมคลอไรด์ (NaCl)', formula: 'NaCl' },
  { id: 'glucose', label: 'กลูโคส (C₆H₁₂O₆)', formula: 'C6H12O6' },
  { id: 'ethanol', label: `เอทานอล (ความหนาแน่น ${liquid('ethanol').density} g/mL ที่ ${liquid('ethanol').temperatureC} °C)`, formula: 'C2H6O' },
] as const;

/** Problem values (ค่าในโจทย์), not data. */
const PRESETS: Preset[] = [
  { id: 'nacl-250', label: 'NaCl 0.100 mol/dm³ 250 mL', values: {} },
  { id: 'glucose-100', label: 'กลูโคส 0.500 mol/dm³ 100 mL', values: {} },
  { id: 'dilute', label: 'เจือจาง 2.0 → 0.50 mol/dm³', values: {} },
  { id: 'ethanol', label: 'เอทานอล 40% v/v เป็น % w/v', values: {} },
];

function Field({ label, value, onChange, unit, describedBy }: { label: string; value: string; onChange: (v: string) => void; unit?: string; describedBy?: string }) {
  const id = useId();
  return (
    <label htmlFor={id} className="grid gap-1 text-[0.9rem] font-medium">
      {label}
      <span className="flex items-center gap-2">
        <input id={id} value={value} onChange={(e) => onChange(e.target.value)} inputMode="decimal" aria-describedby={describedBy} className={INPUT} />
        {unit && <span className="shrink-0 text-muted">{unit}</span>}
      </span>
    </label>
  );
}

/** A volumetric flask filled to its mark, labelled with its volume. */
function Flask({ volumeMl, label }: { volumeMl: number; label: string }) {
  return (
    <svg viewBox="0 0 240 230" role="img" aria-label={label} className="mx-auto block h-auto w-full max-w-[240px]">
      <path d="M85 20 h30 v90 c45 15 65 45 65 75 c0 25 -20 35 -80 35 c-60 0 -80 -10 -80 -35 c0 -30 20 -60 65 -75 z" fill="var(--surface-2)" stroke="var(--border-strong)" strokeWidth={2} />
      <path d="M85 60 h30 v50 c45 15 65 45 65 75 c0 25 -20 35 -80 35 c-60 0 -80 -10 -80 -35 c0 -30 20 -60 65 -75 z" fill="var(--strand-quantities)" opacity={0.35} />
      <line x1={78} x2={122} y1={60} y2={60} stroke="var(--text)" strokeWidth={2} />
      <text x={128} y={64} fontSize={13} fill="var(--text)">ขีดบอกปริมาตร</text>
      <text x={100} y={175} textAnchor="middle" fontSize={18} fontWeight={700} fill="var(--text)" className="cie-num">
        {fmt(volumeMl)} mL
      </text>
    </svg>
  );
}

export default function SolutionPrep() {
  const meta = getSimulator('solution-prep')!;
  const [preset, setPreset] = useState<string | null>('nacl-250');
  const [mode, setMode] = useState<Mode>('prepare');
  // prepare
  const [formula, setFormula] = useState('NaCl');
  const [conc, setConc] = useState('0.100');
  const [volume, setVolume] = useState('250');
  // dilute
  const [find, setFind] = useState<DilKey>('v1');
  const [dil, setDil] = useState<Record<DilKey, string>>({ c1: '2.0', v1: '', c2: '0.50', v2: '250' });
  // convert
  const [value, setValue] = useState('1');
  const [from, setFrom] = useState<ConcUnit>('mol/dm3');
  const [to, setTo] = useState<ConcUnit>('w/v');
  const [convSolute, setConvSolute] = useState<(typeof CONVERT_SOLUTES)[number]['id']>('nacl');
  const [density, setDensity] = useState('');
  const densityNoteId = useId();
  const fromId = useId();
  const toId = useId();

  const touched = () => setPreset(null);
  const edit = <T,>(f: (v: T) => void) => (v: T) => {
    touched();
    f(v);
  };
  const pick = (id: string) => {
    setPreset(id);
    if (id === 'nacl-250' || id === 'glucose-100') {
      setMode('prepare');
      setFormula(id === 'nacl-250' ? 'NaCl' : 'C6H12O6');
      setConc(id === 'nacl-250' ? '0.100' : '0.500');
      setVolume(id === 'nacl-250' ? '250' : '100');
    } else if (id === 'dilute') {
      setMode('dilute');
      setFind('v1');
      setDil({ c1: '2.0', v1: '', c2: '0.50', v2: '250' });
    } else {
      setMode('convert');
      setConvSolute('ethanol');
      setValue('40');
      setFrom('v/v');
      setTo('w/v');
      setDensity('');
    }
  };

  let summary = '';
  let readouts: Readout[] = [];
  let body: ReactNode = null;

  if (mode === 'prepare') {
    const p = preparePlan(formula, Number(conc), Number(volume));
    summary = p.ok ? prepareSummary(p.value) : p.reasonTh;
    readouts = [
      { label: 'มวลที่ต้องชั่ง', value: p.ok ? p.value.mass.toFixed(2) : '–', unit: 'g', highlight: p.ok },
      { label: 'จำนวนโมล', value: p.ok ? p.value.mol.toPrecision(3) : '–', unit: 'mol' },
      { label: 'มวลต่อโมล', value: p.ok ? p.value.molarMass.toFixed(3) : '–', unit: 'g/mol' },
    ];
    body = (
      <>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="grid gap-1 text-[0.9rem] font-medium">
            สูตรของตัวถูกละลาย
            <input value={formula} onChange={(e) => edit(setFormula)(e.target.value)} autoCapitalize="none" spellCheck={false} className={INPUT} />
          </label>
          <Field label="ความเข้มข้น" unit="mol/dm³" value={conc} onChange={edit(setConc)} />
          <Field label="ปริมาตร" unit="mL" value={volume} onChange={edit(setVolume)} />
        </div>
        {p.ok ? (
          <div className="grid items-center gap-4 sm:grid-cols-[minmax(0,1fr)_240px]">
            <ol className="grid list-decimal gap-1.5 pl-6 text-[0.95rem]">
              {prepareSteps(p.value).map((st) => (
                <li key={st}>{st}</li>
              ))}
            </ol>
            <Flask volumeMl={p.value.volumeMl} label={`ขวดกำหนดปริมาตร ${fmt(p.value.volumeMl)} mL เติมน้ำถึงขีด`} />
          </div>
        ) : (
          <p role="status" className="rounded-sm border border-line-strong bg-surface-2 px-3 py-2 text-[0.92rem]">
            {p.reasonTh}
          </p>
        )}
      </>
    );
  } else if (mode === 'dilute') {
    const known = Object.fromEntries((['c1', 'v1', 'c2', 'v2'] as DilKey[]).filter((k) => k !== find).map((k) => [k, Number(dil[k])]));
    const d = planDilution(known);
    summary = d.ok ? dilutionSummary(d.value) : d.reasonTh;
    readouts = (['c1', 'v1', 'c2', 'v2'] as DilKey[]).map((k) => ({
      label: { c1: 'c₁ ก่อนเจือจาง', v1: 'V₁ ที่ใช้', c2: 'c₂ หลังเจือจาง', v2: 'V₂ ทั้งหมด' }[k],
      value: d.ok ? fmt(d.value[k]) : '–',
      unit: k.startsWith('c') ? 'mol/dm³' : 'mL',
      highlight: k === find && d.ok,
    }));
    body = (
      <>
        <div className="grid gap-3 sm:grid-cols-2">
          {(['c1', 'v1', 'c2', 'v2'] as DilKey[])
            .filter((k) => k !== find)
            .map((k) => (
              <Field
                key={k}
                label={{ c1: 'ความเข้มข้นก่อนเจือจาง (c₁)', v1: 'ปริมาตรที่ใช้ (V₁)', c2: 'ความเข้มข้นที่ต้องการ (c₂)', v2: 'ปริมาตรทั้งหมดที่ต้องการ (V₂)' }[k]}
                unit={k.startsWith('c') ? 'mol/dm³' : 'mL'}
                value={dil[k]}
                onChange={edit((v: string) => setDil((x) => ({ ...x, [k]: v })))}
              />
            ))}
        </div>
        {d.ok ? <Flask volumeMl={d.value.v2} label={`ขวดกำหนดปริมาตร ${fmt(d.value.v2)} mL ใส่สารละลายเข้มข้น ${fmt(d.value.v1)} mL แล้วเติมน้ำถึงขีด`} /> : (
          <p role="status" className="rounded-sm border border-line-strong bg-surface-2 px-3 py-2 text-[0.92rem]">
            {d.reasonTh}
          </p>
        )}
      </>
    );
  } else {
    const so = CONVERT_SOLUTES.find((x) => x.id === convSolute)!;
    const rho = density.trim() ? Number(density) : undefined;
    const c = convertForLab({ value: Number(value), from, to, formula: so.formula, solutionDensity: rho, ...(so.id === 'ethanol' ? { liquidSolute: 'ethanol' as const } : {}) });
    summary = c.result.ok
      ? `${sub(so.formula)} ในน้ำ ${fmt(Number(value))} ${CONC_UNIT_TH[from]} = ${fmt(c.result.value)} ${CONC_UNIT_TH[to]}${rho ? ` (ความหนาแน่นของสารละลาย ${rho} g/mL)` : ''}`
      : c.result.reasonTh;
    readouts = [{ label: CONC_UNIT_TH[to], value: c.result.ok ? fmt(c.result.value) : '–', highlight: c.result.ok }];
    const select = 'min-h-11 w-full rounded-sm border border-line-strong bg-surface px-3';
    body = (
      <>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="ค่าความเข้มข้น" value={value} onChange={edit(setValue)} />
          <label htmlFor={fromId} className="grid gap-1 text-[0.9rem] font-medium">
            จากหน่วย
            <select id={fromId} value={from} onChange={(e) => edit(setFrom)(e.target.value as ConcUnit)} className={select}>
              {UNITS.map((u) => (
                <option key={u} value={u}>
                  {CONC_UNIT_TH[u]}
                </option>
              ))}
            </select>
          </label>
          <label htmlFor={toId} className="grid gap-1 text-[0.9rem] font-medium">
            เป็นหน่วย
            <select id={toId} value={to} onChange={(e) => edit(setTo)(e.target.value as ConcUnit)} className={select}>
              {UNITS.map((u) => (
                <option key={u} value={u}>
                  {CONC_UNIT_TH[u]}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className={c.needsDensity ? 'rounded-sm border-2 border-accent p-3' : ''}>
          <Field label="ความหนาแน่นของสารละลาย (ถ้ารู้)" unit="g/mL" value={density} onChange={edit(setDensity)} describedBy={densityNoteId} />
          <p id={densityNoteId} className="mt-1 text-[0.85rem] text-muted">
            {c.needsDensity ? 'การแปลงนี้ต้องใช้ความหนาแน่นของสารละลาย ใส่ค่าจากโจทย์หรือจากการวัด' : 'ใช้เมื่อต้องเปลี่ยนปริมาตรของสารละลายเป็นมวล'}
          </p>
        </div>
        {!c.result.ok && !c.needsDensity && (
          <p role="status" className="rounded-sm border border-line-strong bg-surface-2 px-3 py-2 text-[0.92rem]">
            {c.result.reasonTh}
          </p>
        )}
      </>
    );
  }

  return (
    <SimulatorShell
      meta={meta}
      summary={summary}
      readouts={readouts}
      presets={PRESETS}
      activePreset={preset}
      onPreset={pick}
      equations={[
        'มวลที่ต้องชั่ง = ความเข้มข้น (mol/dm³) × ปริมาตร (dm³) × มวลต่อโมล (g/mol)',
        'เจือจาง: c₁V₁ = c₂V₂ เพราะจำนวนโมลของตัวถูกละลายไม่เปลี่ยน',
        'mol/dm³ = mol/L = M · ppm และ ppb คิดโดยมวล (ในน้ำเจือจาง 1 ppm ≈ 1 mg/L)',
        'การแปลงหน่วยถือว่าตัวทำละลายคือน้ำ',
      ]}
      extraControls={
        <div className="grid gap-4">
          <ChoiceGroup
            legend="งานที่ทำ"
            value={mode}
            options={[
              { id: 'prepare', label: 'เตรียมจากสารบริสุทธิ์' },
              { id: 'dilute', label: 'เจือจางสารละลาย' },
              { id: 'convert', label: 'แปลงหน่วยความเข้มข้น' },
            ]}
            onChange={edit(setMode)}
          />
          {mode === 'dilute' && (
            <ChoiceGroup
              legend="ค่าที่ต้องการหา"
              value={find}
              options={[
                { id: 'v1', label: 'V₁ ปริมาตรสารละลายเข้มข้นที่ใช้' },
                { id: 'c2', label: 'c₂ ความเข้มข้นหลังเจือจาง' },
                { id: 'v2', label: 'V₂ ปริมาตรหลังเจือจาง' },
                { id: 'c1', label: 'c₁ ความเข้มข้นก่อนเจือจาง' },
              ]}
              onChange={edit(setFind)}
            />
          )}
          {mode === 'convert' && (
            <ChoiceGroup legend="ตัวถูกละลาย (ในน้ำ)" value={convSolute} options={CONVERT_SOLUTES.map((x) => ({ id: x.id, label: x.label }))} onChange={edit(setConvSolute)} />
          )}
        </div>
      }
    >
      {body}
    </SimulatorShell>
  );
}
