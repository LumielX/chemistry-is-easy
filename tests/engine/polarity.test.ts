import { describe, expect, it } from 'vitest';
import { domainDirections, molecularDipole } from '@/lib/chemistry-engine/polarity';

const len = (v: [number, number, number]) => Math.hypot(...v);
const dot = (a: [number, number, number], b: [number, number, number]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const angle = (a: [number, number, number], b: [number, number, number]) => (Math.acos(dot(a, b) / (len(a) * len(b))) * 180) / Math.PI;

describe('domainDirections (ideal electron-pair geometry)', () => {
  it('gives unit vectors with the ideal angles', () => {
    const tet = domainDirections(4, 0);
    expect(tet.every((d) => Math.abs(len(d.v) - 1) < 1e-9)).toBe(true);
    expect(angle(tet[0]!.v, tet[1]!.v)).toBeCloseTo(109.47, 1);
    const tri = domainDirections(3, 0);
    expect(angle(tri[0]!.v, tri[1]!.v)).toBeCloseTo(120, 6);
    const lin = domainDirections(2, 0);
    expect(angle(lin[0]!.v, lin[1]!.v)).toBeCloseTo(180, 6);
  });

  it('puts lone pairs equatorial in a trigonal bipyramid and opposite each other in an octahedron', () => {
    const sf4 = domainDirections(5, 1);
    const lone = sf4.find((d) => d.lone)!;
    expect(Math.abs(lone.v[2])).toBeLessThan(1e-9); // equatorial plane z = 0
    const xef4 = domainDirections(6, 2).filter((d) => d.lone);
    expect(angle(xef4[0]!.v, xef4[1]!.v)).toBeCloseTo(180, 6);
  });

  it('refuses steric numbers outside 2–6', () => {
    expect(() => domainDirections(7, 0)).toThrow();
    expect(() => domainDirections(4, 4)).toThrow();
  });
});

describe('molecularDipole (bond dipoles from ΔEN, summed on the ideal shape)', () => {
  const polar = (central: string, outer: string[], lone: number) => {
    const r = molecularDipole(central, outer, lone);
    if (!r.ok) throw new Error(r.reasonTh);
    return r.value.polar;
  };
  it('symmetric shapes with identical outer atoms are nonpolar', () => {
    expect(polar('C', ['O', 'O'], 0)).toBe(false); // CO2
    expect(polar('C', ['H', 'H', 'H', 'H'], 0)).toBe(false); // CH4
    expect(polar('B', ['F', 'F', 'F'], 0)).toBe(false); // BF3
    expect(polar('P', ['Cl', 'Cl', 'Cl', 'Cl', 'Cl'], 0)).toBe(false); // PCl5
    expect(polar('S', ['F', 'F', 'F', 'F', 'F', 'F'], 0)).toBe(false); // SF6
    expect(polar('Xe', ['F', 'F', 'F', 'F'], 2)).toBe(false); // XeF4 square planar
    expect(polar('Xe', ['F', 'F'], 3)).toBe(false); // XeF2 linear
  });

  it('bent, pyramidal and other asymmetric shapes are polar', () => {
    expect(polar('O', ['H', 'H'], 2)).toBe(true); // H2O
    expect(polar('N', ['H', 'H', 'H'], 1)).toBe(true); // NH3
    expect(polar('S', ['F', 'F', 'F', 'F'], 1)).toBe(true); // SF4 seesaw
    expect(polar('Cl', ['F', 'F', 'F'], 2)).toBe(true); // ClF3 T-shaped
    expect(polar('Br', ['F', 'F', 'F', 'F', 'F'], 1)).toBe(true); // BrF5
    expect(polar('C', ['H', 'Cl', 'Cl', 'Cl'], 0)).toBe(true); // CHCl3: different outer atoms
  });

  it('diatomic molecules: polar only when the two atoms differ', () => {
    expect(polar('H', ['Cl'], 0)).toBe(true);
    expect(polar('Cl', ['Cl'], 0)).toBe(false);
  });

  it('says plainly when an electronegativity value is missing', () => {
    const r = molecularDipole('He', ['He'], 0);
    expect(r.ok).toBe(false);
  });
});
