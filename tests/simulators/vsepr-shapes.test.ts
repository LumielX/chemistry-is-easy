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

  it('keeps bonds in the page and points lone pairs out of it (water and ammonia as textbooks draw them)', () => {
    const water = projectDomains(domainDirections(4, 2));
    expect(water.filter((d) => !d.lone).map((d) => d.style)).toEqual(['plane', 'plane']);
    expect(water.filter((d) => d.lone).map((d) => d.style).sort()).toEqual(['dash', 'wedge']);
    const ammonia = projectDomains(domainDirections(4, 1));
    expect(ammonia.filter((d) => !d.lone && d.style === 'plane')).toHaveLength(2);
  });

  it('keeps every bonded atom clear of the central atom and of each other (no overlaps in SF₄ or XeF₄)', () => {
    for (const [sn, lp] of [[4, 0], [4, 1], [4, 2], [5, 0], [5, 1], [5, 2], [5, 3], [6, 0], [6, 1], [6, 2]] as const) {
      const bonds = projectDomains(domainDirections(sn, lp)).filter((d) => !d.lone);
      for (const d of bonds) expect(Math.hypot(d.x, d.y), `${sn}/${lp} centre`).toBeGreaterThan(0.45);
      bonds.forEach((d, i) =>
        bonds.slice(i + 1).forEach((e) => expect(Math.hypot(d.x - e.x, d.y - e.y), `${sn}/${lp} pair`).toBeGreaterThan(0.4)),
      );
    }
  });

  it('draws square planar XeF₄ with two in-plane and two out-of-plane bonds, and lone pairs above and below', () => {
    const p = projectDomains(domainDirections(6, 2));
    expect(p.filter((d) => !d.lone).map((d) => d.style).sort()).toEqual(['dash', 'plane', 'plane', 'wedge']);
    expect(p.filter((d) => d.lone).every((d) => Math.abs(d.x) < 1e-9)).toBe(true);
  });

  it('marks lone pairs so the drawing can show them as dots, not bonds', () => {
    const p = projectDomains(domainDirections(4, 2));
    expect(p.filter((d) => d.lone)).toHaveLength(2);
  });
});

describe('electron-group arrangement and polarity verdicts (M.4 review)', () => {
  it('derives the electron-group arrangement from the number of groups, not the shape', async () => {
    const { molecule } = await import('@/lib/chemistry-engine/data/molecules');
    const { electronGeometryTh } = await import('@/lib/chemistry-engine/lewis');
    expect(electronGeometryTh(molecule('XeF2'))).toBe('พีระมิดคู่ฐานสามเหลี่ยม');
    expect(electronGeometryTh(molecule('H2O'))).toBe('ทรงสี่หน้า');
    expect(electronGeometryTh(molecule('SO2'))).toBe('สามเหลี่ยมแบนราบ');
    expect(electronGeometryTh(molecule('CO2'))).toBe('เส้นตรง');
    expect(electronGeometryTh(molecule('SF6'))).toBe('ทรงแปดหน้า');
  });

  it('does not judge ions or molecules whose bonds are all between one element, and says why', async () => {
    const { molecule } = await import('@/lib/chemistry-engine/data/molecules');
    const { polarityOf, vseprSummary } = await import('@/lib/simulators/vsepr-shapes');
    for (const id of ['NH4+', 'H3O+', 'NO3-', 'CO3-2', 'SO4-2', 'O3']) {
      expect(polarityOf(molecule(id)), id).toBeNull();
      expect(vseprSummary(molecule(id)), id).not.toMatch(/โมเลกุลมีขั้ว|โมเลกุลไม่มีขั้ว/);
    }
    expect(vseprSummary(molecule('NH4+'))).toMatch(/ไอออน/);
    expect(vseprSummary(molecule('O3'))).toMatch(/ธาตุเดียวกัน/);
    expect(polarityOf(molecule('H2O'))).toBe(true);
    expect(polarityOf(molecule('CO2'))).toBe(false);
  });
});
