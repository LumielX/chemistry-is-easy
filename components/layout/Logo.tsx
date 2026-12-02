import Link from 'next/link';

/** Wordmark: an Erlenmeyer flask holding phenolphthalein pink, plus the name. */
export function Logo() {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2.5 font-semibold" aria-label="Chemistry is Easy หน้าแรก">
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
        <rect width="32" height="32" rx="9" fill="var(--primary)" />
        <path d="M13 7h6M14 7v6.5L8.6 22.6A1.6 1.6 0 0 0 10 25h12a1.6 1.6 0 0 0 1.4-2.4L18 13.5V7" fill="none" stroke="var(--on-accent)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M10.2 20.5h11.6l1.6 2.1a1.6 1.6 0 0 1-1.4 2.4H10a1.6 1.6 0 0 1-1.4-2.4z" fill="var(--on-accent)" opacity="0.55" />
      </svg>
      <span className="text-[1.02rem] tracking-tight">
        Chemistry <span className="text-accent-ink">is Easy</span>
      </span>
    </Link>
  );
}
