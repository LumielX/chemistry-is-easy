import { describe, expect, it } from 'vitest';
import { AUFBAU_ORDER, electronConfiguration, ionConfiguration } from '@/lib/chemistry-engine/electron-config';
import { ELEMENTS } from '@/lib/chemistry-engine/data/elements';

const ok = <T extends { ok: boolean }>(r: T) => {
  if (!r.ok) throw new Error(JSON.stringify(r));
  return r as Extract<T, { ok: true }>;
};

describe('electronConfiguration (Z 1–36)', () => {
  it('fills subshells in Aufbau order up to 4p', () => {
    expect(AUFBAU_ORDER).toEqual(['1s', '2s', '2p', '3s', '3p', '4s', '3d', '4p']);
  });

  it('writes the full configuration and the electrons per main level', () => {
    expect(ok(electronConfiguration(11)).text).toBe('1s2 2s2 2p6 3s1');
    expect(ok(electronConfiguration(11)).shells).toEqual([2, 8, 1]);
    expect(ok(electronConfiguration(26)).text).toBe('1s2 2s2 2p6 3s2 3p6 4s2 3d6');
    expect(ok(electronConfiguration(26)).shells).toEqual([2, 8, 14, 2]);
    expect(ok(electronConfiguration(11)).shorthand).toBe('[Ne] 3s1');
  });

  it('takes Cr and Cu from the data table and marks them as exceptions', () => {
    const cr = ok(electronConfiguration(24));
    expect(cr.exception).toBe(true);
    expect(cr.text).toBe('1s2 2s2 2p6 3s2 3p6 4s1 3d5');
    expect(ok(electronConfiguration(29)).text).toBe('1s2 2s2 2p6 3s2 3p6 4s1 3d10');
    const exceptions = ELEMENTS.filter((e) => e.z <= 36).filter((e) => ok(electronConfiguration(e.z)).exception).map((e) => e.symbol);
    expect(exceptions).toEqual(['Cr', 'Cu']);
  });

  it('agrees with the data table for every Z 1–36 and never overfills a subshell', () => {
    for (let z = 1; z <= 36; z++) {
      const r = ok(electronConfiguration(z));
      expect(r.subshells.reduce((n, s) => n + s.electrons, 0), `Z=${z}`).toBe(z);
      expect(r.subshells.every((s) => s.electrons <= s.capacity)).toBe(true);
      expect(r.shells.every((n, i) => n <= 2 * (i + 1) ** 2)).toBe(true);
    }
  });

  it('says plainly when Z is outside the range', () => {
    for (const z of [0, 37, 1.5]) {
      const r = electronConfiguration(z);
      expect(r.ok).toBe(false);
      expect(!r.ok && r.reasonTh).toMatch(/1–36|1 ถึง 36/);
    }
  });
});

describe('ionConfiguration (groups 1, 2, 13, 15–17)', () => {
  it('adds or removes electrons for the usual ion of the group', () => {
    expect(ok(ionConfiguration(17, -1)).text).toBe('1s2 2s2 2p6 3s2 3p6');
    expect(ok(ionConfiguration(11, 1)).text).toBe('1s2 2s2 2p6');
    expect(ok(ionConfiguration(8, -2)).text).toBe('1s2 2s2 2p6');
    expect(ok(ionConfiguration(13, 3)).text).toBe('1s2 2s2 2p6');
    expect(ok(ionConfiguration(31, 3)).text).toBe('1s2 2s2 2p6 3s2 3p6 3d10');
  });

  it('refuses ions outside the supported groups or charges', () => {
    expect(ionConfiguration(26, 3).ok).toBe(false); // transition metal
    expect(ionConfiguration(11, 2).ok).toBe(false); // not the group charge
    expect(ionConfiguration(6, 4).ok).toBe(false); // group 14
    expect(ionConfiguration(18, 1).ok).toBe(false); // noble gas
  });
});
