'use client';

import { SimHeadingLevel } from './heading';
import { renderSimulator } from './loader';
import { Icon } from '@/components/ui/Icon';

/** The client boundary between a static lesson page and a simulator's own chunk. */
export function SimulatorEmbed({ id, headingLevel = 3 }: { id: string; headingLevel?: 2 | 3 }) {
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
  return <SimHeadingLevel value={headingLevel}>{sim}</SimHeadingLevel>;
}
