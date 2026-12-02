'use client';

import { useContext, type ReactNode } from 'react';
import { Icon } from '@/components/ui/Icon';
import { Slider } from '@/components/ui/Slider';
import type { ParamSpec, Preset, Readout, SimulatorMeta } from '@/lib/simulators/types';
import { SimHeadingLevel } from './heading';
import { LiveSummary } from './LiveSummary';
import { PresetPicker, ReadoutGrid, TransportControls } from './Controls';

export interface SimulatorShellProps {
  meta: SimulatorMeta;
  /** The picture: a <SimCanvas> or an inline SVG. */
  children: ReactNode;
  /** One sentence stating the current result — read out by screen readers (required). */
  summary: string;
  readouts: Readout[];
  params?: ParamSpec[];
  values?: Record<string, number>;
  onParamChange?: (key: string, value: number) => void;
  presets?: Preset[];
  activePreset?: string | null;
  onPreset?: (id: string) => void;
  transport?: { running: boolean; onToggle: () => void; onReset: () => void };
  /** Controls that are not sliders (selects, tabs, inputs). */
  extraControls?: ReactNode;
  /** The relationships the simulator computes, in plain text. */
  equations?: string[];
}

/**
 * The frame every simulator lives in. Order on phones: picture → result
 * sentence → readouts → controls; on wide screens the controls sit beside the picture.
 */
export function SimulatorShell({
  meta,
  children,
  summary,
  readouts,
  params = [],
  values = {},
  onParamChange,
  presets = [],
  activePreset = null,
  onPreset,
  transport,
  extraControls,
  equations,
}: SimulatorShellProps) {
  const Heading = useContext(SimHeadingLevel) === 2 ? 'h2' : 'h3';
  return (
    <section data-accent={meta.strand} aria-label={`เครื่องจำลอง: ${meta.title}`} className="overflow-hidden rounded-lg border border-line bg-surface shadow-sm">
      <header className="border-b border-line bg-surface-2 px-4 py-3 sm:px-5">
        <Heading className="flex items-center gap-2 text-[1.02rem] font-semibold">
          <Icon name="flask" size={18} className="shrink-0 text-accent-ink" />
          {meta.title}
        </Heading>
        <p className="mt-0.5 text-[0.88rem] text-muted">{meta.subtitle}</p>
      </header>

      <div className="grid gap-5 p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_min(340px,36%)]">
        <div className="grid min-w-0 content-start gap-3">
          {children}
          <LiveSummary text={summary} />
          <ReadoutGrid readouts={readouts} />
        </div>
        <div className="grid min-w-0 content-start gap-5">
          {transport ? <TransportControls {...transport} /> : null}
          {presets.length > 0 && onPreset ? <PresetPicker presets={presets} active={activePreset} onPick={onPreset} /> : null}
          {params.map((p) => (
            <Slider
              key={p.key}
              label={p.label}
              value={values[p.key] ?? p.default}
              min={p.min}
              max={p.max}
              step={p.step}
              unit={p.unit}
              decimals={p.decimals}
              description={p.description}
              onChange={(v) => onParamChange?.(p.key, v)}
            />
          ))}
          {extraControls}
          {equations?.length ? (
            <details className="rounded-sm border border-line bg-surface-2 px-3 py-2">
              <summary className="min-h-9 cursor-pointer py-1 text-[0.85rem] font-semibold text-muted">ความสัมพันธ์ที่ใช้คำนวณ</summary>
              <ul className="mt-1 grid gap-1 text-[0.88rem]">
                {equations.map((eq) => (
                  <li key={eq} className="cie-num">
                    {eq}
                  </li>
                ))}
              </ul>
            </details>
          ) : null}
          {meta.supplement?.length ? (
            <p className="flex gap-2 text-[0.82rem] text-muted">
              <Icon name="plus" size={16} className="mt-0.5 shrink-0" />
              <span>
                <strong className="font-semibold">เสริม: นอกหลักสูตร</strong> · {meta.supplement.join(' · ')}
              </span>
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
