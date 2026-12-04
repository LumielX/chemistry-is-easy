'use client';

import clsx from 'clsx';
import { useId, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { MOLECULES, molecule } from '@/lib/chemistry-engine/data/molecules';
import { formalCharges, valenceElectronTotal } from '@/lib/chemistry-engine/lewis';
import { checkLewis, electronsAround, electronsUsed, layoutLewis, startStructure, type LewisCheck, type Structure } from '@/lib/simulators/lewis-builder';
import { getSimulator } from '@/lib/simulators/registry';
import type { Preset, Readout } from '@/lib/simulators/types';
import { ChoiceGroup } from '../Controls';
import { SimulatorShell } from '../SimulatorShell';

const OFFERED = MOLECULES.filter((m) => m.lewis);
const PRESETS: Preset[] = ['H2O', 'NH3', 'CO2', 'N2', 'HCN', 'O3', 'BF3'].map((id) => ({ id, label: molecule(id).display, values: {} }));

/** Where to draw lone pairs: the directions furthest from this atom's bonds. */
function lonePairAngles(pos: { x: number; y: number }[], s: Structure, i: number): number[] {
  const bondAngles = s.bonds
    .filter((b) => b.a === i || b.b === i)
    .map((b) => {
      const j = b.a === i ? b.b : b.a;
      return Math.atan2(pos[j]!.y - pos[i]!.y, pos[j]!.x - pos[i]!.x);
    });
  const candidates = [-90, 90, 180, 0, -135, 135, -45, 45].map((d) => (d * Math.PI) / 180);
  const gap = (a: number) => Math.min(...bondAngles.map((b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)))), Math.PI);
  return [...candidates].sort((a, b) => gap(b) - gap(a)).slice(0, s.atoms[i]!.lonePairs);
}

function Drawing({ s, label }: { s: Structure; label: string }) {
  const pos = layoutLewis(s);
  return (
    <svg viewBox="0 0 360 260" role="img" aria-label={label} className="mx-auto block h-auto w-full max-w-[440px]">
      {s.bonds.map((b, k) => {
        const p = pos[b.a]!;
        const q = pos[b.b]!;
        const len = Math.hypot(q.x - p.x, q.y - p.y);
        const nx = -(q.y - p.y) / len;
        const ny = (q.x - p.x) / len;
        const offsets = b.order === 1 ? [0] : b.order === 2 ? [-4, 4] : [-7, 0, 7];
        return (
          <g key={k} stroke="var(--text)" strokeWidth={2.2}>
            {offsets.map((o) => (
              <line key={o} x1={p.x + nx * o + (q.x - p.x) * 0.2} y1={p.y + ny * o + (q.y - p.y) * 0.2} x2={q.x + nx * o - (q.x - p.x) * 0.2} y2={q.y + ny * o - (q.y - p.y) * 0.2} />
            ))}
          </g>
        );
      })}
      {s.atoms.map((a, i) => (
        <g key={i}>
          {lonePairAngles(pos, s, i).map((ang, k) => {
            const cx = pos[i]!.x + Math.cos(ang) * 19;
            const cy = pos[i]!.y + Math.sin(ang) * 19;
            const tx = -Math.sin(ang) * 4;
            const ty = Math.cos(ang) * 4;
            return (
              <g key={k} fill="var(--primary)">
                <circle cx={cx + tx} cy={cy + ty} r={2.6} />
                <circle cx={cx - tx} cy={cy - ty} r={2.6} />
              </g>
            );
          })}
          <text x={pos[i]!.x} y={pos[i]!.y + 6} textAnchor="middle" fontSize={18} fontWeight={600} fill="var(--text)">
            {a.symbol}
          </text>
        </g>
      ))}
    </svg>
  );
}

