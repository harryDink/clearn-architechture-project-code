import { describe, expect, it } from 'vitest';
import { joinUrl } from './join-url';

describe('joinUrl', () => {
  it.each([
    ['https://example.test/api/', '/items', 'https://example.test/api/items'],
    [
      'https://example.test/api',
      'items?sort=new&x=1',
      'https://example.test/api/items?sort=new&x=1',
    ],
    ['https://example.test/api/', '', 'https://example.test/api/'],
    ['https://example.test', '/', 'https://example.test/'],
  ])('joins paths and preserves query (%s, %s)', (base, path, expected) => {
    expect(joinUrl(base, path)).toBe(expected);
  });
});
