'use client';

import { useId, useState } from 'react';
import { MOLECULES, molecule, type Molecule } from '@/lib/chemistry-engine/data/molecules';
import { SHAPES, electronGeometryTh, moleculeShape, stericNumber } from '@/lib/chemistry-engine/lewis';
import { domainDirections } from '@/lib/chemistry-engine/polarity';
import { getSimulator } from '@/lib/simulators/registry';
import type { Preset, Readout } from '@/lib/simulators/types';
import { outerAtoms, polarityNotJudged, polarityOf, projectDomains, vseprSummary } from '@/lib/simulators/vsepr-shapes';
import { SimulatorShell } from '../SimulatorShell';

const PRESETS: Preset[] = ['CO2', 'BF3', 'CH4', 'NH3', 'H2O', 'PCl5', 'SF6'].map((id) => ({ id, label: molecule(id).display, values: {} }));
const C = { x: 180, y: 140 };
const R = 96;

/** Groups for the picker: by electron groups on the central atom. */
function groups(): { label: string; items: Molecule[] }[] {
  const two = MOLECULES.filter((m) => m.atoms.length === 2);
  const rest = MOLECULES.filter((m) => m.atoms.length > 2);
  const by = new Map<number, Molecule[]>();
  for (const m of rest) by.set(stericNumber(m), [...(by.get(stericNumber(m)) ?? []), m]);
  return [{ label: 'โมเลกุลสองอะตอม', items: two }, ...[...by.entries()].sort((a, b) => a[0] - b[0]).map(([n, items]) => ({ label: `${n} กลุ่มอิเล็กตรอน`, items }))];
}

function Atom({ x, y, symbol, big = false }: { x: number; y: number; symbol: string; big?: boolean }) {
  return (
    <g>
      <circle cx={x} cy={y} r={big ? 21 : 17} fill="var(--surface)" stroke="var(--border-strong)" strokeWidth={1.5} />
      <text x={x} y={y + 5} textAnchor="middle" fontSize={big ? 16 : 14} fontWeight={600} fill="var(--text)">
        {symbol}
      </text>
    </g>
  );
}

/** Wedge = toward the viewer, dashes = away, plain line = in the page. */
function Bond({ x, y, style }: { x: number; y: number; style: 'plane' | 'wedge' | 'dash' }) {
  if (style === 'plane') return <line x1={C.x} y1={C.y} x2={x} y2={y} stroke="var(--text)" strokeWidth={3} />;
  const dx = x - C.x;
  const dy = y - C.y;
  const len = Math.hypot(dx, dy);
  const nx = -dy / len;
  const ny = dx / len;
  if (style === 'wedge') return <path d={`M${C.x} ${C.y} L${x + nx * 8} ${y + ny * 8} L${x - nx * 8} ${y - ny * 8} Z`} fill="var(--text)" />;
  return (
    <g stroke="var(--text)" strokeWidth={2}>
      {Array.from({ length: 7 }, (_, k) => {
        const t = (k + 1) / 8;
        const w = 8 * t;
        const px = C.x + dx * t;
        const py = C.y + dy * t;
        return <line key={k} x1={px + nx * w} y1={py + ny * w} x2={px - nx * w} y2={py - ny * w} />;
      })}
    </g>
  );
}

function ShapeDrawing({ m, label }: { m: Molecule; label: string }) {
  if (m.atoms.length === 2) {
    return (
      <svg viewBox="0 0 360 280" role="img" aria-label={label} className="mx-auto block h-auto w-full max-w-[420px]">
        <line x1={C.x - 60} y1={C.y} x2={C.x + 60} y2={C.y} stroke="var(--text)" strokeWidth={3} />
        <Atom x={C.x - 60} y={C.y} symbol={m.atoms[0]!.symbol} big />
        <Atom x={C.x + 60} y={C.y} symbol={m.atoms[1]!.symbol} big />
      </svg>
    );
  }
  const lone = m.atoms[0]!.lonePairs;
  const projected = projectDomains(domainDirections(stericNumber(m), lone));
  const outer = outerAtoms(m);
  // The n-th bond domain carries the n-th outer atom.
  const placed = projected.map((d, i) => ({ ...d, symbol: d.lone ? null : outer[projected.slice(0, i).filter((x) => !x.lone).length]! }));
  // Draw the far side first so wedges sit on top.
  const order = [...placed].sort((a, b) => (a.style === 'dash' ? -1 : b.style === 'dash' ? 1 : 0));
  return (
    <svg viewBox="0 0 360 280" role="img" aria-label={label} className="mx-auto block h-auto w-full max-w-[420px]">
      {order.map((d, i) => {
        const x = C.x + d.x * R;
        const y = C.y - d.y * R;
        if (d.lone) {
          const lx = C.x + d.x * R * 0.55;
          const ly = C.y - d.y * R * 0.55;
          const nx = -d.y;
          const ny = -d.x;
          return (
            <g key={`lp${i}`} fill="var(--primary)">
              <circle cx={lx + nx * 6} cy={ly + ny * 6} r={3.5} />
              <circle cx={lx - nx * 6} cy={ly - ny * 6} r={3.5} />
            </g>
          );
        }
        return (
          <g key={`b${i}`}>
            <Bond x={x} y={y} style={d.style} />
            <Atom x={x} y={y} symbol={d.symbol!} />
          </g>
        );
      })}
      <Atom x={C.x} y={C.y} symbol={m.atoms[0]!.symbol} big />
    </svg>
  );
}

