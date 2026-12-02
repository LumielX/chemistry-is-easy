'use client';

import { useEffect, useState } from 'react';

/**
 * The words a screen reader hears when a simulator changes (brief §3): canvases
 * are invisible to assistive tech, so every simulator states its result in a
 * sentence. Debounced so dragging a slider doesn't flood the announcer.
 * Also shown on screen — it doubles as a plain-language caption.
 */
export function LiveSummary({ text, delay = 400 }: { text: string; delay?: number }) {
  const [shown, setShown] = useState(text);
  useEffect(() => {
    const t = setTimeout(() => setShown(text), delay);
    return () => clearTimeout(t);
  }, [text, delay]);
  return (
    <p aria-live="polite" aria-atomic="true" className="rounded-sm bg-surface-2 px-3 py-2 text-[0.92rem] leading-relaxed">
      {shown}
    </p>
  );
}
