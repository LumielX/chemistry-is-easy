'use client';

import { useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Slider } from '@/components/ui/Slider';
import { effectiveEa, type Surface } from '@/lib/chemistry-engine/collision';
import {
  CATALYST_NOTE,
  COLLISION_LABEL,
  COLLISION_PRESETS,
  B_COUNT,
  ENERGY_UNIT,
  MAX_SECONDS,
  MEASURE_SECONDS,
  START,
  SURFACE_TH,
  advance,
  collisionSummary,
  finished,
  newRun,
  presetSettings,
  runStats,
  settingsText,
  type CollisionSettings,
  type RunState,
  type RunStats,
} from '@/lib/simulators/collision-model';
import { getSimulator } from '@/lib/simulators/registry';
import type { FrameEnv, Preset, Readout } from '@/lib/simulators/types';
import { ChoiceGroup, TransportControls } from '../Controls';
import { Plot } from '../Plot';
import { SimCanvas } from '../SimCanvas';
import { SimulatorShell } from '../SimulatorShell';

const PRESETS: Preset[] = COLLISION_PRESETS.map((p) => ({ id: p.id, label: p.label, description: p.description, values: {} }));
const STATS_EVERY = 0.25; // seconds of model time between React updates of the numbers
const FLASH_SECONDS = 0.5;
const MAX_ROWS = 6;

interface Live {
  run: RunState;
  key: string;
  flashes: { x: number; y: number; t: number }[];
  lastStats: number;
}

interface Row {
  id: number;
  text: string;
  c: number;
}

const settingsKey = (s: CollisionSettings, seed: number) => JSON.stringify([s, seed]);

