import Link from 'next/link';
import clsx from 'clsx';
import { Fragment } from 'react';
import type { RichSegment } from '@/lib/content/rich-text';

/**
 * Renders pre-processed inline content. Imports no maths library: KaTeX already
 * ran on the server (lib/content/rich-text.ts), so this is safe in client
 * components too (PLAN §3.6).
 */
export function Rich({ segments, className }: { segments: RichSegment[]; className?: string }) {
  return (
    <span className={className}>
      {segments.map((s, i) => {
        switch (s.t) {
          case 'text':
            return <Fragment key={i}>{s.v}</Fragment>;
          case 'b':
            return (
              <strong key={i} className="font-semibold text-text">
                {s.v}
              </strong>
            );
          case 'i':
            return <em key={i}>{s.v}</em>;
          case 'code':
            return (
              <code key={i} className="rounded-[6px] bg-surface-2 px-1.5 py-0.5 font-mono text-[0.88em]">
                {s.v}
              </code>
            );
          case 'math':
          case 'chem':
            // HTML produced by KaTeX from our own content files at build time — never user input.
            return <span key={i} className="cie-inline-math" dangerouslySetInnerHTML={{ __html: s.html }} />;
          case 'link': {
            const cls = 'font-medium text-accent-ink underline underline-offset-2';
            return /^https?:\/\//.test(s.href) ? (
              <a key={i} href={s.href} target="_blank" rel="noopener noreferrer" className={cls}>
                {s.v}
                <span className="sr-only"> (เปิดในแท็บใหม่)</span>
              </a>
            ) : (
              <Link key={i} href={s.href} className={cls}>
                {s.v}
              </Link>
            );
          }
        }
      })}
    </span>
  );
}

/**
 * Display-mode maths rendered to HTML on the server. Scrolls sideways on narrow
 * screens, so it is focusable; `label` names that scroll region without hiding
 * the MathML inside it from screen readers.
 */
export function RichMathBlock({ html, label, className }: { html: string; label?: string; className?: string }) {
  return (
    <div
      role="group"
      aria-label={label}
      tabIndex={0}
      className={clsx('cie-math-block overflow-x-auto py-1', className)}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