export default function VseprShapes() {
  const meta = getSimulator('vsepr-shapes')!;
  const [id, setId] = useState('H2O');
  const selectId = useId();
  const m = molecule(id);
  const shape = SHAPES[moleculeShape(m)!];
  const polar = polarityOf(m);
  const summary = vseprSummary(m);
  const two = m.atoms.length === 2;

  const readouts: Readout[] = [
    { label: 'รูปร่างโมเลกุล', value: shape.th, highlight: true, hint: shape.en },
    { label: 'มุมพันธะ', value: m.angle ?? shape.idealAngle, hint: m.angle ? `ตาม ${m.source}` : 'มุมอุดมคติ' },
    { label: 'กลุ่มอิเล็กตรอนรอบอะตอมกลาง', value: two ? '—' : String(stericNumber(m)), hint: two ? 'โมเลกุลสองอะตอมเป็นเส้นตรงเสมอ' : 'พันธะคู่หรือพันธะสามนับเป็น 1 กลุ่ม' },
    { label: 'คู่โดดเดี่ยวบนอะตอมกลาง', value: two ? '—' : String(m.atoms[0]!.lonePairs) },
    { label: 'การจัดกลุ่มอิเล็กตรอน', value: electronGeometryTh(m) ?? '—' },
    { label: 'สภาพขั้ว', value: polar === null ? 'ไม่ประเมิน' : polar ? 'มีขั้ว' : 'ไม่มีขั้ว', hint: polar === null ? (polarityNotJudged(m)?.shortTh ?? 'ไม่ประเมิน') : 'จากผลรวมขั้วของพันธะบนรูปร่าง' },
  ];

  return (
    <SimulatorShell
      meta={meta}
      summary={summary}
      readouts={readouts}
      presets={PRESETS}
      activePreset={PRESETS.some((p) => p.id === id) ? id : null}
      onPreset={setId}
      extraControls={
        <div className="grid gap-1.5">
          <label htmlFor={selectId} className="text-[0.85rem] font-semibold text-muted">
            เลือกโมเลกุลหรือไอออน
          </label>
          <select id={selectId} value={id} onChange={(e) => setId(e.target.value)} className="min-h-11 rounded-sm border border-line-strong bg-surface px-3">
            {groups().map((g) => (
              <optgroup key={g.label} label={g.label}>
                {g.items.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.display}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
      }
      equations={[
        'กลุ่มอิเล็กตรอน = อะตอมที่สร้างพันธะกับอะตอมกลาง + คู่โดดเดี่ยว',
        'คู่อิเล็กตรอนผลักกันให้อยู่ห่างกันมากที่สุด',
        'ภาพ: เส้นธรรมดาอยู่ในระนาบ · ลิ่มชี้ออกมาหาผู้ดู · เส้นประชี้ไปด้านหลัง · จุดคู่คือคู่โดดเดี่ยว',
      ]}
    >
      <ShapeDrawing m={m} label={summary} />
      {m.noteTh ? <p className="text-[0.88rem] text-muted">{m.noteTh}</p> : null}
      {m.angle && m.angle !== shape.idealAngle ? <p className="text-[0.88rem] text-muted">ภาพวาดจากรูปร่างอุดมคติ มุมจริงอาจต่างไปเล็กน้อย</p> : null}
    </SimulatorShell>
  );
}
