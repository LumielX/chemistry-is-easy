'use client';

import { useId, useState } from 'react';
import { prettyFormula } from '@/lib/chemistry-engine/formula/pretty';
import type { ReactNode } from 'react';
import {
  ISOTOPE_ELEMENTS,
  QUANTITY_LABEL,
  STP_TH,
  formatMolarMass,
  formatSci,
  isotopeAverage,
  isotopeSummary,
  moleSummary,
  parseAmount,
  solve,
  type MoleState,
  type Quantity,
} from '@/lib/simulators/mole-calculator';
import { SERIES_STYLES } from '@/lib/simulators/plot';
import { getSimulator } from '@/lib/simulators/registry';
import type { Preset, Readout } from '@/lib/simulators/types';
import { ChoiceGroup } from '../Controls';
import { SimulatorShell } from '../SimulatorShell';

interface Scenario {
  id: string;
  formula: string;
  from: Quantity;
  amount: string;
}

/** Problem values (ค่าในโจทย์), not data. */
const SCENARIOS: Scenario[] = [
  { id: 'h2o-mol', formula: 'H2O', from: 'mol', amount: '1' },
  { id: 'co2-mass', formula: 'CO2', from: 'mass', amount: '88' },
  { id: 'o2-volume', formula: 'O2', from: 'volume', amount: '11.2' },
  { id: 'nacl-particles', formula: 'NaCl', from: 'particles', amount: '3.01 × 10^23' },
];
const sub = prettyFormula;
const PRESETS: Preset[] = SCENARIOS.map((s) => ({ id: s.id, label: `${sub(s.formula)} ${s.amount.replace(' × 10^23', '×10²³')} ${QUANTITY_LABEL[s.from].unit}`, values: {} }));
const INPUT = 'cie-num min-h-11 w-full min-w-0 rounded-sm border border-line-strong bg-surface px-3';
const QUANTITIES: Quantity[] = ['mass', 'mol', 'particles', 'volume'];

/** Bridge diagram: mass ⇄ mol ⇄ particles, and mol ⇄ gas volume at STP. */
function Bridge({ s, from, label }: { s: MoleState | null; from: Quantity; label: string }) {
  const value: Record<Quantity, string> = {
    mass: s ? `${formatSci(s.mass)} g` : '–',
    mol: s ? `${formatSci(s.mol)} mol` : '–',
    particles: s ? formatSci(s.particles) : '–',
    volume: s ? (s.volume === null ? 'ใช้ไม่ได้' : `${formatSci(s.volume)} dm³`) : '–',
  };
  const title: Record<Quantity, string> = { mass: 'มวล', mol: 'จำนวนโมล', particles: 'จำนวนอนุภาค', volume: 'ปริมาตรแก๊สที่ STP' };
  const W = 150;
  const H = 76;
  const box = (q: Quantity, cx: number, cy: number) => {
    const off = q === 'volume' && s?.volume === null;
    const active = q === from;
    return (
      <g>
        <rect
          x={cx - W / 2}
          y={cy - H / 2}
          width={W}
          height={H}
          rx={10}
          fill={active ? 'var(--accent-soft)' : 'var(--surface-2)'}
          stroke={active ? 'var(--accent)' : 'var(--border-strong)'}
          strokeDasharray={off ? '6 5' : undefined}
          strokeWidth={active ? 2.5 : 1.5}
        />
        <text x={cx} y={cy - 10} textAnchor="middle" fontSize={15} fill="var(--text)">
          {title[q]}
        </text>
        <text x={cx} y={cy + 20} textAnchor="middle" fontSize={19} fontWeight={700} fill="var(--text)" className="cie-num">
          {value[q]}
        </text>
      </g>
    );
  };
  /** A two-way link: the forward operation above (or right of) the line, the reverse below (or left). */
  const link = (x1: number, y1: number, x2: number, y2: number, there: string, back: string, dim = false) => {
    const vertical = x1 === x2;
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    return (
      <g fontSize={15} className="cie-num" fill="var(--text)">
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={dim ? 'var(--border-strong)' : 'var(--primary)'} strokeWidth={2.5} strokeDasharray={dim ? '6 5' : undefined} />
        {vertical ? (
          <>
            <text x={mx + 10} y={my + 5}>{there}</text>
            <text x={mx - 10} y={my + 5} textAnchor="end">{back}</text>
          </>
        ) : (
          <>
            <text x={mx} y={my - 9} textAnchor="middle">{there}</text>
            <text x={mx} y={my + 21} textAnchor="middle">{back}</text>
          </>
        )}
      </g>
    );
  };
  const dimVolume = s?.volume === null;
  return (
    <figure className="m-0">
      {/* Wide: mass – mol – particles in a row, gas volume below mol. */}
      <svg viewBox="0 0 620 270" role="img" aria-label={label} className="hidden h-auto w-full sm:block">
        {link(155, 60, 235, 60, '÷ M', '× M')}
        {link(385, 60, 465, 60, '× Nₐ', '÷ Nₐ')}
        {link(310, 98, 310, 172, '× 22.4', '÷ 22.4', dimVolume)}
        {box('mass', 80, 60)}
        {box('mol', 310, 60)}
        {box('particles', 540, 60)}
        {box('volume', 310, 210)}
      </svg>
      {/* Narrow: mass – mol – particles down a column, gas volume beside mol, so the text stays readable at 360 px. */}
      <svg viewBox="0 0 400 390" role="img" aria-label={label} className="block h-auto w-full sm:hidden">
        {link(85, 88, 85, 157, '÷ M', '× M')}
        {link(85, 233, 85, 302, '× Nₐ', '÷ Nₐ')}
        {link(160, 195, 240, 195, '× 22.4', '÷ 22.4', dimVolume)}
        {box('mass', 85, 50)}
        {box('mol', 85, 195)}
        {box('particles', 85, 340)}
        {box('volume', 315, 195)}
      </svg>
      <figcaption className="mt-1 text-[0.85rem] text-muted">
        M = มวลต่อโมล (g/mol) · Nₐ = 6.02 × 10²³ · 22.4 dm³/mol ใช้เฉพาะแก๊สที่ {STP_TH} · กรอบที่เน้นคือปริมาณที่รู้
      </figcaption>
    </figure>
  );
}

