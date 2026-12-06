'use client';

import dynamic from 'next/dynamic';
import { createElement, type ComponentType, type ReactElement } from 'react';
import type { LoadableSimulatorId } from '@/lib/simulators/loadable';
import { SimulatorSkeleton } from './SimulatorSkeleton';

/**
 * Code-split map from simulator id to component: each simulator is its own
 * chunk, fetched only on the page that shows it. `ssr: false` because a
 * simulator is a canvas in an animation loop — nothing useful to prerender.
 * Typed against LOADABLE_SIMULATOR_IDS so a missing or extra entry fails tsc.
 */
const load = (importer: () => Promise<{ default: ComponentType }>) => dynamic(importer, { ssr: false, loading: () => <SimulatorSkeleton /> });

const LOADERS: Record<LoadableSimulatorId, ComponentType> = {
  'measurement-lab': load(() => import('./labs/MeasurementLab')),
  'periodic-trends': load(() => import('./labs/PeriodicTrends')),
  'electron-config': load(() => import('./labs/ElectronConfig')),
  'emission-spectra': load(() => import('./labs/EmissionSpectra')),
  'half-life': load(() => import('./labs/HalfLife')),
  'lewis-builder': load(() => import('./labs/LewisBuilder')),
  'vsepr-shapes': load(() => import('./labs/VseprShapes')),
  'bond-energy': load(() => import('./labs/BondEnergy')),
  'mole-calculator': load(() => import('./labs/MoleCalculator')),
  'empirical-formula': load(() => import('./labs/EmpiricalFormula')),
  'solution-prep': load(() => import('./labs/SolutionPrep')),
  colligative: load(() => import('./labs/Colligative')),
  'equation-balancer': load(() => import('./labs/EquationBalancer')),
  'limiting-reagent': load(() => import('./labs/LimitingReagent')),
  'gas-laws': load(() => import('./labs/GasLaws')),
  'graham-diffusion': load(() => import('./labs/GrahamDiffusion')),
  'collision-model': load(() => import('./labs/CollisionModel')),
  'rate-graph': load(() => import('./labs/RateGraph')),
  'le-chatelier': load(() => import('./labs/LeChatelier')),
  'ice-table': load(() => import('./labs/IceTable')),
  'ph-indicator': load(() => import('./labs/PhIndicator')),
  'titration': load(() => import('./labs/Titration')),
  'buffer': load(() => import('./labs/Buffer')),
  'galvanic-cell': load(() => import('./labs/GalvanicCell')),
  'redox-balancer': load(() => import('./labs/RedoxBalancer')),
  'electrolysis': load(() => import('./labs/Electrolysis')),
  'iupac-namer': load(() => import('./labs/IupacNamer')),
  'polymerization': load(() => import('./labs/Polymerization')),
  'treatment-plant': load(() => import('./labs/TreatmentPlant')),
};

export function hasSimulator(id: string): boolean {
  return id in LOADERS;
}

/**
 * Space kept for a simulator while its chunk loads and after, so the content below does not jump
 * (CLS). Measured at M5: the shortest simulator is about 860 px tall below 1024 px wide and about
 * 600 px above; 700 px keeps the content below the fold of a 940 px desktop screen.
 */
const RESERVE = 'min-h-[860px] lg:min-h-[700px]';

/** The simulator as an element (not a component value), so callers never pick a component during render. */
export function renderSimulator(id: string): ReactElement | null {
  const C = (LOADERS as Record<string, ComponentType>)[id];
  return C ? createElement('div', { className: RESERVE }, createElement(C)) : null;
}

