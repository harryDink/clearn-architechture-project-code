import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import { architectureRule } from './tools/architecture-rule.mjs';

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    '.next/**',
    'node_modules/**',
    'coverage/**',
    'dist/**',
    'build/**',
    'public/mockServiceWorker.js',
    'tests/boundaries/fixtures/**',
  ]),
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: { architecture: { rules: { boundary: architectureRule } } },
    rules: {
      'architecture/boundary': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/ban-ts-comment': [
        'error',
        { 'ts-ignore': true, 'ts-nocheck': true },
      ],
    },
  },
  {
    files: ['src/app/**/page.tsx', 'src/app/page.tsx'],
    rules: {
      'max-lines': [
        'error',
        { max: 80, skipBlankLines: true, skipComments: true },
      ],
    },
  },
]);
