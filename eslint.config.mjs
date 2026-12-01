import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // The chemistry engine is plain TypeScript so it can be unit-tested directly
    // and reused by quizzes (PLAN §3.2). It must never reach for React or the DOM.
    files: ['lib/chemistry-engine/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: ['react', 'react-dom', 'next'],
          patterns: ['next/*', 'react/*', 'react-dom/*', '@/components/*', '@/app/*'],
        },
      ],
      'no-restricted-globals': ['error', 'window', 'document', 'localStorage', 'navigator'],
    },
  },
  {
    // KaTeX may only be imported where the file is marked server-only (PLAN §3.6).
    files: ['components/**/*.{ts,tsx}', 'app/**/*Client.tsx'],
    rules: {
      'no-restricted-imports': ['error', { paths: ['katex'], patterns: ['katex/*'] }],
    },
  },
  globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts', '.superpowers/**', 'data-sources/**']),
]);
