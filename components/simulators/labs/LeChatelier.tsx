'use client';

import { useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EQUILIBRIUM_SYSTEMS } from '@/lib/chemistry-engine/data/equilibria';
import { participants } from '@/lib/chemistry-engine/equilibrium';
import { prettyFormula } from '@/lib/chemistry-engine/formula/pretty';
import { fmt } from '@/lib/simulators/ice-table';
import { ARROW, DIRECTION_TH, applyChange, initialState, trendCurve, type Change, type ChangeOutcome, type EqState } from '@/lib/simulators/le-chatelier';
import { getSimulator } from '@/lib/simulators/registry';
import type { Preset, Readout } from '@/lib/simulators/types';
import { Plot } from '../Plot';
import { SimulatorShell } from '../SimulatorShell';

const PRESETS: Preset[] = EQUILIBRIUM_SYSTEMS.map((s) => ({ id: s.id, label: s.labelTh, description: s.noteTh, values: {} }));

/** Plain-text equation with ⇌ for screen readers and headings. */
function equationText(id: string): string {
  const sys = EQUILIBRIUM_SYSTEMS.find((s) => s.id === id)!;
  const e = sys.equation as { reactants: { formula: string; coef?: number }[]; products: { formula: string; coef?: number }[] };
  const side = (xs: typeof e.reactants) => xs.map((x) => `${x.coef && x.coef > 1 ? x.coef : ''}${prettyFormula(x.formula)}`).join(' + ');
  return `${side(e.reactants)} ⇌ ${side(e.products)}`;
}

