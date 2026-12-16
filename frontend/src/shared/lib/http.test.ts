import { http, HttpResponse } from 'msw';
import { z } from 'zod';
import { describe, expect, it } from 'vitest';
import { server } from './msw/server';
import { HttpError, requestJson } from './http';

const schema = z.object({ ok: z.boolean() });
const base = 'https://example.test/api';

describe('requestJson', () => {
  it('supports a generic foundation request without a schema', async () => {
    server.use(
      http.get('https://example.test/api/value', () =>
        HttpResponse.json({ ok: true }),
      ),
    );
    await expect(requestJson(base, '/value')).resolves.toEqual({ ok: true });
  });
  it('returns validated JSON', async () => {
    server.use(
      http.get('https://example.test/api/value', () =>
        HttpResponse.json({ ok: true }),
      ),
    );
    await expect(requestJson(base, '/value', schema)).resolves.toEqual({
      ok: true,
    });
  });
  it('classifies HTTP failures', async () => {
    server.use(
      http.get(
        'https://example.test/api/value',
        () => new HttpResponse(null, { status: 503 }),
      ),
    );
    await expect(requestJson(base, '/value', schema)).rejects.toMatchObject({
      kind: 'http',
      status: 503,
    });
  });
  it('rejects malformed JSON', async () => {
    server.use(
      http.get(
        'https://example.test/api/value',
        () =>
          new HttpResponse('{', {
            headers: { 'Content-Type': 'application/json' },
          }),
      ),
    );
    await expect(requestJson(base, '/value', schema)).rejects.toMatchObject({
      kind: 'invalid-response',
    });
  });
  it('rejects data outside the schema', async () => {
    server.use(
      http.get('https://example.test/api/value', () =>
        HttpResponse.json({ ok: 'yes' }),
      ),
    );
    await expect(requestJson(base, '/value', schema)).rejects.toMatchObject({
      kind: 'invalid-response',
    });
  });
  it('classifies network failures', async () => {
    server.use(
      http.get('https://example.test/api/value', () => HttpResponse.error()),
    );
    await expect(requestJson(base, '/value', schema)).rejects.toMatchObject({
      kind: 'network',
    });
  });
  it('exposes typed transport failures', () => {
    expect(new HttpError('network', 'Unavailable').kind).toBe('network');
  });
});
