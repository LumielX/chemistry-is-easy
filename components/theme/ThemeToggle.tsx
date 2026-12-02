'use client';

import { updateSettings } from '@/lib/settings/useSettings';
import { Icon } from '@/components/ui/Icon';

/**
 * Flips between light and dark. Reads the theme actually applied to <html> at
 * click time, so server and client render identical markup (no hydration
 * mismatch). The full choice, incl. "follow the system", lives in /settings.
 */
export function ThemeToggle() {
  return (
    <button
      type="button"
      onClick={() => {
        const dark = document.documentElement.getAttribute('data-theme') === 'dark';
        updateSettings({ theme: dark ? 'light' : 'dark' });
      }}
      aria-label="สลับโหมดสว่างและโหมดมืด"
      className="cie-press grid h-11 w-11 place-items-center rounded-sm text-muted hover:bg-surface-2 hover:text-text"
    >
      {/* CSS shows the icon for the theme on <html>, so the right one appears before hydration. */}
      <Icon name="moon" className="[:root[data-theme='dark']_&]:hidden" />
      <Icon name="sun" className="hidden [:root[data-theme='dark']_&]:block" />
    </button>
  );
}
