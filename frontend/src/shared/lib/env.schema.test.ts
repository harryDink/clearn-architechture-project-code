import { describe, expect, it } from 'vitest';
import { parseClientEnv, parseServerEnv } from './env.schema';

describe('environment parsers', () => {
  it('parses server and client values without process state', () => {
    expect(parseServerEnv({ API_BASE_URL: 'https://example.test' })).toEqual({
      API_BASE_URL: 'https://example.test',
    });
    expect(
      parseClientEnv({ NEXT_PUBLIC_API_URL: 'http://localhost:8080' }),
    ).toEqual({
      NEXT_PUBLIC_API_URL: 'http://localhost:8080',
      NEXT_PUBLIC_API_MOCKING: 'disabled',
    });
    expect(
      parseClientEnv({
        NEXT_PUBLIC_API_URL: 'https://example.test',
        NEXT_PUBLIC_API_MOCKING: 'enabled',
      }).NEXT_PUBLIC_API_MOCKING,
    ).toBe('enabled');
  });
  it.each([
    [{}, 'API_BASE_URL'],
    [{ API_BASE_URL: 'file:///secret' }, 'API_BASE_URL'],
  ])('rejects bad server input and names only the key', (raw, key) => {
    expect(() => parseServerEnv(raw)).toThrow(key);
  });
  it.each([
    [{}, 'NEXT_PUBLIC_API_URL'],
    [{ NEXT_PUBLIC_API_URL: '/relative' }, 'NEXT_PUBLIC_API_URL'],
    [
      {
        NEXT_PUBLIC_API_URL: 'https://example.test',
        NEXT_PUBLIC_API_MOCKING: 'yes',
      },
      'NEXT_PUBLIC_API_MOCKING',
    ],
  ])('rejects bad client input and names only the key', (raw, key) => {
    expect(() => parseClientEnv(raw)).toThrow(key);
  });
});
