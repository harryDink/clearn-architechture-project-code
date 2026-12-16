# Data Model: Project Foundation

This foundation introduces **no business entity, database table, migration or persistent state**. The following are transient configuration and transport values. Their exact TypeScript/Go representations are implementation choices constrained by the stated validation behavior.

## Frontend environment

| Value | Fields | Validation | Visibility |
|---|---|---|---|
| Server environment | `API_BASE_URL` | Required absolute HTTP(S) URL | Server only |
| Client environment | `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_API_MOCKING` | API URL is required absolute HTTP(S) URL; mocking is optional `enabled` or `disabled`, default `disabled` | Public client values only |

`parseServerEnv(raw)` and `parseClientEnv(raw)` accept supplied objects and return validated values or throw an error naming invalid keys. They never read process state. `env.ts` and `env.client.ts` are the only readers of `process.env`; the client reader names each public key statically. Values are fixed at application start/build as appropriate. Errors must not echo secrets.

## HTTP transport result

| Value | Fields | Validation/behavior |
|---|---|---|
| Successful JSON response | Parsed body | Caller supplies a Zod schema; reject a body that does not match it before feature code receives it. |
| Transport error | Kind (`network`, `http`, `invalid-response`), message, optional status | Preserve a safe, useful error category; do not present a failed response as successful data. |

The wrapper has no baked-in business path. `shared/utils/join-url.ts` normalizes a configured base URL and request path without changing query parameters. It is pure and unit-tested.

## Backend environment

| Value | Fields | Validation/behavior |
|---|---|---|
| Server config | `PORT`, `FRONTEND_ORIGIN`, `LOG_LEVEL` | Port is valid, origin is an explicit HTTP(S) origin rather than `*`, log level is supported; invalid config stops startup with a named error. |

No PostgreSQL DSN or secret is required for this no-persistence phase. A future database feature must add GORM/PostgreSQL configuration and migrations under the Constitution before connecting.

## State transitions

No persistent state transitions exist. The root page may render a normal, loading or error UI state according to the framework. The error UI exposes a retry action; successful retry returns to normal rendering.
