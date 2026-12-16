import { describe, expect, it } from 'vitest';
import { cn } from './cn';

describe('cn', () => {
  it('merges conflicting Tailwind classes', () => {
    expect(cn('px-2', 'px-4', false && 'hidden')).toBe('px-4');
  });
  it('handles empty inputs', () => {
    expect(cn()).toBe('');
  });
});
