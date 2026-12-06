import type { IconName } from '@/components/ui/Icon';
import type { Stage } from '@/lib/progress/store';

/** One icon per stage, shared by the stage bar, the stage headings and the home page's learning path. */
export const STAGE_ICON: Record<Stage, IconName> = { learn: 'book', explore: 'formula', experiment: 'flask', practice: 'bulb', quiz: 'quiz', review: 'reset' };
