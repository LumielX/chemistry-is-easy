'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { Icon, type IconName } from '@/components/ui/Icon';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { Logo } from './Logo';

export const NAV: { href: string; label: string; icon: IconName }[] = [
  { href: '/lessons', label: 'บทเรียน', icon: 'book' },
  { href: '/simulator', label: 'เครื่องจำลอง', icon: 'flask' },
  { href: '/quiz', label: 'แบบทดสอบ', icon: 'quiz' },
  { href: '/formulas', label: 'สูตร', icon: 'formula' },
  { href: '/periodic-table', label: 'ตารางธาตุ', icon: 'table' },
  { href: '/data', label: 'ข้อมูลอ้างอิง', icon: 'data' },
  { href: '/progress', label: 'ความคืบหน้า', icon: 'progress' },
];

const ICON_BTN = 'cie-press grid h-11 w-11 place-items-center rounded-sm text-muted hover:bg-surface-2 hover:text-text';

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const sheet = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  // While the mobile menu is open: lock page scroll, close on Esc, keep Tab inside the menu.
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    sheet.current?.querySelector<HTMLElement>('a')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        toggle.current?.focus();
      }
      if (e.key !== 'Tab' || !sheet.current) return;
      const items = [toggle.current, ...sheet.current.querySelectorAll<HTMLElement>('a')].filter(Boolean) as HTMLElement[];
      const i = items.indexOf(document.activeElement as HTMLElement);
      if (e.shiftKey && i <= 0) {
        e.preventDefault();
        items[items.length - 1]!.focus();
      } else if (!e.shiftKey && i === items.length - 1) {
        e.preventDefault();
        items[0]!.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <header className="cie-header sticky top-0 z-50 border-b border-line" style={{ height: 'var(--header-h)' }}>
      <div className="cie-container flex h-[var(--header-h)] items-center gap-3">
        <Logo />
        <nav aria-label="เมนูหลัก" className="ml-4 hidden items-center gap-0.5 xl:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? 'page' : undefined}
              className={clsx(
                'rounded-sm px-3 py-2 text-[0.9rem] font-medium',
                isActive(item.href) ? 'bg-accent-soft text-accent-ink' : 'text-muted hover:bg-surface-2 hover:text-text',
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-0.5">
          <Link href="/search" aria-label="ค้นหา" className={ICON_BTN}>
            <Icon name="search" />
          </Link>
          {/* Below 360 px the header has no room for it; the theme is still in ตั้งค่า (menu). */}
          <span className="contents max-[359px]:hidden">
            <ThemeToggle />
          </span>
          <Link href="/settings" aria-label="ตั้งค่า" className={clsx(ICON_BTN, 'hidden sm:grid')}>
            <Icon name="settings" />
          </Link>
          <button
            ref={toggle}
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'ปิดเมนู' : 'เปิดเมนู'}
            className={clsx(ICON_BTN, 'text-text xl:hidden')}
          >
            <Icon name={open ? 'close' : 'menu'} size={22} />
          </button>
        </div>
      </div>

      <div ref={sheet} id="mobile-nav" hidden={!open} className="fixed inset-x-0 top-[var(--header-h)] bottom-0 z-40 overflow-y-auto bg-bg xl:hidden">
        <nav aria-label="เมนูหลัก" className="cie-container grid gap-1.5 py-5">
          {[...NAV, { href: '/settings', label: 'ตั้งค่า', icon: 'settings' as const }].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              aria-current={isActive(item.href) ? 'page' : undefined}
              className={clsx(
                'flex min-h-13 items-center gap-3 rounded-md border px-4 text-[1rem] font-medium',
                isActive(item.href) ? 'border-transparent bg-accent-soft text-accent-ink' : 'border-line bg-surface text-text',
              )}
            >
              <Icon name={item.icon} size={20} />
              {item.label}
              <Icon name="chevron-right" size={18} className="ml-auto text-faint" />
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
