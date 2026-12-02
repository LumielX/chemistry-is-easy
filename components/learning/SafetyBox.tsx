import type { ReactNode } from 'react';
import { GhsIcon } from '@/components/chem/GhsIcon';
import { Icon } from '@/components/ui/Icon';
import { GHS } from '@/lib/chemistry-engine/data/ghs';
import type { GhsCode } from '@/lib/content/types';

/** Safety warning shown whenever content mentions a hazardous substance (brief §3). */
export function SafetyBox({ hazards, title, children }: { hazards: GhsCode[]; title?: string; children: ReactNode }) {
  return (
    <aside aria-label="คำเตือนความปลอดภัย" className="rounded-md border border-line bg-warn-soft px-4 py-3.5">
      <p className="flex items-center gap-2 font-semibold text-warn-ink">
        <Icon name="shield" size={18} />
        ความปลอดภัย{title ? ` · ${title}` : ''}
      </p>
      <div className="mt-2 flex flex-wrap items-start gap-4">
        {hazards.length ? (
          <ul className="flex flex-wrap gap-3" aria-label="สัญลักษณ์อันตราย">
            {hazards.map((h) => (
              <li key={h} className="flex w-24 flex-col items-center text-center">
                <GhsIcon code={h} size={52} />
                <span className="mt-1 text-[0.78rem] leading-tight">{GHS[h].meaningTh}</span>
              </li>
            ))}
          </ul>
        ) : null}
        <div className="min-w-[14rem] flex-1 text-[0.97rem] leading-relaxed">{children}</div>
      </div>
    </aside>
  );
}
