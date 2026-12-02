'use client';

import { createContext } from 'react';

/**
 * Heading level for a simulator's title. Inside a lesson the simulator sits
 * under an h2 section (so h3); on its own page it sits right under the h1 (so h2).
 */
export const SimHeadingLevel = createContext<2 | 3>(3);
