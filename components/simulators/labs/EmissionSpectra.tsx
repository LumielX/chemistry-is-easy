'use client';

import { useState } from 'react';
import { ELEMENT_BY_SYMBOL } from '@/lib/chemistry-engine/data/elements';
import { SPECTRA, type SpectralLine } from '@/lib/chemistry-engine/data/spectra';
import { VISIBLE_NM, spectrumSummary, visibleLines, wavelengthToCss } from '@/lib/simulators/emission-spectra';
import { getSimulator } from '@/lib/simulators/registry';
import type { Preset, Readout } from '@/lib/simulators/types';
import { SimulatorShell } from '../SimulatorShell';

const GASES = ['H', 'He', 'Ne', 'Na', 'Hg'] as const;
const nameOf = (s: string) => ELEMENT_BY_SYMBOL.get(s)?.nameTh ?? s;
const PRESETS: Preset[] = GASES.map((g) => ({ id: g, label: `${g} · ${nameOf(g)}`, values: {} }));

const W = 640;
const PAD = 20;
const x = (nm: number) => PAD + ((nm - VISIBLE_NM[0]) / (VISIBLE_NM[1] - VISIBLE_NM[0])) * (W - 2 * PAD);
const TICKS = [400, 450, 500, 550, 600, 650, 700, 750];

/** The spectrum as seen through a spectroscope: bright lines on a dark band, each labelled in nm. */
function SpectrumStrip({ lines, label }: { lines: SpectralLine[]; label: string }) {
  const maxI = Math.max(...lines.map((l) => l.intensity), 1);
  // Label a line only when it is far enough from the last labelled one; the list below has every value.
  const labelled = lines.reduce<{ last: number; show: boolean[] }>(
    (acc, l) => {
      const lx = x(l.wavelengthNm);
      const show = lx - acc.last > 34;
      return { last: show ? lx : acc.last, show: [...acc.show, show] };
    },
    { last: -Infinity, show: [] },
  ).show;
  return (
    <svg viewBox={`0 0 ${W} 150`} role="img" aria-label={label} className="block h-auto w-full">
      <rect x={PAD} y={10} width={W - 2 * PAD} height={70} rx={4} fill="#0d0b0e" />
      {lines.map((l, i) => {
        const lx = x(l.wavelengthNm);
        const show = labelled[i];
        return (
          <g key={l.wavelengthNm}>
            <line x1={lx} x2={lx} y1={12} y2={78} stroke={wavelengthToCss(l.wavelengthNm)} strokeWidth={3} opacity={0.45 + 0.55 * (l.intensity / maxI)} />
            {show ? (
              <text x={lx} y={98} textAnchor="middle" fontSize={11} fill="var(--text)" className="cie-num">
                {l.wavelengthNm.toFixed(1)}
              </text>
            ) : null}
          </g>
        );
      })}
      {TICKS.map((t) => (
        <g key={t}>
          <line x1={x(t)} x2={x(t)} y1={104} y2={110} stroke="var(--border-strong)" />
          <text x={x(t)} y={124} textAnchor="middle" fontSize={11} fill="var(--text-muted)" className="cie-num">
            {t}
          </text>
        </g>
      ))}
      <text x={W / 2} y={144} textAnchor="middle" fontSize={12} fill="var(--text)">
        ความยาวคลื่นในอากาศ (nm)
      </text>
    </svg>
  );
}

/** Hydrogen: which level each visible line falls from (always to n = 2). Spacing is a sketch, not an energy scale. */
function HydrogenLevels({ lines }: { lines: SpectralLine[] }) {
  const levels = [2, 3, 4, 5, 6, 7, 8, 9];
  const y = (n: number) => 200 - 150 * (1 - 0.72 ** (n - 2)) / (1 - 0.72 ** 7);
  return (
    <svg viewBox="0 0 640 220" role="img" aria-label="แผนภาพระดับพลังงานของไฮโดรเจน: เส้นในช่วงที่ตามองเห็นเกิดจากอิเล็กตรอนเปลี่ยนจากระดับ n = 3 ถึง 9 ลงมาที่ระดับ n = 2 ระยะห่างของระดับวาดเพื่อแสดงลักษณะ ไม่ได้ตามสเกลพลังงาน" className="block h-auto w-full">
      {levels.map((n) => (
        <g key={n}>
          <line x1={70} x2={620} y1={y(n)} y2={y(n)} stroke="var(--border-strong)" strokeWidth={n === 2 ? 2 : 1} />
          <text x={60} y={y(n) + 4} textAnchor="end" fontSize={11} fill="var(--text-muted)" className="cie-num">
            n = {n}
          </text>
        </g>
      ))}
      {lines.map((l, i) => {
        const lx = 100 + i * 72;
        return (
          <g key={l.wavelengthNm}>
            <line x1={lx} x2={lx} y1={y(l.upper!)} y2={y(2) - 7} stroke={wavelengthToCss(l.wavelengthNm)} strokeWidth={2.5} />
            <path d={`M${lx - 5} ${y(2) - 9} L${lx} ${y(2) - 1} L${lx + 5} ${y(2) - 9} Z`} fill={wavelengthToCss(l.wavelengthNm)} />
            <text x={lx} y={215} textAnchor="middle" fontSize={10.5} fill="var(--text)" className="cie-num">
              {l.wavelengthNm.toFixed(1)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default function EmissionSpectra() {
  const meta = getSimulator('emission-spectra')!;
  const [gas, setGas] = useState<string>('H');
  const lines = visibleLines(SPECTRA[gas] ?? []);
  const name = nameOf(gas);
  const strongest = lines.reduce<SpectralLine | null>((a, b) => (!a || b.intensity > a.intensity ? b : a), null);
  const summary = spectrumSummary(name, lines);

  const readouts: Readout[] = [
    { label: 'แก๊ส', value: `${gas} · ${name}` },
    { label: 'จำนวนเส้นที่แสดง', value: String(lines.length) },
    { label: 'เส้นที่เข้มที่สุดในชุดนี้', value: strongest ? strongest.wavelengthNm.toFixed(1) : '—', unit: 'nm', highlight: true, hint: 'เทียบความเข้มได้เฉพาะภายในธาตุเดียวกัน' },
  ];

  return (
    <SimulatorShell
      meta={meta}
      summary={summary}
      readouts={readouts}
      presets={PRESETS}
      activePreset={gas}
      onPreset={setGas}
      equations={[
        'ความยาวคลื่นเป็นค่าที่วัดได้จาก NIST ไม่ได้คำนวณ',
        'แต่ละธาตุมีชุดเส้นสเปกตรัมเฉพาะตัว',
        'สีของเส้นบนจอเป็นสีโดยประมาณ ให้อ่านค่าจากตัวเลข nm',
      ]}
    >
      <SpectrumStrip lines={lines} label={summary} />
      {gas === 'H' ? <HydrogenLevels lines={lines} /> : null}
      <ul className="grid grid-cols-2 gap-x-4 gap-y-1 text-[0.9rem] sm:grid-cols-3" aria-label={`เส้นสเปกตรัมของ${name}`}>
        {lines.map((l) => (
          <li key={l.wavelengthNm} className="flex items-center gap-2">
            <span aria-hidden="true" className="inline-block h-3 w-1.5 rounded-sm" style={{ background: wavelengthToCss(l.wavelengthNm) }} />
            <span className="cie-num">{l.wavelengthNm.toFixed(1)} nm</span>
            {l.upper ? <span className="text-muted">n = {l.upper} → {l.lower}</span> : null}
          </li>
        ))}
      </ul>
    </SimulatorShell>
  );
}