export default function LewisBuilder() {
  const meta = getSimulator('lewis-builder')!;
  const [id, setId] = useState('H2O');
  const target = molecule(id);
  const [s, setS] = useState<Structure>(() => startStructure(target));
  const [atom, setAtom] = useState('0');
  const [bond, setBond] = useState('0');
  const [result, setResult] = useState<LewisCheck | null>(null);
  const selectId = useId();

  const total = valenceElectronTotal(target.parse);
  const need = total.ok ? total.value : 0;
  const used = electronsUsed(s);
  const pick = (next: string) => {
    setId(next);
    setS(startStructure(molecule(next)));
    setAtom('0');
    setBond('0');
    setResult(null);
  };
  const edit = (f: (x: Structure) => Structure) => {
    setS((x) => f(x));
    setResult(null);
  };
  const ai = Number(atom);
  const bi = Number(bond);
  const changeLone = (d: 1 | -1) =>
    edit((x) => ({ ...x, atoms: x.atoms.map((a, i) => (i === ai ? { ...a, lonePairs: Math.max(0, a.lonePairs + d) } : a)) }));
  const changeOrder = (d: 1 | -1) =>
    edit((x) => ({ ...x, bonds: x.bonds.map((b, i) => (i === bi ? { ...b, order: Math.min(3, Math.max(1, b.order + d)) as 1 | 2 | 3 } : b)) }));

  const atomLabel = (i: number) => `${s.atoms[i]!.symbol} (อะตอมที่ ${i + 1})`;
  const summary = result
    ? result.ok
      ? `ถูกต้อง โครงสร้างลิวอิสของ ${target.display} ใช้อิเล็กตรอนครบ ${need} ตัว และทุกอะตอมมีอิเล็กตรอนรอบตัวครบ${result.note ? ` ${result.note}` : ''}`
      : `ยังไม่ถูก ${result.messages.join(' · ')}`
    : `${target.display} มีเวเลนซ์อิเล็กตรอนทั้งหมด ${need} ตัว วางไปแล้ว ${used} ตัว เหลือ ${need - used} ตัว ${atomLabel(ai)} มีอิเล็กตรอนรอบตัว ${electronsAround(s, ai)} ตัว`;

  const readouts: Readout[] = [
    { label: 'เวเลนซ์อิเล็กตรอนทั้งหมด', value: String(need) },
    { label: 'วางไปแล้ว', value: String(used), highlight: used === need },
    { label: 'ยังเหลือ', value: String(need - used), hint: need - used < 0 ? 'วางเกินแล้ว' : undefined },
    { label: `รอบ ${atomLabel(ai)}`, value: `${electronsAround(s, ai)} อิเล็กตรอน`, hint: s.atoms[ai]!.symbol === 'H' ? 'H ต้องการ 2' : ['Be', 'B'].includes(s.atoms[ai]!.symbol) ? 'ข้อยกเว้น: Be มี 4 และ B มี 6 ได้' : 'ส่วนใหญ่ต้องการ 8 (กฎออกเตต)' },
  ];

  return (
    <SimulatorShell
      meta={meta}
      summary={summary}
      readouts={readouts}
      presets={PRESETS}
      activePreset={PRESETS.some((p) => p.id === id) ? id : null}
      onPreset={pick}
      extraControls={
        <>
          <div className="grid gap-1.5">
            <label htmlFor={selectId} className="text-[0.85rem] font-semibold text-muted">
              เลือกโมเลกุลหรือไอออน
            </label>
            <select id={selectId} value={id} onChange={(e) => pick(e.target.value)} className="min-h-11 rounded-sm border border-line-strong bg-surface px-3">
              {OFFERED.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.display}
                </option>
              ))}
            </select>
          </div>
          <ChoiceGroup legend="อะตอมที่จะเติมคู่โดดเดี่ยว" value={atom} options={s.atoms.map((_, i) => ({ id: String(i), label: `${atomLabel(i)} · คู่โดดเดี่ยว ${s.atoms[i]!.lonePairs}` }))} onChange={setAtom} />
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" icon="plus" onClick={() => changeLone(1)}>
              เพิ่มคู่โดดเดี่ยว
            </Button>
            <Button variant="outline" onClick={() => changeLone(-1)}>
              ลดคู่โดดเดี่ยว
            </Button>
          </div>
          <ChoiceGroup
            legend="พันธะที่จะเปลี่ยน"
            value={bond}
            options={s.bonds.map((b, i) => ({ id: String(i), label: `${s.atoms[b.a]!.symbol}–${s.atoms[b.b]!.symbol} · ${['', 'พันธะเดี่ยว', 'พันธะคู่', 'พันธะสาม'][b.order]}` }))}
            onChange={setBond}
          />
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" icon="plus" onClick={() => changeOrder(1)}>
              เพิ่มอันดับพันธะ
            </Button>
            <Button variant="outline" onClick={() => changeOrder(-1)}>
              ลดอันดับพันธะ
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button icon="check" onClick={() => setResult(checkLewis(target, s))}>
              ตรวจคำตอบ
            </Button>
            <Button variant="outline" icon="reset" onClick={() => pick(id)}>
              เริ่มใหม่
            </Button>
          </div>
        </>
      }
      equations={['เวเลนซ์อิเล็กตรอนรวม = ผลรวมของทุกอะตอม − ประจุของไอออน', 'ส่วนใหญ่แต่ละอะตอมต้องมีอิเล็กตรอนรอบตัว 8 (H มี 2)', 'พันธะเดี่ยว คู่ สาม ใช้อิเล็กตรอน 2, 4, 6 ตัว']}
    >
      <Drawing s={s} label={`โครงสร้างของ ${target.display} ที่วาดอยู่: ${s.bonds.map((b) => `${s.atoms[b.a]!.symbol}–${s.atoms[b.b]!.symbol} อันดับ ${b.order}`).join(', ')}`} />
      {result ? (
        <div className={clsx('rounded-sm px-3 py-2 text-[0.92rem]', result.ok ? 'bg-ok-soft text-ok-ink' : 'bg-bad-soft text-bad-ink')}>
          <p className="flex items-center gap-2 font-semibold">
            <Icon name={result.ok ? 'check' : 'cross'} size={18} />
            {result.ok ? 'ถูกต้อง' : 'ยังไม่ถูก'}
          </p>
          {result.ok ? null : (
            <ul className="mt-1 list-disc pl-5">
              {result.messages.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          )}
          {result.note ? <p className="mt-1">{result.note}</p> : null}
          {result.ok && target.resonance ? <p className="mt-1">{target.display} มีโครงสร้างเรโซแนนซ์ {target.resonance} แบบ โครงสร้างจริงเป็นค่าเฉลี่ยของทุกแบบ</p> : null}
          {result.ok && target.octetException ? <p className="mt-1">อะตอมกลางของ {target.display} มีอิเล็กตรอนรอบตัวไม่เท่ากับ 8 เป็นข้อยกเว้นของกฎออกเตต</p> : null}
          {result.ok ? (
            <p className="mt-1 text-[0.85rem]">
              เสริม: ประจุฟอร์มัล {s.atoms.map((a, i) => `${a.symbol} ${formalCharges(s)[i]! > 0 ? '+' : ''}${formalCharges(s)[i]}`).join(', ')}
            </p>
          ) : null}
        </div>
      ) : null}
    </SimulatorShell>
  );
}
