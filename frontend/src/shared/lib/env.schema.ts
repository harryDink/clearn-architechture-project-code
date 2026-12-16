import { z } from 'zod';

const httpUrl = z.string().refine((value) => {
  try {
    const url = new URL(value);
    return (
      (url.protocol === 'http:' || url.protocol === 'https:') &&
      Boolean(url.host)
    );
  } catch {
    return false;
  }
});

const serverSchema = z.object({ API_BASE_URL: httpUrl });
const clientSchema = z.object({
  NEXT_PUBLIC_API_URL: httpUrl,
  NEXT_PUBLIC_API_MOCKING: z.enum(['enabled', 'disabled']).default('disabled'),
});

function parse<T extends z.ZodType>(schema: T, raw: unknown): z.output<T> {
  const result = schema.safeParse(raw);
  if (!result.success) {
    throw new Error(
      `Invalid environment: ${[...new Set(result.error.issues.map((issue) => issue.path.join('.')))].join(', ')}`,
    );
  }
  return result.data;
}

export function parseServerEnv(raw: unknown): z.output<typeof serverSchema> {
  return parse(serverSchema, raw);
}

export function parseClientEnv(raw: unknown): z.output<typeof clientSchema> {
  return parse(clientSchema, raw);
}
