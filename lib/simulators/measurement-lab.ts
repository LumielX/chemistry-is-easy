/** Pure helpers for the measurement-lab simulator (the sentences screen readers hear). */
import { instrument as byId, type Instrument } from '@/lib/chemistry-engine/data/instruments';
import { bestInstrumentFor, canUseFor, readInstrument } from '@/lib/chemistry-engine/measurement';

/** The jobs offered in "เลือกอุปกรณ์" mode. */
export const SELECTION_TASKS: readonly { id: string; volume: number; use: 'delivery' | 'contain'; label: string }[] = [
  { id: 't25', volume: 25, use: 'delivery', label: 'ถ่ายสารละลาย 25.00 mL ลงขวดรูปกรวยเพื่อไทเทรต' },
  { id: 't250', volume: 250, use: 'contain', label: 'เตรียมสารละลายให้มีปริมาตร 250.0 mL พอดี' },
  { id: 't37', volume: 37.5, use: 'delivery', label: 'หยดสารละลายออกไป 37.5 mL โดยรู้ปริมาตรที่ใช้' },
];

const fmt = (n: number) => String(Number(n.toPrecision(6)));

export function measurementSummary({ inst, level, checked }: { inst: Instrument; level: number; checked: { ok: boolean; typed: string } | null }): string {
  const r = readInstrument(inst, level);
  if (inst.kind === 'balance') {
    const head = `${inst.nameTh} แสดงผลละเอียดถึง ${fmt(inst.division!)} g บันทึกทุกหลักที่หน้าจอแสดง`;
    if (!checked) return head;
    return `${head} ค่าที่ถูกคือ ${r.reading} g (เลขนัยสำคัญ ${r.sigFigs} ตัว) คุณพิมพ์ ${checked.typed} ${checked.ok ? 'ถูกต้อง' : 'ยังไม่ถูก'}`;
  }
  const head = `${inst.nameTh} มีขีดสเกลช่องละ ${fmt(inst.division!)} mL จึงประมาณค่าได้ถึง ${fmt(r.estimatedPlace)} mL โดยอ่านที่จุดต่ำสุดของส่วนโค้งในระดับสายตา`;
  if (!checked) return head;
  return (
    `${head} ค่าที่อ่านได้คือ ${r.reading} mL (เลขนัยสำคัญ ${r.sigFigs} ตัว หลักสุดท้ายเป็นหลักที่ประมาณ)` +
    `${r.tolerance !== null ? ` ค่าคลาดเคลื่อนที่ยอมรับของอุปกรณ์ Class A คือ ±${fmt(r.tolerance)} mL` : ''}` +
    ` คุณพิมพ์ ${checked.typed} ${checked.ok ? 'ถูกต้อง' : 'ยังไม่ถูก'}`
  );
}

export function selectionSummary(volume: number, use: 'delivery' | 'contain', chosenId: string): string {
  const chosen = byId(chosenId);
  const best = bestInstrumentFor(volume, use);
  const task = `${use === 'delivery' ? 'ถ่ายของเหลว' : 'เตรียมสารละลายให้มีปริมาตร'} ${volume} mL`;
  if (chosen.id === best.id) {
    return `${chosen.nameTh} เหมาะที่สุดสำหรับงาน${task} เพราะค่าคลาดเคลื่อนที่ยอมรับน้อยที่สุด (±${fmt(best.toleranceClassA!)} mL)`;
  }
  const why = !canUseFor(chosen, volume, use)
    ? `${chosen.nameTh} ใช้กับงานนี้ไม่ได้`
    : `${chosen.nameTh} ใช้ได้ แต่คลาดเคลื่อนได้ถึง ±${fmt(chosen.toleranceClassA!)} mL`;
  return `${why} อุปกรณ์ที่เหมาะที่สุดสำหรับงาน${task} คือ ${best.nameTh} (±${fmt(best.toleranceClassA!)} mL)`;
}
