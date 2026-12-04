'use client';

import { useId, useState } from 'react';
import { BALANCER_PRESETS, balanceText } from '@/lib/simulators/equation-balancer';
import { getSimulator } from '@/lib/simulators/registry';
import type { Preset, Readout } from '@/lib/simulators/types';
import { SimulatorShell } from '../SimulatorShell';

const PRESETS: Preset[] = BALANCER_PRESETS.map((p) => ({ id: p.id, label: p.label, description: p.text, values: {} }));
const INPUT = 'cie-num min-h-11 w-full min-w-0 rounded-sm border border-line-strong bg-surface px-3 font-mono';

export default function EquationBalancer() {
  const meta = getSimulator('equation-balancer')!;
  const [preset, setPreset] = useState<string | null>(BALANCER_PRESETS[1]!.id);
  const [text, setText] = useState(BALANCER_PRESETS[1]!.text);
  const inputId = useId();
  const errorId = useId();
  const hintId = useId();

  const v = balanceText(text);
  const readouts: Readout[] =
    v.kind === 'balanced'
      ? [
          { label: 'สัมประสิทธิ์', value: v.coefficients.join(' : '), highlight: true },
          { label: 'จำนวนธาตุที่ตรวจ', value: String(v.table.length) },
          ...(v.charge ? [{ label: 'ประจุรวม ซ้าย = ขวา', value: `${v.charge.left} = ${v.charge.right}` }] : []),
        ]
      : [{ label: 'ผล', value: v.kind === 'parse-error' ? 'พิมพ์สมการยังไม่ถูก' : 'ดุลไม่ได้' }];

  return (
    <SimulatorShell
      meta={meta}
      summary={v.summary}
      readouts={readouts}
      presets={PRESETS}
      activePreset={preset}
      onPreset={(id) => {
        setPreset(id);
        setText(BALANCER_PRESETS.find((p) => p.id === id)!.text);
      }}
      equations={[
        'จำนวนอะตอมของแต่ละธาตุทั้งสองข้างต้องเท่ากัน และถ้ามีไอออน ประจุรวมสองข้างต้องเท่ากัน',
        'เครื่องนี้ตั้งสมการของแต่ละธาตุ แล้วแก้หาสัมประสิทธิ์ด้วยเศษส่วนแบบแม่นยำ ได้จำนวนเต็มที่น้อยที่สุด',
        'เขียนลูกศรเป็น -> หรือ → (ผันกลับได้ใช้ <=>) · ประจุเขียน ^ เช่น Fe^3+, SO4^2- · สถานะเขียน (s) (l) (g) (aq)',
      ]}
    >
      <label htmlFor={inputId} className="grid gap-1 text-[0.95rem] font-medium">
        สมการที่ยังไม่ดุล
        <input
          id={inputId}
          value={text}
          onChange={(e) => {
            setPreset(null);
            setText(e.target.value);
          }}
          aria-invalid={v.kind === 'parse-error'}
          aria-describedby={v.kind === 'parse-error' ? errorId : hintId}
          autoCapitalize="none"
          spellCheck={false}
          className={INPUT}
        />
      </label>
      <p id={hintId} className="text-[0.85rem] text-muted">
        พิมพ์สูตรโดยไม่ต้องใส่สัมประสิทธิ์ เช่น C3H8 + O2 -&gt; CO2 + H2O
      </p>
      {v.kind === 'parse-error' && (
        <p id={errorId} className="text-[0.92rem]">
          <span className="font-mono">
            {text.slice(0, v.index)}
            <mark className="rounded-sm bg-accent-soft px-0.5 text-accent-ink underline">{text[v.index] ?? ' '}</mark>
            {text.slice(v.index + 1)}
          </span>{' '}
          {v.summary}
        </p>
      )}
      {v.kind === 'not-balanced' && (
        <p role="status" className="rounded-sm border border-line-strong bg-surface-2 px-3 py-2 text-[0.95rem]">
          {v.summary}
        </p>
      )}
      {v.kind === 'balanced' && (
        <>
          <p className="cie-num rounded-md bg-surface-2 px-4 py-3 text-center text-[1.2rem] font-semibold [overflow-wrap:anywhere]">{v.equation}</p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[18rem] text-[0.95rem]">
              <caption className="mb-1 text-left text-[0.85rem] font-semibold text-muted">นับอะตอมทีละธาตุ</caption>
              <thead>
                <tr className="border-b border-line text-left text-muted">
                  <th scope="col" className="py-1 pr-2 font-medium">ธาตุ</th>
                  <th scope="col" className="py-1 pr-2 font-medium">ซ้าย (สารตั้งต้น)</th>
                  <th scope="col" className="py-1 pr-2 font-medium">ขวา (ผลิตภัณฑ์)</th>
                  <th scope="col" className="py-1 font-medium">ผล</th>
                </tr>
              </thead>
              <tbody>
                {v.table.map((row) => (
                  <tr key={row.element} className="border-b border-line last:border-0">
                    <th scope="row" className="py-1 pr-2 text-left font-semibold">{row.element}</th>
                    <td className="cie-num py-1 pr-2">{row.left}</td>
                    <td className="cie-num py-1 pr-2">{row.right}</td>
                    <td className="py-1">{row.left === row.right ? '✓ เท่ากัน' : '✗ ไม่เท่ากัน'}</td>
                  </tr>
                ))}
                {v.charge && (
                  <tr>
                    <th scope="row" className="py-1 pr-2 text-left font-semibold">ประจุ</th>
                    <td className="cie-num py-1 pr-2">{v.charge.left}</td>
                    <td className="cie-num py-1 pr-2">{v.charge.right}</td>
                    <td className="py-1">{v.charge.left === v.charge.right ? '✓ เท่ากัน' : '✗ ไม่เท่ากัน'}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </SimulatorShell>
  );
}
