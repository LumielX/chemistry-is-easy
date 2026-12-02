/**
 * Ids of SVG figures that content may reference. components/figures/registry.tsx
 * maps each to a component and is typed against this list, so they cannot drift.
 */
export const FIGURE_IDS = ['meniscus-eye-level', 'accuracy-precision'] as const satisfies readonly string[];
export type FigureId = (typeof FIGURE_IDS)[number];
