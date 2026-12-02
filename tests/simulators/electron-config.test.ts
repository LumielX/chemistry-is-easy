import { describe, expect, it } from 'vitest';
import { configView, orbitalBoxes } from '@/lib/simulators/electron-config';

describe('orbitalBoxes (Hund: one electron in each box before pairing)', () => {
  it('fills singly first, then pairs', () => {
    expect(orbitalBoxes('p', 3)).toEqual([1, 1, 1]);
    expect(orbitalBoxes('p', 4)).toEqual([2, 1, 1]);
    expect(orbitalBoxes('d', 5)).toEqual([1, 1, 1, 1, 1]);
    expect(orbitalBoxes('d', 10)).toEqual([2, 2, 2, 2, 2]);
    expect(orbitalBoxes('s', 1)).toEqual([1]);
    expect(orbitalBoxes('s', 0)).toEqual([0]);
  });
});

describe('configView', () => {
  it('describes an atom in a sentence a screen reader can use', () => {
    const v = configView(11, false);
    if (!v.ok) throw new Error(v.reasonTh);
    expect(v.summary).toContain('โซเดียม');
    expect(v.summary).toContain('1s2 2s2 2p6 3s1');
    expect(v.summary).toContain('2, 8, 1');
    expect(v.outerShell).toEqual({ n: 3, electrons: 1 });
  });

  it('explains Cr and Cu as exceptions taken from measured data', () => {
    const v = configView(24, false);
    if (!v.ok) throw new Error(v.reasonTh);
    expect(v.summary).toMatch(/ข้อยกเว้น/);
  });

  it('shows the ion when asked and supported, and says why when not', () => {
    const cl = configView(17, true);
    if (!cl.ok) throw new Error(cl.reasonTh);
    expect(cl.title).toBe('Cl⁻');
    expect(cl.summary).toContain('1s2 2s2 2p6 3s2 3p6');
    const fe = configView(26, true);
    expect(fe.ok).toBe(false);
    expect(!fe.ok && fe.reasonTh).toMatch(/หมู่ 1, 2, 13, 15, 16 และ 17/);
  });

  it('refuses Z outside 1–36', () => {
    expect(configView(37, false).ok).toBe(false);
  });
});
