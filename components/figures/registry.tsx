import { createElement, type ComponentType, type ReactElement } from 'react';
import type { FigureId } from '@/lib/content/figures';
import { AccuracyPrecision } from './AccuracyPrecision';
import { MeniscusEyeLevel } from './MeniscusEyeLevel';

/** SVG figure components used by content blocks `{ kind: 'figure' }`. Server components (no client JS). */
export type FigureProps = { props?: Record<string, string | number | boolean> };

export const FIGURES: Record<FigureId, ComponentType<FigureProps>> = {
  'meniscus-eye-level': MeniscusEyeLevel,
  'accuracy-precision': AccuracyPrecision,
};

/** The figure as an element, or null for an unknown id (validateChapter rejects those at build time). */
export function renderFigure(id: string, props?: FigureProps['props']): ReactElement | null {
  const C = (FIGURES as Record<string, ComponentType<FigureProps>>)[id];
  return C ? createElement(C, { props }) : null;
}
