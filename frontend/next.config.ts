import type { NextConfig } from 'next';
import { PHASE_PRODUCTION_BUILD } from 'next/constants';

export default function createConfig(phase: string): NextConfig {
  const agentConfig = {
    agentRules: false,
    experimental: { agentUpgrade: false },
  } satisfies NextConfig;
  return phase === PHASE_PRODUCTION_BUILD
    ? {
        ...agentConfig,
        turbopack: {
          resolveAlias: {
            '@/shared/lib/msw/browser':
              './src/shared/lib/browser-mock-disabled.ts',
          },
        },
      }
    : {
        ...agentConfig,
        turbopack: {
          resolveAlias: {
            'msw/browser': './node_modules/msw/lib/browser/index.js',
          },
        },
      };
}
