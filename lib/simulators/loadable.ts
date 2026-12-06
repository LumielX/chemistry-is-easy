/**
 * Ids that have a component in components/simulators/loader.tsx. The loader's
 * map is typed `Record<LoadableSimulatorId, …>`, so TypeScript fails the build if
 * the two lists drift apart; tests check this list against the registry.
 */
export const LOADABLE_SIMULATOR_IDS = ['measurement-lab', 'periodic-trends', 'electron-config', 'emission-spectra', 'half-life', 'lewis-builder', 'vsepr-shapes', 'bond-energy', 'mole-calculator', 'empirical-formula', 'solution-prep', 'colligative', 'equation-balancer', 'limiting-reagent', 'gas-laws', 'graham-diffusion', 'collision-model', 'rate-graph', 'le-chatelier', 'ice-table', 'ph-indicator', 'titration', 'buffer', 'galvanic-cell', 'redox-balancer', 'electrolysis', 'iupac-namer', 'polymerization', 'treatment-plant'] as const satisfies readonly string[];

export type LoadableSimulatorId = (typeof LOADABLE_SIMULATOR_IDS)[number];
