'use client';

import { useId, useState } from 'react';
import { balanceRedox, type Medium } from '@/lib/chemistry-engine/redox';
import { REDOX_PRESETS, statesOf } from '@/lib/simulators/redox-balancer';
import { getSimulator } from '@/lib/simulators/registry';
import type { Preset, Readout } from '@/lib/simulators/types';
import { ChoiceGroup } from '../Controls';
import { SimulatorShell } from '../SimulatorShell';

const PRESETS: Preset[] = REDOX_PRESETS.map((p) => ({ id: p.id, label: p.label, values: {} }));
const INPUT = 'cie-num min-h-11 w-full min-w-0 rounded-sm border border-line-strong bg-surface px-3 font-mono';

function Steps({ title, steps }: { title: string; steps: { titleTh: string; equation: string }[] }) {
  return (
    <section className="grid gap-2">
      <h3 className="text-[1.02rem] font-semibold">{title}</h3>
      <ol className="grid list-decimal gap-2 pl-6">
        {steps.map((s, i) => (
          <li key={i} className="text-[0.95rem]">
            <span className="font-medium">{s.titleTh}</span>
            <br />
            <span className="cie-num break-words">{s.equation}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function RedoxBalancer() {
  const meta = getSimulator('redox-balancer')!;
  const first = REDOX_PRESETS[0]!;
  const [preset, setPreset] = useState<string | null>(first.id);
  const [text, setText] = useState(first.equation);
  const [medium, setMedium] = useState<Medium>(first.medium);
  const inputId = useId();

  const r = balanceRedox(text, medium);
  const summary = r.ok ? `${r.value.result} · ตัวออกซิไดส์ ${r.value.oxidizing} · ตัวรีดิวซ์ ${r.value.reducing} · ถ่ายโอนอิเล็กตรอน ${r.value.electrons} ตัว` : r.reasonTh;
  const readouts: Readout[] = r.ok
    ? [
        { label: 'สมการที่ดุลแล้ว', value: r.value.result, highlight: true },
        { label: 'ตัวออกซิไดส์ (ถูกรีดิวซ์)', value: r.value.oxidizing },
        { label: 'ตัวรีดิวซ์ (ถูกออกซิไดส์)', value: r.value.reducing },
        { label: 'อิเล็กตรอนที่ถ่ายโอน', value: String(r.value.electrons) },
        {
          label: 'ตรวจกับเครื่องดุลสมการ (บทที่ 6)',
          value: r.value.balancerCheck === 'same' ? 'ตรงกัน' : r.value.balancerCheck === 'not-unique' ? 'ตรวจไม่ได้' : 'ไม่ตรงกัน',
          ...(r.value.balancerCheck === 'not-unique' ? { hint: 'สารชุดนี้ดุลได้หลายแบบ เครื่องดุลสมการจึงยืนยันไม่ได้ แต่อะตอมและประจุของผลนี้เท่ากันทั้งสองข้างแล้ว' } : {}),
        },
      ]
    : [{ label: 'ผล', value: 'ดุลไม่ได้' }];
  const states = r.ok ? statesOf([...r.value.reactants, ...r.value.products]) : [];

  return (
    <SimulatorShell
      meta={meta}
      summary={summary}
      readouts={readouts}
      presets={PRESETS}
      activePreset={preset}
      onPreset={(id) => {
        const p = REDOX_PRESETS.find((x) => x.id === id)!;
        setPreset(id);
        setText(p.equation);
        setMedium(p.medium);
      }}
      equations={[
        'ออกซิเดชัน: เลขออกซิเดชันเพิ่มขึ้น เสียอิเล็กตรอน · รีดักชัน: เลขออกซิเดชันลดลง รับอิเล็กตรอน',
        'จำนวนอิเล็กตรอนที่ให้ต้องเท่ากับที่รับ',
        'ในกรดดุล H ด้วย H⁺ · ในเบสเติม OH⁻ ให้ H⁺ กลายเป็น H₂O',
        'พิมพ์สมการไอออนสุทธิแบบยังไม่ดุล เครื่องเติม H⁺, OH⁻ และ H₂O ให้เอง',
      ]}
      extraControls={
        <div className="grid gap-4">
          <label htmlFor={inputId} className="grid gap-1 text-[0.9rem] font-medium">
            สมการโครงร่าง (ใช้ -&gt; และเขียนประจุแบบ Fe^2+)
            <input id={inputId} value={text} onChange={(e) => {
                setPreset(null);
                setText(e.target.value);
              }} autoCapitalize="none" spellCheck={false} className={INPUT} />
          </label>
          <ChoiceGroup<Medium> legend="สารละลาย" value={medium} options={[{ id: 'acid', label: 'กรด (ใช้ H⁺)' }, { id: 'base', label: 'เบส (ใช้ OH⁻)' }]} onChange={(m) => {
              setPreset(null);
              setMedium(m);
            }} />
        </div>
      }
    >
      {r.ok ? (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[18rem] text-[0.92rem]">
              <caption className="mb-1 text-left text-[0.85rem] font-semibold text-muted">เลขออกซิเดชันของทุกอะตอม</caption>
              <tbody>
                {states.map((s) => (
                  <tr key={s.species} className="border-b border-line last:border-0">
                    <th scope="row" className="py-1 pr-3 text-left font-medium">{s.species}</th>
                    <td className="cie-num py-1">{s.text}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Steps title="วิธีครึ่งปฏิกิริยา" steps={r.value.halfSteps} />
          <Steps title="วิธีเลขออกซิเดชัน" steps={r.value.oxidationNumberSteps} />
        </>
      ) : (
        <p role="status" className="rounded-sm border border-line-strong bg-surface-2 px-3 py-2 text-[0.95rem]">
          {r.reasonTh}
        </p>
      )}
    </SimulatorShell>
  );
}
