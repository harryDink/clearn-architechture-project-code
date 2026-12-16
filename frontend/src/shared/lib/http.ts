import type { z } from 'zod';
import { joinUrl } from '@/shared/utils/join-url';

export type HttpErrorKind = 'network' | 'http' | 'invalid-response';

export class HttpError extends Error {
  constructor(
    public readonly kind: HttpErrorKind,
    message: string,
    public readonly status?: number,
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

export function requestJson<T extends z.ZodType>(
  base: string,
  path: string,
  schema: T,
  init?: RequestInit,
): Promise<z.output<T>>;
export function requestJson(
  base: string,
  path: string,
  schema?: undefined,
  init?: RequestInit,
): Promise<unknown>;
export async function requestJson(
  base: string,
  path: string,
  schema?: z.ZodType,
  init?: RequestInit,
): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(joinUrl(base, path), init);
  } catch {
    throw new HttpError('network', 'Network request failed');
  }
  if (!response.ok) {
    throw new HttpError(
      'http',
      `HTTP request failed with status ${response.status}`,
      response.status,
    );
  }
  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new HttpError('invalid-response', 'Response was not valid JSON');
  }
  if (schema) {
    const parsed = schema.safeParse(data);
    if (!parsed.success) {
      throw new HttpError(
        'invalid-response',
        'Response did not match its schema',
      );
    }
    return parsed.data;
  }
  return data;
}
