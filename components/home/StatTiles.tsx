'use client';

import { useEffect, useRef, useState } from 'react';

export interface Stat {
  value: number;
  label: string;
  /** Two letters in the corner, like an element symbol. */
  symbol: string;
}

function motionAllowed(): boolean {
  const pref = document.documentElement.dataset.motion;
  if (pref === 'reduce') return false;
  if (pref === 'full') return true;
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Counts up from 0 once, after first paint; the server HTML already carries the real number. */
function CountUp({ to, delay }: { to: number; delay: number }) {
  const [n, setN] = useState(to);
  const raf = useRef(0);
  useEffect(() => {
    if (!motionAllowed()) return;
    const start = performance.now() + delay;
    const dur = 900;
    const tick = (t: number) => {
      const k = Math.min(1, Math.max(0, (t - start) / dur));
      setN(Math.round(to * (1 - (1 - k) ** 3)));
      if (k < 1) raf.current = requestAnimationFrame(tick);
    };
    // The first frame lands before `start`, so the number drops to 0 there, not synchronously here.
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [to, delay]);
  return <>{n.toLocaleString('en-US')}</>;
}

/** The site in numbers, drawn as periodic-table cells. Values come from the content itself. */
export function StatTiles({ stats }: { stats: Stat[] }) {
  return (
    <dl className="mt-10 grid max-w-2xl grid-cols-2 gap-2.5 sm:grid-cols-4">
      {stats.map((s, i) => (
        <div
          key={s.label}
          className="cie-enter relative flex flex-col items-center rounded-md border-[1.5px] border-line-strong/60 bg-surface/80 px-3 pb-3 pt-5 backdrop-blur-[2px]"
          style={{ ['--d' as string]: `${260 + i * 70}ms` }}
        >
          <span aria-hidden="true" className="absolute left-2 top-1.5 text-[0.7rem] font-semibold text-accent-ink">
            {s.symbol}
          </span>
          {/* dt first for assistive tech; the number is shown on top. */}
          <dt className="order-2 mt-1.5 text-center text-[0.85rem] text-muted">{s.label}</dt>
          <dd className="cie-num order-1 text-[1.9rem] font-semibold leading-none tracking-tight">
            <CountUp to={s.value} delay={260 + i * 70} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
