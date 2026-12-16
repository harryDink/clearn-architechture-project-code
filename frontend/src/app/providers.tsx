'use client';

import { useState, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import { env, isDevelopment } from '@/shared/lib/env.client';

if (
  typeof window !== 'undefined' &&
  isDevelopment &&
  env.NEXT_PUBLIC_API_MOCKING === 'enabled'
) {
  void import('@/shared/lib/msw/browser').then(({ worker }) => worker.start());
}

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={queryClient}>
      <NuqsAdapter>{children}</NuqsAdapter>
    </QueryClientProvider>
  );
}
