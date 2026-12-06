'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Slider } from '@/components/ui/Slider';
import { condensedFormula, skeletalPoints } from '@/lib/chemistry-engine/organic/draw';
import { nameStructure } from '@/lib/chemistry-engine/organic/name';
import { molecularFormula, TERMINAL_GROUPS, type FunctionalGroup, type OrganicStructure, type Substituent } from '@/lib/chemistry-engine/organic/structure';
import { prettyFormula } from '@/lib/chemistry-engine/formula/pretty';
import { GROUP_TH, NAMER_PRESETS, SUBSTITUENT_TH, pubchemNameOf, resizeChain } from '@/lib/simulators/iupac-namer';
import { getSimulator } from '@/lib/simulators/registry';
import type { Preset, Readout } from '@/lib/simulators/types';
import { ChoiceGroup } from '../Controls';
import { SimulatorShell } from '../SimulatorShell';

const PRESETS: Preset[] = NAMER_PRESETS.map((p) => ({ id: p.id, label: p.label, values: {} }));
const SELECT = 'min-h-11 rounded-sm border border-line-strong bg-surface px-2';
type Bond = 'single' | 'double' | 'triple';

/** Skeletal drawing in SVG: bonds as lines (double/triple as parallel lines), heteroatoms as labels. */
function Drawing({ s, chain }: { s: OrganicStructure; chain: number[] }) {
  const k = skeletalPoints(s, chain);
  const xs = k.atoms.map((a) => a.x);
  const ys = k.atoms.map((a) => a.y);
  const pad = 0.6;
  const minX = Math.min(...xs) - pad;
  const minY = Math.min(...ys) - pad;
  const w = Math.max(...xs) - minX + pad;
  const h = Math.max(...ys) - minY + pad;
  const U = 60;
  const P = (x: number, y: number) => [(x - minX) * U, (y - minY) * U] as const;
  return (
    <svg viewBox={`0 0 ${w * U} ${h * U}`} role="img" aria-label="สูตรโครงสร้างแบบเส้น" className="mx-auto block h-auto max-h-64 w-full max-w-xl">
      {k.bonds.map((b, i) => {
        const [x1, y1] = P(k.atoms[b.a]!.x, k.atoms[b.a]!.y);
        const [x2, y2] = P(k.atoms[b.b]!.x, k.atoms[b.b]!.y);
        const len = Math.hypot(x2 - x1, y2 - y1) || 1;
        const nx = (-(y2 - y1) / len) * 5;
        const ny = ((x2 - x1) / len) * 5;
        const offsets = b.order === 1 ? [0] : b.order === 2 ? [-1, 1] : [-1.6, 0, 1.6];
        return offsets.map((o, j) => <line key={`${i}-${j}`} x1={x1 + nx * o} y1={y1 + ny * o} x2={x2 + nx * o} y2={y2 + ny * o} stroke="var(--text)" strokeWidth={2.4} strokeLinecap="round" />);
      })}
      {k.atoms.map((a, i) => {
        if (!a.label) return null;
        const [x, y] = P(a.x, a.y);
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={15} fill="var(--surface)" />
            <text x={x} y={y + 6} textAnchor="middle" fontSize={18} fontWeight={600} fill="var(--text)">
              {a.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default function IupacNamer() {
  const meta = getSimulator('iupac-namer')!;
  const [preset, setPreset] = useState<string | null>(NAMER_PRESETS[0]!.id);
  const [s, setS] = useState<OrganicStructure>(NAMER_PRESETS[0]!.structure);
  const set = (patch: Partial<OrganicStructure>) => {
    setPreset(null);
    setS((x) => ({ ...x, ...patch }));
  };

  const bond: Bond = !s.multipleBond ? 'single' : s.multipleBond.order === 2 ? 'double' : 'triple';
  const needsPosition = !TERMINAL_GROUPS.includes(s.group) && s.group !== 'none';
  const needsPartner = s.group === 'ether' || s.group === 'ester';
  const r = nameStructure(s);
  const v = r.ok ? r.value : null;
  const pubchem = v ? pubchemNameOf(v.name) : null;
  const formula = v ? molecularFormula(s) : '';

  const summary = v ? `${v.name} · สูตรโมเลกุล ${prettyFormula(formula)} · ${condensedFormula(s, v.principalChain)}` : r.ok ? '' : r.reasonTh;
  const readouts: Readout[] = v
    ? [
        { label: 'ชื่อ IUPAC', value: v.name, highlight: true },
        { label: 'สูตรโมเลกุล', value: prettyFormula(formula) },
        { label: 'สูตรโครงสร้างแบบย่อ', value: condensedFormula(s, v.principalChain) },
        ...(pubchem ? [{ label: 'ชื่อที่ PubChem ใช้ (เสริม)', value: pubchem }] : []),
      ]
    : [{ label: 'ผล', value: 'ตั้งชื่อไม่ได้' }];

  return (
    <SimulatorShell
      meta={meta}
      summary={summary}
      readouts={readouts}
      presets={PRESETS}
      activePreset={preset}
      onPreset={(id) => {
        setPreset(id);
        setS(NAMER_PRESETS.find((p) => p.id === id)!.structure);
      }}
      equations={[
        'เลือกโซ่หลักที่ยาวที่สุดที่มีหมู่ฟังก์ชันหลัก แล้วนับเลขให้หมู่ฟังก์ชันได้ตำแหน่งต่ำสุด',
        'ถ้าเท่ากัน ให้พันธะคู่หรือพันธะสามได้ตำแหน่งต่ำสุด แล้วจึงให้หมู่แทนที่ได้ตำแหน่งต่ำสุด',
        'หมู่แทนที่เรียงตามตัวอักษร (ไม่นับ di-, tri-, tetra-)',
        'รองรับโซ่เปิด 1–10 คาร์บอน พันธะคู่หรือสาม 1 ตำแหน่ง หมู่ฟังก์ชันหลัก 1 หมู่ และหมู่แทนที่ไม่เกิน 4 หมู่',
      ]}
      extraControls={
        <div className="grid gap-4">
          <Slider label="จำนวนคาร์บอนในโซ่หลัก" value={s.chainLength} min={1} max={10} step={1} onChange={(n) => {
              setPreset(null);
              setS((x) => resizeChain(x, n));
            }} />
          <ChoiceGroup<Bond>
            legend="พันธะในโซ่"
            value={bond}
            options={[
              { id: 'single', label: 'เดี่ยวทั้งหมด' },
              { id: 'double', label: 'มีพันธะคู่ 1 ตำแหน่ง' },
              { id: 'triple', label: 'มีพันธะสาม 1 ตำแหน่ง' },
            ]}
            onChange={(b) => set({ ...(b === 'single' ? { multipleBond: undefined } : { multipleBond: { position: s.multipleBond?.position ?? 1, order: b === 'double' ? 2 : 3 } }) })}
          />
          {s.multipleBond && s.chainLength >= 2 && (
            <Slider label="พันธะอยู่ระหว่างคาร์บอนตำแหน่ง" value={Math.min(s.multipleBond.position, s.chainLength - 1)} min={1} max={Math.max(1, s.chainLength - 1)} step={1} description={`C${s.multipleBond.position} กับ C${s.multipleBond.position + 1}`} onChange={(p) => set({ multipleBond: { ...s.multipleBond!, position: p } })} />
          )}
          <label className="grid gap-1 text-[0.9rem] font-medium">
            หมู่ฟังก์ชันหลัก
            <select value={s.group} onChange={(e) => set({ group: e.target.value as FunctionalGroup, groupPosition: e.target.value === 'ketone' ? 2 : 1, groupPartnerLength: 1 })} className={SELECT}>
              {(Object.keys(GROUP_TH) as FunctionalGroup[]).map((g) => (
                <option key={g} value={g}>
                  {GROUP_TH[g]}
                </option>
              ))}
            </select>
          </label>
          {needsPosition && <Slider label="ตำแหน่งของหมู่ฟังก์ชัน" value={s.groupPosition ?? 1} min={1} max={s.chainLength} step={1} onChange={(p) => set({ groupPosition: p })} />}
          {needsPartner && <Slider label={s.group === 'ether' ? 'คาร์บอนของหมู่แอลคอกซี (–O–R)' : 'คาร์บอนของส่วนแอลคิล (–O–R)'} value={s.groupPartnerLength ?? 1} min={1} max={6} step={1} onChange={(m) => set({ groupPartnerLength: m })} />}
          <fieldset className="grid gap-2">
            <legend className="mb-1 text-[0.85rem] font-semibold text-muted">หมู่แทนที่ (สูงสุด 4)</legend>
            {s.substituents.map((x, i) => (
              <div key={i} className="grid grid-cols-[1fr_auto_auto] items-center gap-2">
                <select aria-label={`หมู่แทนที่ที่ ${i + 1}`} value={x.kind} onChange={(e) => set({ substituents: s.substituents.map((y, j) => (j === i ? { ...y, kind: e.target.value as Substituent } : y)) })} className={SELECT}>
                  {(Object.keys(SUBSTITUENT_TH) as Substituent[]).map((k) => (
                    <option key={k} value={k}>
                      {SUBSTITUENT_TH[k]}
                    </option>
                  ))}
                </select>
                <select aria-label={`ตำแหน่งของหมู่แทนที่ที่ ${i + 1}`} value={x.position} onChange={(e) => set({ substituents: s.substituents.map((y, j) => (j === i ? { ...y, position: Number(e.target.value) } : y)) })} className={SELECT}>
                  {Array.from({ length: s.chainLength }, (_, k) => (
                    <option key={k} value={k + 1}>
                      C{k + 1}
                    </option>
                  ))}
                </select>
                <Button variant="outline" size="sm" onClick={() => set({ substituents: s.substituents.filter((_, j) => j !== i) })}>
                  ลบ
                </Button>
              </div>
            ))}
            {s.substituents.length < 4 && (
              <Button variant="outline" size="sm" onClick={() => set({ substituents: [...s.substituents, { kind: 'methyl', position: Math.min(2, s.chainLength) }] })}>
                เพิ่มหมู่แทนที่
              </Button>
            )}
          </fieldset>
        </div>
      }
    >
      {v ? (
        <>
          <p className="text-center">
            <span className="block text-[1.6rem] font-bold break-words">{v.name}</span>
            {pubchem && <span className="block text-[0.95rem] text-muted">PubChem ใช้ชื่อ {pubchem} (เสริม)</span>}
          </p>
          <Drawing s={s} chain={v.principalChain} />
          {v.mayHaveGeometricIsomers && (
            <p className="rounded-sm border border-line px-3 py-2 text-[0.92rem]">โครงสร้างนี้มีไอโซเมอร์เรขาคณิต (ซิส-ทรานส์) ได้ เพราะคาร์บอนแต่ละอะตอมของพันธะคู่มีหมู่ที่ต่างกัน 2 หมู่ เครื่องนี้ไม่ระบุว่าเป็นแบบใด</p>
          )}
          <ol className="grid list-decimal gap-1 pl-6 text-[0.95rem]">
            {v.steps.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ol>
        </>
      ) : (
        <p role="status" className="rounded-sm border border-line-strong bg-surface-2 px-3 py-2 text-[0.95rem]">
          {r.ok ? '' : r.reasonTh}
        </p>
      )}
    </SimulatorShell>
  );
}
