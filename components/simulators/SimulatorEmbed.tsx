'use client';

import { renderSimulator } from './loader';
import { Icon } from '@/components/ui/Icon';

/** The client boundary between a static lesson page and a simulator's own chunk. */
export function SimulatorEmbed({ id }: { id: string }) {
  const sim = renderSimulator(id);
  if (!sim) {
    // Unreachable in a valid build (validateChapter rejects unknown ids); kept as a visible safety net.
    return (
      <p className="flex items-center gap-2 rounded-md border border-dashed border-line-strong bg-surface-2 px-4 py-6 text-muted">
        <Icon name="warning" size={18} />
        ยังไม่มีเครื่องจำลอง “{id}”
      </p>
    );
  }
  return sim;
}
