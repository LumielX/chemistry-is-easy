/**
 * Viewer preferences: theme, motion and reading size, stored as one JSON value
 * under `cie:settings`. They are applied to <html> by an inline script before
 * first paint (no flash of the wrong theme); React only mirrors them.
 */

export type ThemeSetting = 'system' | 'light' | 'dark';
/** `full` lets a user keep animations on even when the OS asks for reduced motion. */
export type MotionSetting = 'system' | 'reduce' | 'full';
export type DensitySetting = 'normal' | 'comfortable' | 'large';

export interface Settings {
  theme: ThemeSetting;
  motion: MotionSetting;
  density: DensitySetting;
}

export const SETTINGS_KEY = 'cie:settings';
export const DEFAULT_SETTINGS: Settings = { theme: 'system', motion: 'system', density: 'normal' };

const ALLOWED = {
  theme: ['system', 'light', 'dark'],
  motion: ['system', 'reduce', 'full'],
  density: ['normal', 'comfortable', 'large'],
} as const;

/** Reads a stored JSON string; any bad or missing field falls back to its default. */
export function parseSettings(raw: string | null): Settings {
  let obj: Record<string, unknown> = {};
  try {
    const v: unknown = raw ? JSON.parse(raw) : {};
    if (v && typeof v === 'object') obj = v as Record<string, unknown>;
  } catch {
    /* corrupt — use defaults */
  }
  const pick = <K extends keyof Settings>(k: K): Settings[K] =>
    (ALLOWED[k] as readonly string[]).includes(obj[k] as string) ? (obj[k] as Settings[K]) : DEFAULT_SETTINGS[k];
  return { theme: pick('theme'), motion: pick('motion'), density: pick('density') };
}

/**
 * Inline <head> script. Takes `document`, `window`, `localStorage` from the page
 * scope; kept dependency-free and wrapped in try so it can never break a page.
 * It also keeps following OS light/dark changes on every page while the
 * setting is "system" (SimCanvas watches data-theme, so canvases follow too).
 */
export function buildBootstrapScript(): string {
  return `(function(){var d=document.documentElement;try{
var s={};try{s=JSON.parse(localStorage.getItem('${SETTINGS_KEY}')||'{}')||{};}catch(e){}
var mq=window.matchMedia('(prefers-color-scheme: dark)');
var t=s.theme==='light'||s.theme==='dark'?s.theme:(mq.matches?'dark':'light');
d.setAttribute('data-theme',t);
if(mq.addEventListener)mq.addEventListener('change',function(e){try{var c=JSON.parse(localStorage.getItem('${SETTINGS_KEY}')||'{}')||{};
if(c.theme!=='light'&&c.theme!=='dark')d.setAttribute('data-theme',e.matches?'dark':'light');}catch(x){}});
d.setAttribute('data-motion',s.motion==='reduce'||s.motion==='full'?s.motion:'system');
d.setAttribute('data-density',s.density==='comfortable'||s.density==='large'?s.density:'normal');
}catch(e){d.setAttribute('data-theme','light');}})();`;
}

export const THEME_BOOTSTRAP_SCRIPT = buildBootstrapScript();

export function readSettings(): Settings {
  try {
    return parseSettings(globalThis.localStorage?.getItem(SETTINGS_KEY) ?? null);
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function resolveTheme(setting: ThemeSetting): 'light' | 'dark' {
  if (setting !== 'system') return setting;
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/** Writes settings to storage and applies them to <html> immediately. */
export function writeSettings(next: Settings): void {
  try {
    globalThis.localStorage?.setItem(SETTINGS_KEY, JSON.stringify(next));
  } catch {
    /* private mode — applies for this page only */
  }
  if (typeof document === 'undefined') return;
  const el = document.documentElement;
  el.setAttribute('data-theme', resolveTheme(next.theme));
  el.setAttribute('data-motion', next.motion);
  el.setAttribute('data-density', next.density);
}

/** True when animations should stop: the user chose "reduce", or chose "system" and the OS asks for it. */
export function prefersReducedMotion(): boolean {
  if (typeof document === 'undefined') return false;
  const m = document.documentElement.getAttribute('data-motion');
  if (m === 'reduce') return true;
  if (m === 'full') return false;
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
