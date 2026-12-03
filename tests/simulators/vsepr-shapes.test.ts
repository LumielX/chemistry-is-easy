import { describe, expect, it } from 'vitest';
import { domainDirections } from '@/lib/chemistry-engine/polarity';
import { projectDomains } from '@/lib/simulators/vsepr-shapes';

describe('projectDomains (3D ideal geometry → 2D drawing with wedges and dashes)', () => {
  it('draws linear and trigonal planar shapes entirely in the page plane', () => {
    for (const [sn, lp] of [[2, 0], [3, 0], [3, 1]] as const) {
      const p = projectDomains(domainDirections(sn, lp));
      expect(p.every((d) => d.style === 'plane'), `${sn}/${lp}`).toBe(true);
    }
  });

  it('draws a tetrahedron with two bonds in the plane, one wedge and one dash (the usual textbook view)', () => {
    const styles = projectDomains(domainDirections(4, 0)).map((d) => d.style).sort();
    expect(styles).toEqual(['dash', 'plane', 'plane', 'wedge']);
  });

  it('keeps every projected point on screen (unit circle) and distinct', () => {
    for (const [sn, lp] of [[4, 0], [5, 0], [6, 0], [5, 1], [6, 2]] as const) {
      const p = projectDomains(domainDirections(sn, lp));
      expect(p.every((d) => Math.hypot(d.x, d.y) <= 1 + 1e-9)).toBe(true);
      const keys = new Set(p.map((d) => `${d.x.toFixed(3)},${d.y.toFixed(3)}`));
      expect(keys.size, `${sn}/${lp}`).toBe(p.length);
    }
  });

  it('marks lone pairs so the drawing can show them as dots, not bonds', () => {
    const p = projectDomains(domainDirections(4, 2));
    expect(p.filter((d) => d.lone)).toHaveLength(2);
  });
});