export default function CollisionModel() {
  const meta = getSimulator('collision-model')!;
  const [settings, setSettings] = useState<CollisionSettings>(START);
  const [preset, setPreset] = useState<string | null>('start');
  const [seed, setSeed] = useState(1);
  const [running, setRunning] = useState(true);
  const [stats, setStats] = useState<RunStats | null>(null);
  const [history, setHistory] = useState<{ a: [number, number][]; c: [number, number][] }>({ a: [[0, START.a]], c: [[0, 0]] });
  const [rows, setRows] = useState<Row[]>([]);
  const liveRef = useRef<Live | null>(null);
  const key = settingsKey(settings, seed);

  /** The run for the current settings (a new one whenever the settings or the seed change). */
  const ensure = (): Live => {
    if (!liveRef.current || liveRef.current.key !== key) {
      liveRef.current = { run: newRun(settings, seed), key, flashes: [], lastStats: 0 };
    }
    return liveRef.current;
  };

  /** Copies the run's numbers into React state, and adds the 10-second result to the table once. */
  const publish = (live: Live) => {
    const { run } = live;
    setStats(runStats(run));
    setHistory({ a: run.aHistory.slice(), c: run.cHistory.slice() });
    if (run.cAtMeasure !== null) {
      const c = run.cAtMeasure;
      const id = seed;
      const text = settingsText(settings);
      setRows((rs) => (rs.some((r) => r.id === id && r.text === text) ? rs : [{ id, text, c }, ...rs].slice(0, MAX_ROWS)));
    }
  };

  const step = (live: Live, dt: number) => {
    const before = live.run.reactor.c.length;
    advance(live.run, dt);
    const c = live.run.reactor.c;
    for (let i = before; i < c.length; i++) live.flashes.push({ x: c[i]!.x, y: c[i]!.y, t: live.run.reactor.time });
  };

  const draw = ({ ctx, width, height, dt, colors }: FrameEnv) => {
    const live = ensure();
    const r = live.run.reactor;
    if (running && dt > 0 && !finished(live.run)) {
      step(live, Math.min(dt, 0.1));
      if (r.time - live.lastStats >= STATS_EVERY || finished(live.run)) {
        live.lastStats = r.time;
        publish(live);
      }
    }
    const scale = Math.min(width / r.width, height / r.height);
    const ox = (width - r.width * scale) / 2;
    const oy = (height - r.height * scale) / 2;
    const X = (x: number) => ox + x * scale;
    const Y = (y: number) => oy + y * scale;
    const rad = r.radius * scale;

    ctx.strokeStyle = colors.borderStrong;
    ctx.lineWidth = 2;
    ctx.strokeRect(ox, oy, r.width * scale, r.height * scale);

    // B: the solid, drawn as touching squares.
    ctx.fillStyle = colors.series[2] ?? colors.secondary;
    for (const b of r.b) if (b.alive) ctx.fillRect(X(b.x) - rad, Y(b.y) - rad, 2 * rad - 1, 2 * rad - 1);

    // C: products.
    ctx.fillStyle = colors.primary;
    for (const p of r.c) {
      ctx.beginPath();
      ctx.arc(X(p.x), Y(p.y), rad * 0.85, 0, Math.PI * 2);
      ctx.fill();
    }

    // A: circles with the reactive side drawn as a thick arc.
    const half = ((r.orientationWindow / 2) * Math.PI) / 180;
    for (const p of r.a) {
      ctx.fillStyle = colors.series[0] ?? colors.accent;
      ctx.beginPath();
      ctx.arc(X(p.x), Y(p.y), rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = colors.text;
      ctx.lineWidth = Math.max(2, rad * 0.4);
      ctx.beginPath();
      if (half >= Math.PI) ctx.arc(X(p.x), Y(p.y), rad, 0, Math.PI * 2);
      else ctx.arc(X(p.x), Y(p.y), rad, p.angle - half, p.angle + half);
      ctx.stroke();
    }

    // A ring where C has just formed.
    live.flashes = live.flashes.filter((f) => r.time - f.t < FLASH_SECONDS);
    ctx.strokeStyle = colors.warn;
    ctx.lineWidth = 2;
    for (const f of live.flashes) {
      const k = (r.time - f.t) / FLASH_SECONDS;
      ctx.globalAlpha = 1 - k;
      ctx.beginPath();
      ctx.arc(X(f.x), Y(f.y), rad * (1.5 + 2 * k), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  };

  const change = (patch: Partial<CollisionSettings>) => {
    setPreset(null);
    setSettings((s) => ({ ...s, ...patch }));
    setStats(null);
    setHistory({ a: [[0, patch.a ?? settings.a]], c: [[0, 0]] });
  };

  const restart = () => {
    setSeed((x) => x + 1);
    setStats(null);
    setHistory({ a: [[0, settings.a]], c: [[0, 0]] });
    setRunning(true);
  };

  const skip = () => {
    const live = ensure();
    step(live, MEASURE_SECONDS);
    live.lastStats = live.run.reactor.time;
    publish(live);
  };

  const ea = effectiveEa(settings);
  const f = (x: number | null | undefined, d = 1) => (x === null || x === undefined ? '–' : x.toFixed(d));
  const readouts: Readout[] = [
    { label: 'เวลา (ในแบบจำลอง)', value: f(stats?.time ?? 0), unit: 's' },
    { label: 'A ที่เหลือ', value: String(stats?.aLeft ?? settings.a), unit: 'อนุภาค' },
    { label: 'C ที่เกิดขึ้น', value: String(stats?.cFormed ?? 0), unit: 'อนุภาค' },
    { label: 'จำนวนครั้งที่ A ชน B', value: String(stats?.collisions ?? 0) },
    { label: 'การชนที่ทำให้เกิด C', value: f(stats?.effectivePct), unit: '%' },
    { label: 'อัตราการเกิด C เฉลี่ยตั้งแต่เริ่ม', value: f(stats?.meanRate, 2), unit: 'อนุภาค/s', highlight: true, hint: 'จำนวน C ที่เกิด ÷ เวลา' },
  ];
  const tEnd = Math.max(MEASURE_SECONDS, stats?.time ?? 0);

  return (
    <SimulatorShell
      meta={meta}
      summary={collisionSummary(settings)}
      readouts={readouts}
      presets={PRESETS}
      activePreset={preset}
      onPreset={(id) => {
        setPreset(id);
        const s = presetSettings(id);
        setSettings(s);
        setStats(null);
        setHistory({ a: [[0, s.a]], c: [[0, 0]] });
        setRunning(true);
      }}
      equations={[
        'C เกิดเมื่อ (1) A หันด้านที่ทำปฏิกิริยา (เส้นหนา) เข้าชน B และ (2) พลังงานชน ≥ Ea',
        'อัตราการเกิด C เฉลี่ย = จำนวน C ที่เกิดขึ้น ÷ เวลา',
        `แบบจำลอง ${COLLISION_LABEL}: B เป็นของแข็ง A เคลื่อนที่และไม่ชนกันเอง พลังงานเป็น${ENERGY_UNIT} (ที่ 300 K พลังงานเฉลี่ยของ A เท่ากับ 1 หน่วย)`,
        CATALYST_NOTE,
      ]}
      extraControls={
        <div className="grid gap-4">
          <Slider label="จำนวน A (ความเข้มข้น)" value={settings.a} min={10} max={150} step={10} unit="อนุภาค" onChange={(v) => change({ a: v })} />
          <Slider label="อุณหภูมิ" value={settings.temperature} min={250} max={600} step={10} unit="K" onChange={(v) => change({ temperature: v })} />
          <Slider label={`พลังงานก่อกัมมันต์ Ea (${ENERGY_UNIT})`} value={settings.activationEnergy} min={0} max={6} step={0.5} decimals={1} onChange={(v) => change({ activationEnergy: v })} />
          <Slider label="ขนาดด้านที่ทำปฏิกิริยาของ A" value={settings.orientationWindow} min={30} max={360} step={30} unit="°" onChange={(v) => change({ orientationWindow: v })} />
          <ChoiceGroup<Surface>
            legend={`B (${B_COUNT} อนุภาค)`}
            value={settings.surface}
            options={(['lump', 'pieces'] as const).map((id) => ({ id, label: SURFACE_TH[id] }))}
            onChange={(v) => change({ surface: v })}
          />
          <ChoiceGroup<'no' | 'yes'>
            legend="ตัวเร่งปฏิกิริยา"
            value={settings.catalyst ? 'yes' : 'no'}
            options={[
              { id: 'no', label: 'ไม่มี' },
              { id: 'yes', label: `มี (Ea เหลือ ${ea.toFixed(1)})` },
            ]}
            onChange={(v) => change({ catalyst: v === 'yes' })}
          />
        </div>
      }
    >
      <SimCanvas draw={draw} animate={running} resetKey={key} label={`กล่องแบบจำลอง ${COLLISION_LABEL}: A ${stats?.aLeft ?? settings.a} อนุภาค B เป็น${SURFACE_TH[settings.surface]} และ C ${stats?.cFormed ?? 0} อนุภาค`} aspect={4 / 3} minHeight={240} />
      <ul className="flex flex-wrap gap-x-5 gap-y-1 text-[0.9rem]" aria-label="สัญลักษณ์ในภาพ">
        <li className="flex items-center gap-2">
          <span aria-hidden className="inline-block size-3.5 rounded-full border-2 border-[var(--text)]" style={{ background: 'var(--strand-quantities)' }} />A (เส้นหนา = ด้านที่ทำปฏิกิริยา)
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden className="inline-block size-3.5" style={{ background: 'var(--strand-structure)' }} />B (ของแข็ง)
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden className="inline-block size-3.5 rounded-full" style={{ background: 'var(--primary)' }} />C (ผลิตภัณฑ์)
        </li>
      </ul>
      <div className="flex flex-wrap gap-2">
        <TransportControls running={running} onToggle={() => setRunning((x) => !x)} onReset={restart} />
        <Button variant="outline" icon="play" onClick={skip}>
          เดินหน้า {MEASURE_SECONDS} วินาที
        </Button>
      </div>
      {stats && stats.time >= MAX_SECONDS - 1e-6 && <p className="text-[0.9rem] text-muted">ครบ {MAX_SECONDS} วินาทีแล้ว กด &quot;เริ่มใหม่&quot; เพื่อจำลองอีกรอบ</p>}
      <Plot
        title="จำนวน A และ C กับเวลา (จากการจำลอง)"
        desc={`A ลดลงและ C เพิ่มขึ้นตามเวลา ตอนนี้ A เหลือ ${stats?.aLeft ?? settings.a} และ C ${stats?.cFormed ?? 0} อนุภาค`}
        xLabel="เวลา (s)"
        yLabel="จำนวนอนุภาค"
        xDomain={[0, tEnd]}
        yDomain={[0, Math.max(settings.a, 10)]}
        series={[
          { id: 'a', label: 'A', points: history.a },
          { id: 'c', label: 'C', points: history.c },
        ]}
      />
      <div className="overflow-x-auto">
        <table className="w-full min-w-[22rem] text-[0.9rem]">
          <caption className="mb-1 text-left text-[0.85rem] font-semibold text-muted">C ที่เกิดใน {MEASURE_SECONDS} วินาทีแรกของแต่ละรอบ (ใช้เทียบปัจจัย)</caption>
          <thead>
            <tr className="border-b border-line text-left text-muted">
              <th scope="col" className="py-1 pr-2 font-medium">ภาวะ</th>
              <th scope="col" className="py-1 font-medium">C (อนุภาค)</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={2} className="py-1 text-muted">ยังไม่มีรอบที่ครบ {MEASURE_SECONDS} วินาที</td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={`${row.id}-${row.text}`} className="border-b border-line last:border-0">
                  <td className="py-1 pr-2">{row.text}</td>
                  <td className="cie-num py-1">{row.c}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <p className="text-[0.85rem] text-muted">
        แต่ละรอบสุ่มตำแหน่งและความเร็วต่างกัน ผลจึงต่างกันได้บ้าง ลองเทียบหลายรอบ
      </p>
    </SimulatorShell>
  );
}
