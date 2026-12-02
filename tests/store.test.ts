import { beforeEach, describe, expect, it, vi } from 'vitest';

/** Minimal in-memory Storage so the persisted stores can run under Node. */
class MemoryStorage {
  data = new Map<string, string>();
  failWrites = false;
  getItem(k: string) {
    return this.data.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    if (this.failWrites) throw new Error('QuotaExceededError');
    this.data.set(k, v);
  }
  removeItem(k: string) {
    this.data.delete(k);
  }
  clear() {
    this.data.clear();
  }
}
const storage = new MemoryStorage();
vi.stubGlobal('localStorage', storage);

const { useProgress, migrateProgress, sanitizeProgress, PROGRESS_VERSION } = await import('@/lib/progress/store');
const { parseSettings, DEFAULT_SETTINGS, buildBootstrapScript, SETTINGS_KEY, SETTINGS_VERSION, migrateSettings, serializeSettings } = await import('@/lib/settings/preferences');

const known = new Set(['m4-01', 'm4-02']);

describe('progress store', () => {
  beforeEach(() => {
    storage.failWrites = false;
    useProgress.getState().resetAll();
  });

  it('marks stages without duplicates', () => {
    useProgress.getState().markStage('m4-01', 'learn');
    useProgress.getState().markStage('m4-01', 'learn');
    expect(useProgress.getState().chapters['m4-01']?.stages).toEqual(['learn']);
  });

  it('keeps the best quiz score and counts attempts', () => {
    const s = useProgress.getState();
    s.recordQuiz('m4-01', 80, ['เลขนัยสำคัญ']);
    s.recordQuiz('m4-01', 60, []);
    const c = useProgress.getState().chapters['m4-01']!;
    expect(c).toMatchObject({ bestScore: 80, lastScore: 60, attempts: 2, weakTopics: [] });
    expect(c.stages).toContain('quiz');
  });

  it('keeps the eight most recent chapters, newest first', () => {
    for (let i = 1; i <= 10; i++) useProgress.getState().visit(`m4-${String(i).padStart(2, '0')}`);
    useProgress.getState().visit('m4-03');
    const recent = useProgress.getState().recent;
    expect(recent[0]).toBe('m4-03');
    expect(recent).toHaveLength(8);
    expect(new Set(recent).size).toBe(8);
  });

  it('resets everything', () => {
    useProgress.getState().markStage('m4-01', 'learn');
    useProgress.getState().resetAll();
    expect(useProgress.getState().chapters).toEqual({});
  });

  it('persists under cie:progress with a version', () => {
    useProgress.getState().markStage('m4-01', 'practice');
    const saved = JSON.parse(storage.getItem('cie:progress')!);
    expect(saved.version).toBe(PROGRESS_VERSION);
    expect(saved.state.chapters['m4-01'].stages).toEqual(['practice']);
  });

  it('survives corrupt or unavailable storage', () => {
    expect(migrateProgress('garbage', 1, known)).toEqual({ chapters: {}, recent: [] });
    expect(migrateProgress(null, 1, known)).toEqual({ chapters: {}, recent: [] });
    expect(migrateProgress({ chapters: { 'm4-01': { stages: ['learn'], attempts: 0 } } }, 99, known)).toEqual({ chapters: {}, recent: [] });
    storage.failWrites = true;
    expect(() => useProgress.getState().markStage('m4-02', 'learn')).not.toThrow();
    expect(useProgress.getState().chapters['m4-02']?.stages).toEqual(['learn']);
  });
});

describe('sanitizeProgress / migrateProgress', () => {
  it('drops chapters that no longer exist and junk fields', () => {
    const out = sanitizeProgress(
      {
        chapters: {
          'm4-01': { stages: ['learn', 'nonsense', 'quiz'], bestScore: 140, lastScore: 50, attempts: -3, weakTopics: ['ก', 7] },
          'gone-99': { stages: ['learn'], attempts: 1 },
        },
        recent: ['gone-99', 'm4-01', 5],
      },
      known,
    );
    expect(out).toEqual({
      chapters: { 'm4-01': { stages: ['learn', 'quiz'], bestScore: 100, lastScore: 50, attempts: 0, weakTopics: ['ก'] } },
      recent: ['m4-01'],
    });
  });

  it('migrates v1 data through sanitize', () => {
    expect(migrateProgress({ chapters: { 'm4-02': { stages: ['review'], attempts: 2 } }, recent: [] }, 1, known)).toEqual({
      chapters: { 'm4-02': { stages: ['review'], attempts: 2 } },
      recent: [],
    });
  });
});

