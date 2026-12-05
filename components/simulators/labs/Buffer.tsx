'use client';

import { useState } from 'react';
import { Slider } from '@/components/ui/Slider';
import { BUFFER_PAIRS } from '@/lib/simulators/buffer-pairs';
import { bufferPoint, ph2 } from '@/lib/simulators/acid-base';
import { getSimulator } from '@/lib/simulators/registry';
import type { Preset, Readout } from '@/lib/simulators/types';
import { Plot } from '../Plot';
import { SimulatorShell } from '../SimulatorShell';

const PRESETS: Preset[] = BUFFER_PAIRS.map((p) => ({ id: p.id, label: p.labelTh, values: {} }));
const RANGE = 0.15;

export default function Buffer() {
  const meta = getSimulator('buffer')!;
  const [pairId, setPairId] = useState(BUFFER_PAIRS[0]?.id ?? '');
  const [added, setAdded] = useState(0);
  const pair = BUFFER_PAIRS.find((p) => p.id === pairId) ?? BUFFER_PAIRS[0];
  if (!pair) return null;

  const r = bufferPoint(pair, added);
  const xs = Array.from({ length: 61 }, (_, i) => -RANGE + (2 * RANGE * i) / 60);
  const pts = xs.map((x) => bufferPoint(pair, x)).filter((p) => p.ok).map((p) => (p as { ok: true; value: { added: number; bufferPH: number; waterPH: number } }).value);
  const what = added > 0 ? `เติมกรดแก่ (HCl) ${added.toFixed(3)} mol` : added < 0 ? `เติมเบสแก่ (NaOH) ${(-added).toFixed(3)} mol` : 'ยังไม่เติม';

  const summary = r.ok
    ? `${pair.labelTh} 1 dm³ เทียบกับน้ำ 1 dm³ · ${what} · pH บัฟเฟอร์ ${ph2(r.value.bufferPH)} น้ำ ${ph2(r.value.waterPH)}${r.value.broken ? ' · บัฟเฟอร์แตกแล้ว' : ''}`
    : r.reasonTh;
  const readouts: Readout[] = r.ok
    ? [
        { label: 'สิ่งที่เติม', value: what },
        { label: 'pH ของบัฟเฟอร์ (เสริม)', value: ph2(r.value.bufferPH), highlight: true },
        { label: 'pH ของน้ำบริสุทธิ์ (เสริม)', value: ph2(r.value.waterPH) },
      ]
    : [{ label: 'ผล', value: 'คำนวณไม่ได้' }];

  return (
    <SimulatorShell
      meta={meta}
      summary={summary}
      readouts={readouts}
      presets={PRESETS}
      activePreset={pairId}
      onPreset={(id) => {
        setPairId(id);
        setAdded(0);
      }}
      equations={[
        'บัฟเฟอร์ = กรดอ่อนกับเกลือของกรดอ่อนนั้น หรือเบสอ่อนกับเกลือของเบสอ่อนนั้น',
        'ส่วนที่เป็นเบสรับ H₃O⁺ ที่เติมเข้ามา ส่วนที่เป็นกรดรับ OH⁻ ที่เติมเข้ามา pH จึงเปลี่ยนน้อย',
        'เมื่อกรดหรือเบสที่เติมมากกว่าส่วนที่รับไว้ บัฟเฟอร์ "แตก" และ pH เปลี่ยนมาก',
        'ตัวเลข pH เป็นส่วนเสริม คำนวณแบบไม่ประมาณ (ไม่ใช้สมการเฮนเดอร์สัน-แฮสเซลบาลค์)',
      ]}
      extraControls={
        <div className="grid gap-4">
          <Slider label="เติมกรดแก่ (+) หรือเบสแก่ (−)" value={added} min={-RANGE} max={RANGE} step={0.005} decimals={3} unit="mol" onChange={setAdded} />
          <p className="text-[0.88rem] text-muted">
            ในบัฟเฟอร์ 1 dm³ มีกรดอ่อนหรือเบสอ่อน {pair.cWeak} mol และเกลือ {pair.cSalt} mol
          </p>
        </div>
      }
    >
      {r.ok && r.value.broken && (
        <p role="status" className="rounded-sm border border-line-strong bg-surface-2 px-3 py-2 text-[0.95rem] font-semibold">
          บัฟเฟอร์แตกแล้ว: {added > 0 ? 'กรดที่เติมมากกว่าส่วนที่เป็นเบสในบัฟเฟอร์' : 'เบสที่เติมมากกว่าส่วนที่เป็นกรดในบัฟเฟอร์'} pH จึงเปลี่ยนมาก
        </p>
      )}
      <Plot
        title={`pH เมื่อเติมกรดหรือเบส: ${pair.labelTh} เทียบกับน้ำ`}
        desc={summary}
        xLabel="กรดแก่ที่เติม (mol) · ค่าลบคือเบสแก่"
        yLabel="pH (เสริม)"
        xDomain={[-RANGE, RANGE]}
        yDomain={[0, 14]}
        series={[
          { id: 'buffer', label: 'บัฟเฟอร์', points: pts.map((p) => [p.added, p.bufferPH] as [number, number]) },
          { id: 'water', label: 'น้ำ', points: pts.map((p) => [p.added, p.waterPH] as [number, number]) },
        ]}
        markers={[{ x: added, label: 'ตอนนี้' }]}
        formatX={(x) => x.toFixed(2)}
      />
    </SimulatorShell>
  );
}