export default function LeChatelier() {
  const meta = getSimulator('le-chatelier')!;
  const [sysId, setSysId] = useState(EQUILIBRIUM_SYSTEMS[0]!.id);
  const sys = EQUILIBRIUM_SYSTEMS.find((s) => s.id === sysId)!;
  const start = initialState(sys);
  const [state, setState] = useState<EqState | null>(start.ok ? start.value : null);
  const [last, setLast] = useState<{ before: EqState; outcome: ChangeOutcome; label: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const parts = participants(sys.equation);

  const pick = (id: string) => {
    const s = EQUILIBRIUM_SYSTEMS.find((x) => x.id === id)!;
    const r = initialState(s);
    setSysId(id);
    setState(r.ok ? r.value : null);
    setLast(null);
    setError(r.ok ? null : r.reasonTh);
  };

  const act = (change: Change, label: string) => {
    if (!state) return;
    const r = applyChange(sys, state, change);
    if (!r.ok) {
      setError(r.reasonTh);
      return;
    }
    setError(null);
    setLast({ before: state, outcome: r.value, label });
    if (r.value.next) setState({ T: r.value.T, K: r.value.K, conc: r.value.next });
  };

  const o = last?.outcome;
  const summary = !state
    ? (error ?? 'คำนวณสมดุลเริ่มต้นไม่ได้')
    : o
      ? `${last!.label}: ${o.explanationTh}`
      : `${sys.labelTh} ที่ ${state.T} K มีค่า K = ${fmt(state.K)} อยู่ในภาวะสมดุล ลองเปลี่ยนภาวะด้วยปุ่มด้านข้าง`;

  const readouts: Readout[] = state
    ? [
        ...parts.map((p) => ({
          label: `[${prettyFormula(p.formula)}]`,
          value: fmt(state.conc[p.formula] ?? 0),
          unit: 'mol/dm³',
          ...(last && o?.next ? { hint: `ก่อนเปลี่ยน ${fmt(last.before.conc[p.formula] ?? 0)} · ทันทีหลังเปลี่ยน ${fmt(o.disturbed[p.formula] ?? 0)}` } : {}),
        })),
        { label: 'อุณหภูมิ', value: String(state.T), unit: 'K' },
        { label: 'K', value: fmt(state.K), highlight: true },
        ...(o && Number.isFinite(o.Q) ? [{ label: 'Q ทันทีหลังเปลี่ยน', value: fmt(o.Q), highlight: true }] : []),
      ]
    : [{ label: 'ผล', value: 'คำนวณไม่ได้' }];

  const hotter = sys.ks.find((k) => state && k.T > state.T);
  const colder = [...sys.ks].reverse().find((k) => state && k.T < state.T);
  const tStep = 50;

  const series =
    last && o?.next
      ? parts.slice(0, 4).map((p) => ({
          id: p.formula,
          label: `[${prettyFormula(p.formula)}]`,
          points: trendCurve(last.before.conc[p.formula] ?? 0, o.disturbed[p.formula] ?? 0, o.next![p.formula] ?? 0),
        }))
      : [];
  const yMax = Math.max(0.1, ...series.flatMap((s) => s.points.map((p) => p[1]))) * 1.1;

  return (
    <SimulatorShell
      meta={meta}
      summary={summary}
      readouts={readouts}
      presets={PRESETS}
      activePreset={sysId}
      onPreset={pick}
      equations={[
        'Q < K: สมดุลเลื่อนไปทางขวา · Q > K: เลื่อนไปทางซ้าย · Q = K: ไม่เลื่อน',
        'เปลี่ยนความเข้มข้นหรือปริมาตร: K เท่าเดิม · เปลี่ยนอุณหภูมิ: K เปลี่ยน',
        'เครื่องนี้ใช้ค่า K เฉพาะที่อุณหภูมิที่แหล่งระบุ ไม่คำนวณค่า K ที่อุณหภูมิอื่น',
        'เส้นกราฟหลังการเปลี่ยนเป็นภาพแสดงแนวโน้ม แกนเวลาไม่ใช่เวลาจริง',
      ]}
      extraControls={
        state && (
          <div className="grid gap-4">
            <fieldset className="grid gap-2">
              <legend className="mb-1 text-[0.85rem] font-semibold text-muted">ความเข้มข้น</legend>
              {parts.map((p) => {
                const c = state.conc[p.formula] ?? 0;
                const amount = Number(Math.max(0.05, c * 0.5).toPrecision(2));
                return (
                  <div key={p.formula} className="grid grid-cols-2 gap-2">
                    <Button variant="outline" size="sm" onClick={() => act({ kind: 'add', species: p.formula, amount }, `เติม ${prettyFormula(p.formula)} ${fmt(amount)} mol/dm³`)}>
                      เติม {prettyFormula(p.formula)}
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => act({ kind: 'remove', species: p.formula, fraction: 0.5 }, `ดึง ${prettyFormula(p.formula)} ออกครึ่งหนึ่ง`)}>
                      ดึง {prettyFormula(p.formula)} ออก
                    </Button>
                  </div>
                );
              })}
            </fieldset>
            <fieldset className="grid grid-cols-2 gap-2">
              <legend className="mb-1 text-[0.85rem] font-semibold text-muted">ปริมาตร (แก๊ส)</legend>
              <Button variant="outline" size="sm" onClick={() => act({ kind: 'volume', factor: 0.5 }, 'ลดปริมาตรครึ่งหนึ่ง')}>
                ลดปริมาตร ½
              </Button>
              <Button variant="outline" size="sm" onClick={() => act({ kind: 'volume', factor: 2 }, 'เพิ่มปริมาตร 2 เท่า')}>
                เพิ่มปริมาตร 2 เท่า
              </Button>
            </fieldset>
            <fieldset className="grid grid-cols-2 gap-2">
              <legend className="mb-1 text-[0.85rem] font-semibold text-muted">อุณหภูมิ</legend>
              <Button variant="outline" size="sm" onClick={() => act({ kind: 'temperature', T: hotter?.T ?? state.T + tStep }, `เพิ่มอุณหภูมิเป็น ${hotter?.T ?? state.T + tStep} K`)}>
                เพิ่มเป็น {hotter?.T ?? state.T + tStep} K
              </Button>
              <Button variant="outline" size="sm" onClick={() => act({ kind: 'temperature', T: colder?.T ?? state.T - tStep }, `ลดอุณหภูมิเป็น ${colder?.T ?? state.T - tStep} K`)}>
                ลดเป็น {colder?.T ?? state.T - tStep} K
              </Button>
            </fieldset>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" size="sm" onClick={() => act({ kind: 'catalyst' }, 'ใส่ตัวเร่งปฏิกิริยา')}>
                ใส่ตัวเร่ง
              </Button>
              <Button variant="secondary" size="sm" icon="reset" onClick={() => pick(sysId)}>
                เริ่มใหม่
              </Button>
            </div>
          </div>
        )
      }
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[1.05rem] font-semibold">
          {equationText(sysId)}
        </span>
        {sys.hypothetical ? <Badge tone="warn">ค่าสมมุติ</Badge> : <Badge tone="info">K จากแหล่งอ้างอิง</Badge>}
        <span className="text-[0.9rem] text-muted">ปฏิกิริยาไปข้างหน้า{sys.deltaH === 'endothermic' ? 'ดูดความร้อน (ΔH เป็นบวก)' : 'คายความร้อน (ΔH ติดลบ)'}</span>
      </div>
      {o && (
        <div role="status" className="flex items-center gap-4 rounded-md border border-line-strong bg-surface-2 px-4 py-3">
          <span aria-hidden className="text-[2.2rem] leading-none font-bold">
            {ARROW[o.direction]}
          </span>
          <p className="text-[0.95rem]">
            <span className="font-semibold">{DIRECTION_TH[o.direction]}</span>
            <br />
            {o.explanationTh}
          </p>
        </div>
      )}
      {error && (
        <p role="status" className="rounded-sm border border-line-strong bg-surface-2 px-3 py-2 text-[0.95rem]">
          {error}
        </p>
      )}
      {series.length > 0 ? (
        <Plot
          title={`ความเข้มข้นก่อนและหลัง: ${last!.label}`}
          desc={summary}
          xLabel="เวลา (ภาพแนวโน้ม ไม่มีหน่วย)"
          yLabel="ความเข้มข้น (mol/dm³)"
          xDomain={[0, 6]}
          yDomain={[0, yMax]}
          series={series}
          markers={[{ x: 1, label: 'เปลี่ยนภาวะ' }]}
        />
      ) : (
        <p className="text-[0.9rem] text-muted">{o && !o.next ? 'ไม่มีค่า K ที่อุณหภูมินี้ จึงไม่วาดกราฟ' : 'กดปุ่มเพื่อเปลี่ยนภาวะ แล้วดูกราฟความเข้มข้นก่อนและหลัง'}</p>
      )}
      {sys.source && (
        <p className="text-[0.85rem] text-muted">
          ที่มาของค่า K: <a href={sys.source.url} className="underline">{sys.source.title}</a> ({sys.source.publisher}, เข้าถึง {sys.source.accessed})
        </p>
      )}
    </SimulatorShell>
  );
}