type Mode = 'convert' | 'isotope';

export default function MoleCalculator() {
  const [mode, setMode] = useState<Mode>('convert');
  const switcher = (
    <ChoiceGroup
      legend="เครื่องมือ"
      value={mode}
      options={[
        { id: 'convert', label: 'แปลงมวล โมล อนุภาค ปริมาตร' },
        { id: 'isotope', label: 'มวลอะตอมเฉลี่ยจากไอโซโทป' },
      ]}
      onChange={setMode}
    />
  );
  return mode === 'convert' ? <Converter switcher={switcher} /> : <IsotopeAverage switcher={switcher} />;
}

function IsotopeAverage({ switcher }: { switcher: ReactNode }) {
  const meta = getSimulator('mole-calculator')!;
  const [symbol, setSymbol] = useState('Cl');
  const { rows, average, tableValue } = isotopeAverage(symbol);
  const summary = isotopeSummary(symbol);
  const readouts: Readout[] = [
    { label: 'มวลอะตอมเฉลี่ยที่คำนวณได้', value: average.toFixed(3), highlight: true },
    { label: 'มวลอะตอมในตารางธาตุ', value: String(tableValue), hint: 'IUPAC (CIAAW 2024)' },
  ];
  return (
    <SimulatorShell
      meta={meta}
      summary={summary}
      readouts={readouts}
      equations={['มวลอะตอมเฉลี่ย = Σ(มวลของไอโซโทป × ร้อยละในธรรมชาติ) ÷ 100', 'มวลและปริมาณของไอโซโทป: NIST Atomic Weights and Isotopic Compositions']}
      extraControls={
        <div className="grid gap-4">
          {switcher}
          <ChoiceGroup legend="ธาตุ" value={symbol} options={ISOTOPE_ELEMENTS.map((e) => ({ id: e, label: e }))} onChange={setSymbol} />
        </div>
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[26rem] text-[0.92rem]">
          <caption className="mb-1 text-left text-[0.85rem] font-semibold text-muted">ไอโซโทปของ {symbol} (NIST)</caption>
          <thead>
            <tr className="border-b border-line text-left text-muted">
              <th scope="col" className="py-1 pr-2 font-medium">ไอโซโทป</th>
              <th scope="col" className="py-1 pr-2 font-medium">มวล (u)</th>
              <th scope="col" className="py-1 pr-2 font-medium">ร้อยละในธรรมชาติ</th>
              <th scope="col" className="py-1 font-medium">มวล × ร้อยละ ÷ 100</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label} className="border-b border-line">
                <th scope="row" className="py-1 pr-2 text-left font-medium">{r.label}</th>
                <td className="cie-num py-1 pr-2">{r.mass.toFixed(4)}</td>
                <td className="cie-num py-1 pr-2">{Number(r.percent.toFixed(2))}</td>
                <td className="cie-num py-1">{r.contribution.toFixed(4)}</td>
              </tr>
            ))}
            <tr>
              <th scope="row" colSpan={3} className="py-1 pr-2 text-right font-semibold">รวม (มวลอะตอมเฉลี่ย)</th>
              <td className="cie-num py-1 font-semibold">{average.toFixed(4)}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div aria-hidden="true" className="flex h-6 w-full overflow-hidden rounded-sm border border-line">
        {rows.map((r, i) => (
          <div key={r.label} style={{ width: `${r.percent}%`, background: SERIES_STYLES[i % SERIES_STYLES.length]!.color }} />
        ))}
      </div>
    </SimulatorShell>
  );
}

