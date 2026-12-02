'use client';

import clsx from 'clsx';
import { useEffect, useRef } from 'react';
import { createLoop, type Loop } from '@/lib/simulators/loop';
import { prefersReducedMotion } from '@/lib/settings/preferences';
import type { CanvasColors, FrameEnv } from '@/lib/simulators/types';

function readColors(el: HTMLElement): CanvasColors {
  const s = getComputedStyle(el);
  const v = (name: string) => s.getPropertyValue(name).trim();
  return {
    bg: v('--bg'),
    surface: v('--surface'),
    surface2: v('--surface-2'),
    text: v('--text'),
    muted: v('--text-muted'),
    faint: v('--text-faint'),
    border: v('--border'),
    borderStrong: v('--border-strong'),
    accent: v('--accent'),
    accentSoft: v('--accent-soft'),
    primary: v('--primary'),
    secondary: v('--secondary'),
    ok: v('--ok'),
    bad: v('--bad'),
    warn: v('--warn'),
    series: ['--strand-quantities', '--strand-organic', '--strand-structure', '--strand-reactions'].map(v),
  };
}

export interface SimCanvasProps {
  draw: (env: FrameEnv) => void;
  /** True while something moves on its own (particles, a running clock). */
  animate?: boolean;
  /** What the picture shows, for screen readers. The live numbers are in LiveSummary. */
  label: string;
  aspect?: number;
  minHeight?: number;
  /** Changing this restarts the simulated clock. */
  resetKey?: unknown;
  className?: string;
}

/**
 * Canvas 2D surface: DPR-aware (capped at 2), theme-aware, and driven by
 * lib/simulators/loop.ts, which stops drawing when the tab is hidden, the canvas
 * is off-screen, or motion is reduced. React state is never touched per frame.
 */
export function SimCanvas({ draw, animate = false, label, aspect = 16 / 9, minHeight = 240, resetKey, className }: SimCanvasProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef(draw);
  const animateRef = useRef(animate);
  const loopRef = useRef<Loop | null>(null);

  // Latest props for the loop, written after render (never during it).
  useEffect(() => {
    drawRef.current = draw;
    animateRef.current = animate;
    loopRef.current?.redraw();
  });

  useEffect(() => {
    loopRef.current?.resetClock();
    loopRef.current?.redraw();
  }, [resetKey]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!wrap || !canvas || !ctx) return;

    let colors = readColors(wrap);
    let size = { w: 0, h: 0 };
    let visible = true;
    let reduced = prefersReducedMotion();

    const loop = createLoop({
      request: (cb) => requestAnimationFrame(cb),
      cancel: (h) => cancelAnimationFrame(h),
      state: () => ({ animate: animateRef.current, reduced, hidden: document.hidden, visible }),
      draw: (dt, time) => {
        ctx.clearRect(0, 0, size.w, size.h);
        drawRef.current({ ctx, width: size.w, height: size.h, dt, time, colors });
      },
    });
    loopRef.current = loop;

    const resize = () => {
      const w = Math.max(1, Math.round(wrap.getBoundingClientRect().width));
      const h = Math.max(minHeight, Math.round(w / aspect));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      size = { w, h };
      loop.redraw();
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    const io = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      if (visible) loop.wake();
    }, { rootMargin: '120px' });
    io.observe(wrap);
    const onVisibility = () => loop.wake();
    document.addEventListener('visibilitychange', onVisibility);
    const onPrefs = () => {
      colors = readColors(wrap);
      reduced = prefersReducedMotion();
      loop.wake();
    };
    const mo = new MutationObserver(onPrefs);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-motion'] });
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    mq.addEventListener('change', onPrefs);

    loop.start();
    return () => {
      loop.dispose();
      loopRef.current = null;
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      mq.removeEventListener('change', onPrefs);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [aspect, minHeight]);

  return (
    <div ref={wrapRef} className={clsx('overflow-hidden rounded-md border border-line bg-surface-2', className)}>
      <canvas ref={canvasRef} role="img" aria-label={label} className="block w-full" />
    </div>
  );
}