describe('settings', () => {
  it('parses saved settings and falls back per field', () => {
    expect(parseSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings('{bad json')).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings(JSON.stringify({ theme: 'dark', motion: 'laser', density: 'large' }))).toEqual({
      ...DEFAULT_SETTINGS,
      theme: 'dark',
      density: 'large',
    });
  });

  it('builds a bootstrap script that reads the same key and never throws', () => {
    const js = buildBootstrapScript();
    expect(js).toContain(SETTINGS_KEY);
    expect(js).toContain('try');
    // Run it against a fake document to make sure it sets the attributes.
    const attrs: Record<string, string> = {};
    const fakeDoc = { documentElement: { setAttribute: (k: string, v: string) => (attrs[k] = v) } };
    const fakeWin = { matchMedia: () => ({ matches: true }) };
    const fakeStorage = { getItem: () => JSON.stringify({ theme: 'system', motion: 'reduce', density: 'normal' }) };
    new Function('document', 'window', 'localStorage', js)(fakeDoc, fakeWin, fakeStorage);
    expect(attrs).toEqual({ 'data-theme': 'dark', 'data-motion': 'reduce', 'data-density': 'normal' });
  });

  it('follows OS light/dark changes on every page while the setting is "system" (review M1)', () => {
    const attrs: Record<string, string> = {};
    const fakeDoc = { documentElement: { setAttribute: (k: string, v: string) => (attrs[k] = v) } };
    let onChange: ((e: { matches: boolean }) => void) | undefined;
    const mq = { matches: false, addEventListener: (_: string, fn: (e: { matches: boolean }) => void) => (onChange = fn) };
    let stored = { theme: 'system' };
    const storage = { getItem: () => JSON.stringify(stored) };
    new Function('document', 'window', 'localStorage', buildBootstrapScript())(fakeDoc, { matchMedia: () => mq }, storage);
    expect(attrs['data-theme']).toBe('light');
    onChange?.({ matches: true });
    expect(attrs['data-theme']).toBe('dark');
    stored = { theme: 'light' }; // an explicit choice wins over the OS
    onChange?.({ matches: true });
    expect(attrs['data-theme']).toBe('dark'); // unchanged by the listener; the toggle sets it
    attrs['data-theme'] = 'light';
    onChange?.({ matches: true });
    expect(attrs['data-theme']).toBe('light');
  });

  it('falls back to light when storage throws', () => {
    const attrs: Record<string, string> = {};
    const fakeDoc = { documentElement: { setAttribute: (k: string, v: string) => (attrs[k] = v) } };
    const throwing = {
      getItem: () => {
        throw new Error('denied');
      },
    };
    new Function('document', 'window', 'localStorage', buildBootstrapScript())(fakeDoc, { matchMedia: () => ({ matches: false }) }, throwing);
    expect(attrs['data-theme']).toBe('light');
  });
});

describe('settings versioning (M2 Task 1, PLAN §3.7)', () => {
  it('stores settings with v and reads a stored value back', () => {
    expect(SETTINGS_VERSION).toBe(1);
    const raw = serializeSettings({ theme: 'dark', motion: 'reduce', density: 'large' });
    expect(JSON.parse(raw)).toEqual({ v: 1, theme: 'dark', motion: 'reduce', density: 'large' });
    expect(parseSettings(raw)).toEqual({ theme: 'dark', motion: 'reduce', density: 'large' });
  });

  it('migrates an unversioned value (saved before M2) without losing choices', () => {
    expect(migrateSettings({ theme: 'dark' }, 0)).toEqual({ ...DEFAULT_SETTINGS, theme: 'dark' });
    expect(parseSettings(JSON.stringify({ theme: 'light', density: 'comfortable' }))).toEqual({ ...DEFAULT_SETTINGS, theme: 'light', density: 'comfortable' });
  });

  it('falls back to defaults for a version from the future', () => {
    expect(parseSettings(JSON.stringify({ v: 99, theme: 'dark' }))).toEqual(DEFAULT_SETTINGS);
  });
});
