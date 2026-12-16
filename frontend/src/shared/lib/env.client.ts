import { parseClientEnv } from './env.schema';

export const env = parseClientEnv({
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_API_MOCKING: process.env.NEXT_PUBLIC_API_MOCKING,
});

export const isDevelopment = process.env.NODE_ENV === 'development';
