import clsx from 'clsx';
import type { Strand } from '@/lib/theme/tokens';

/**
 * Chapter badge drawn like a periodic-table cell: chapter number in the corner,
 * the strand's two-letter code as the "symbol", and a short label underneath.
 * Decorative when `label` is repeated in the surrounding text (the default).
 */
export function ChemTile({
  number,
  symbol,
  label,
  strand,
  size = 'md',
  decorative = true,
}: {
  number: number;
  symbol: string;
  label: string;
  strand: Strand;
  size?: 'sm' | 'md' | 'lg';
  decorative?: boolean;
}) {
  const dims = { sm: 'w-16 h-[4.5rem] text-[1.3rem]', md: 'w-20 h-[5.5rem] text-[1.6rem]', lg: 'w-24 h-28 text-[2.2rem]' }[size];
  const caption = { sm: 'text-[0.62rem]', md: 'text-[0.7rem]', lg: 'text-[0.8rem]' }[size];
  return (
    <span
      data-accent={strand}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : `บทที่ ${number} ${label}`}
      role={decorative ? undefined : 'img'}
      className={clsx(
        'relative inline-flex shrink-0 flex-col items-center justify-center rounded-md border-[1.5px] border-accent bg-accent-soft text-accent-ink',
        dims,
      )}
    >
      <span className="cie-num absolute left-1.5 top-1 text-[0.62rem] font-semibold leading-none">{number}</span>
      <span className="font-semibold leading-none">{symbol}</span>
      {/* Thai tone marks need line height; the label is one short word per strand (taxonomy tileLabel), so it never cuts. */}
      <span className={clsx('mt-1 whitespace-nowrap font-medium leading-[1.3]', caption)}>{label}</span>
    </span>
  );
}
