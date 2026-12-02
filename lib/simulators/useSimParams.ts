'use client';

import { useCallback, useMemo, useState } from 'react';
import type { ParamSpec, Preset } from './types';

export interface SimParams {
  values: Record<string, number>;
  setValue: (key: string, value: number) => void;
  applyPreset: (id: string) => void;
  reset: () => void;
  activePreset: string | null;
  /** Changes on every reset/preset — pass to <SimCanvas resetKey>. */
  resetKey: number;
}

/**
 * Slider values live in React state (they change only when a person moves a
 * control). Anything that changes every frame lives in refs inside the simulator.
 */
export function useSimParams(specs: ParamSpec[], presets: Preset[] = []): SimParams {
  const specMap = useMemo(() => new Map(specs.map((s) => [s.key, s])), [specs]);
  const defaults = useMemo(() => {
    const base = Object.fromEntries(specs.map((s) => [s.key, s.default]));
    return presets[0] ? { ...base, ...presets[0].values } : base;
  }, [specs, presets]);

  const [values, setValues] = useState<Record<string, number>>(defaults);
  const [activePreset, setActivePreset] = useState<string | null>(presets[0]?.id ?? null);
  const [resetKey, setResetKey] = useState(0);

  const setValue = useCallback(
    (key: string, value: number) => {
      const spec = specMap.get(key);
      const v = spec ? Math.min(spec.max, Math.max(spec.min, value)) : value;
      setValues((prev) => ({ ...prev, [key]: v }));
      setActivePreset(null);
    },
    [specMap],
  );

  const applyPreset = useCallback(
    (id: string) => {
      const p = presets.find((x) => x.id === id);
      if (!p) return;
      setValues((prev) => ({ ...prev, ...p.values }));
      setActivePreset(id);
      setResetKey((k) => k + 1);
    },
    [presets],
  );

  const reset = useCallback(() => {
    setValues(defaults);
    setActivePreset(presets[0]?.id ?? null);
    setResetKey((k) => k + 1);
  }, [defaults, presets]);

  return { values, setValue, applyPreset, reset, activePreset, resetKey };
}
