'use client';

import { useId, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { ELEMENTS } from '@/lib/chemistry-engine/data/elements';
import type { Subshell } from '@/lib/chemistry-engine/electron-config';
import { configView, orbitalBoxes } from '@/lib/simulators/electron-config';
import { getSimulator } from '@/lib/simulators/registry';
import type { ParamSpec, Preset, Readout } from '@/lib/simulators/types';
import { useSimParams } from '@/lib/simulators/useSimParams';
import { SimulatorShell } from '../SimulatorShell';

const PARAMS: ParamSpec[] = [{ key: 'z', label: 'เลขอะตอม (Z)', min: 1, max: 36, step: 1, default: 11, description: 'ธาตุลำดับที่ 1–36 (ไฮโดรเจนถึงคริปทอน)' }];
const PRESETS: Preset[] = [
  { id: 'na', label: 'Na', values: { z: 11 } },
  { id: 'h', label: 'H', values: { z: 1 } },
  { id: 'cl', label: 'Cl', values: { z: 17 } },
  { id: 'fe', label: 'Fe', values: { z: 26 } },
  { id: 'cr', label: 'Cr', description: 'ข้อยกเว้นของลำดับการเติม', values: { z: 24 } },
  { id: 'cu', label: 'Cu', description: 'ข้อยกเว้นของลำดับการเติม', values: { z: 29 } },
  { id: 'kr', label: 'Kr', values: { z: 36 } },
];

/** Two rows so the diagram stays readable on a phone: n = 1–3, then 4s 3d 4p. */
const ROWS = [
  ['1s', '2s', '2p', '3s', '3p'],
  ['4s', '3d', '4p'],
];
const BOX = 30;
const GAP = 14;

function OrbitalDiagram({ subshells, label }: { subshells: Subshell[]; label: string }) {
  const filled = new Map(subshells.map((s) => [`${s.n}${s.l}`, s]));
  return (
    <svg viewBox="0 0 400 176" role="img" aria-label={label} className="mx-auto block h-auto w-full max-w-[520px]">
      {ROWS.map((row, r) => {
        let x = 8;
        return row.map((name) => {
          const l = name[1] as Subshell['l'];
          const s = filled.get(name);
          const boxes = orbitalBoxes(l, s?.electrons ?? 0);
          const gx = x;
          x += boxes.length * BOX + GAP;
          const y = 28 + r * 88;
          return (
            <g key={name} opacity={s ? 1 : 0.45}>
              <text x={gx} y={y - 8} fontSize={13} fill="var(--text-muted)" className="cie-num">
                {name}
              </text>
              {boxes.map((e, i) => (
                <g key={i}>
                  <rect x={gx + i * BOX} y={y} width={BOX} height={BOX} fill="var(--surface)" stroke="var(--border-strong)" strokeWidth={1.5} />
                  {e >= 1 ? (
                    <text x={gx + i * BOX + (e === 2 ? 9 : 15)} y={y + 21} textAnchor="middle" fontSize={17} fill="var(--text)">
                      ↑
                    </text>
                  ) : null}
                  {e === 2 ? (
                    <text x={gx + i * BOX + 21} y={y + 21} textAnchor="middle" fontSize={17} fill="var(--text)">
                      ↓
                    </text>
                  ) : null}
                </g>
              ))}
              {s ? (
                <text x={gx} y={y + BOX + 16} fontSize={12} fill="var(--text)" className="cie-num">
                  {s.electrons} e⁻
                </text>
              ) : null}
            </g>
          );
        });
      })}
    </svg>
  );
}

export default function ElectronConfig() {
  const meta = getSimulator('electron-config')!;
  const p = useSimParams(PARAMS, PRESETS);
  const [asIon, setAsIon] = useState(false);
  const ionId = useId();
  const z = p.values.z ?? 11;
  const el = ELEMENTS.find((e) => e.z === z)!;
  const view = configView(z, asIon);

  const readouts: Readout[] = view.ok
    ? [
        { label: 'ธาตุ', value: `${view.title} · ${el.nameTh ?? el.nameEn}` },
        { label: 'อิเล็กตรอนในแต่ละระดับพลังงาน', value: view.shells.join(', ') },
        { label: 'การจัดเรียงอิเล็กตรอน', value: view.text, highlight: true },
        { label: 'แบบย่อด้วยแก๊สมีตระกูล', value: view.shorthand },
        { label: 'ระดับพลังงานนอกสุด', value: `n = ${view.outerShell.n}`, hint: `มี ${view.outerShell.electrons} อิเล็กตรอน` },
      ]
    : [{ label: 'ธาตุ', value: `${el.symbol} · ${el.nameTh ?? el.nameEn}` }];

  return (
    <SimulatorShell
      meta={meta}
      summary={view.ok ? view.summary : view.reasonTh}
      readouts={readouts}
      params={PARAMS}
      values={p.values}
      onParamChange={p.setValue}
      presets={PRESETS}
      activePreset={p.activePreset}
      onPreset={p.applyPreset}
      extraControls={
        <label htmlFor={ionId} className="flex min-h-11 cursor-pointer items-center gap-2 text-[0.92rem]">
          <input id={ionId} type="checkbox" checked={asIon} onChange={(e) => setAsIon(e.target.checked)} className="h-4 w-4" />
          แสดงไอออนที่ธาตุนี้มักเกิด (หมู่ 1, 2, 13, 15–17)
        </label>
      }
      equations={['เติมอิเล็กตรอนตามลำดับ 1s 2s 2p 3s 3p 4s 3d 4p', 'แต่ละออร์บิทัลรับได้ 2 อิเล็กตรอน · ระดับ n = 1–4 รับได้สูงสุด 2, 8, 18, 32 (= 2n²)', 'กฎของฮุนด์: ใส่ออร์บิทัลละ 1 ตัวก่อน แล้วจึงจับคู่']}
    >
      {view.ok ? (
        <>
          <OrbitalDiagram subshells={view.subshells} label={`แผนภาพออร์บิทัลของ ${view.title}: ${view.text}`} />
          {view.exception ? (
            <p className="flex items-start gap-2 rounded-sm bg-warn-soft px-3 py-2 text-[0.9rem] text-warn-ink">
              <Icon name="warning" size={18} className="mt-0.5 shrink-0" />
              ธาตุนี้เป็นข้อยกเว้นของลำดับการเติม การจัดเรียงที่แสดงมาจากข้อมูลที่วัดได้ ไม่ได้คำนวณตามลำดับ
            </p>
          ) : null}
        </>
      ) : (
        <p className="flex items-start gap-2 rounded-sm border border-dashed border-line-strong bg-surface-2 px-4 py-6 text-muted">
          <Icon name="warning" size={18} className="mt-0.5 shrink-0" />
          {view.reasonTh}
        </p>
      )}
    </SimulatorShell>
  );
}