function Converter({ switcher }: { switcher: ReactNode }) {
  const meta = getSimulator('mole-calculator')!;
  const [preset, setPreset] = useState<string | null>(SCENARIOS[0]!.id);
  const [formula, setFormula] = useState(SCENARIOS[0]!.formula);
  const [from, setFrom] = useState<Quantity>(SCENARIOS[0]!.from);
  const [amount, setAmount] = useState(SCENARIOS[0]!.amount);
  const formulaId = useId();
  const amountId = useId();
  const errorId = useId();

  const r = solve(formula, from, parseAmount(amount));
  const s = r.ok ? r.value : null;
  const amountBad = Number.isNaN(parseAmount(amount));
  const summary = amountBad ? 'พิมพ์ปริมาณเป็นตัวเลข เช่น 2.5 หรือ 3.01 × 10^23' : r.ok ? moleSummary(r.value) : r.reasonTh;
  const pointer = !r.ok && r.index !== undefined ? r.index : null;

  const pick = (id: string) => {
    const sc = SCENARIOS.find((x) => x.id === id)!;
    setPreset(id);
    setFormula(sc.formula);
    setFrom(sc.from);
    setAmount(sc.amount);
  };

  const readouts: Readout[] = [
    { label: 'มวลต่อโมล (M)', value: s ? formatMolarMass(s.molarMass) : '–', unit: 'g/mol' },
    { label: 'จำนวนโมล', value: s ? formatSci(s.mol) : '–', unit: 'mol', highlight: true },
    { label: 'จำนวนอนุภาค', value: s ? formatSci(s.particles) : '–' },
    { label: `ปริมาตรที่ ${STP_TH}`, value: s ? (s.volume === null ? 'ใช้ไม่ได้' : formatSci(s.volume)) : '–', unit: s?.volume == null ? undefined : 'dm³', hint: s?.volume === null ? 'ไม่ใช่แก๊สที่ STP' : undefined },
  ];

  return (
    <SimulatorShell
      meta={meta}
      summary={summary}
      readouts={readouts}
      presets={PRESETS}
      activePreset={preset}
      onPreset={pick}
      equations={[
        'จำนวนโมล = มวล (g) ÷ มวลโมเลกุล (g/mol)',
        'จำนวนอนุภาค = จำนวนโมล × 6.02 × 10²³',
        `ปริมาตรแก๊ส (dm³) = จำนวนโมล × 22.4 เฉพาะแก๊สที่ ${STP_TH}`,
        'มวลโมเลกุลคิดจากมวลอะตอมมาตรฐาน IUPAC (CIAAW 2024)',
      ]}
      extraControls={
        <div className="grid gap-4">
          {switcher}
          <ChoiceGroup
            legend="ปริมาณที่รู้"
            value={from}
            options={QUANTITIES.map((q) => ({ id: q, label: `${QUANTITY_LABEL[q].th} (${QUANTITY_LABEL[q].unit})` }))}
            onChange={(q) => {
              setPreset(null);
              setFrom(q);
            }}
          />
        </div>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <label htmlFor={formulaId} className="grid gap-1 text-[0.9rem] font-medium">
          สูตรของสาร
          <input
            id={formulaId}
            value={formula}
            onChange={(e) => {
              setPreset(null);
              setFormula(e.target.value);
            }}
            aria-invalid={pointer !== null}
            aria-describedby={pointer !== null ? errorId : undefined}
            autoCapitalize="none"
            spellCheck={false}
            className={INPUT}
          />
        </label>
        <label htmlFor={amountId} className="grid gap-1 text-[0.9rem] font-medium">
          {QUANTITY_LABEL[from].th} ({QUANTITY_LABEL[from].unit})
          <input
            id={amountId}
            value={amount}
            onChange={(e) => {
              setPreset(null);
              setAmount(e.target.value);
            }}
            inputMode="text"
            className={INPUT}
          />
        </label>
      </div>
      {pointer !== null && (
        <p id={errorId} className="cie-num text-[0.92rem]">
          <span className="font-mono">
            {formula.slice(0, pointer)}
            <mark className="rounded-sm bg-accent-soft px-0.5 text-accent-ink underline">{formula[pointer] ?? ' '}</mark>
            {formula.slice(pointer + 1)}
          </span>{' '}
          ตัวที่ {pointer + 1}: {!r.ok && r.reasonTh}
        </p>
      )}
      <Bridge s={s} from={from} label={summary} />
    </SimulatorShell>
  );
}
