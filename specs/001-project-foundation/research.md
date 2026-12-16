# Research: Project Foundation

**Date**: 2026-12-03  
**Constitution**: 5.1.0  
**Status**: All technical unknowns resolved for planning.

## R1. Toolchain and two independent applications

**Decision**: Use `frontend/` as a standalone Next.js App Router application with TypeScript strict, Node.js 24 LTS and an npm lockfile; use `backend/` as a standalone Go module targeting Go 1.27, with its own README and commands. Pin compatible dependency versions in manifests and lockfiles during implementation rather than relying on floating versions.

**Rationale**: The Constitution mandates exactly two independent applications. Node 24 is LTS and exceeds Next's minimum. Go 1.27 is the current stable line and meets Fiber v3's Go 1.26 minimum. [Next installation](https://nextjs.org/docs/app/getting-started/installation), [Go release history](https://go.dev/doc/devel/release), [Fiber v3 installation](https://docs.gofiber.io/next/).

**Alternatives considered**: Root monorepo package manager or shared code package adds a third package and cross-application coupling; one combined build contradicts independent gates.

## R2. Frontend UI, providers and route states

**Decision**: Use `src/app` with `@/*` alias; keep `layout.tsx` server rendered and put QueryClientProvider plus `NuqsAdapter` in a thin client `providers.tsx`. Configure shadcn aliases toward `shared/ui` and `shared/lib`; add only a Button primitive. Put the real `/` screen in `features/home/components/HomeScreen.tsx`, export it from `features/home/index.ts`, and have the thin route render that public API. This is a visible foundation page with no business logic or API, not a placeholder domain. Use Tailwind and `cva` for Button variants, lucide-react for an icon on the home screen. Put root `loading.tsx` and client `error.tsx` beside `page.tsx`. Implement `shared/lib/cn.ts` using `clsx` and `tailwind-merge`.

**Rationale**: These choices follow explicit Constitution requirements, current library integration guides and the smallest useful UI sample. [Next installation](https://nextjs.org/docs/app/getting-started/installation), [TanStack Query SSR guide](https://tanstack.com/query/latest/docs/framework/react/guides/advanced-ssr), [nuqs adapters](https://nuqs.dev/docs/adapters), [shadcn configuration](https://ui.shadcn.com/docs/components-json), [shadcn cn change](https://ui.shadcn.com/docs/changelog/2026-09-cn), [Next error](https://nextjs.org/docs/app/api-reference/file-conventions/error), [Next loading](https://nextjs.org/docs/app/api-reference/file-conventions/loading).

**Alternatives considered**: A client root layout would breach the RSC default. Additional primitives, stores or forms have no current use.

## R3. Import boundaries and type safety

**Decision**: Use ESLint file-specific restrictions for `app`, `features` and `shared`, including the exact `shared/lib/msw/handlers.ts` exception. For this foundation, forbid all direct feature-to-feature imports; composition stays in `app`, so feature cycles are impossible without adding a graph tool. Use `max-lines` on `app/**/page.tsx`; enforce `@typescript-eslint/no-explicit-any`, no TypeScript suppression directives, and Prettier. Add a validation fixture/check for static and dynamic forbidden imports and relative-path bypasses, because a static-import-only rule is insufficient by itself.

**Rationale**: The Constitution requires enforced boundaries. ESLint's import restriction rule covers static imports; disallowing all cross-feature imports also covers type-only cycles and is sufficient while there is no business feature. [ESLint no-restricted-imports](https://eslint.org/docs/latest/rules/no-restricted-imports), [ESLint max-lines](https://eslint.org/docs/latest/rules/max-lines), [no-explicit-any](https://typescript-eslint.io/rules/no-explicit-any/).

**Alternatives considered**: Relying on TypeScript strict alone leaves architectural imports unguarded. `import/no-cycle` detects runtime cycles but ignores type-only imports; a graph tool adds a dependency without present need. If future features require cross-feature imports through public APIs, amend the lint rule and add complete cycle detection then.

## R4. Environment, HTTP and mocking

**Decision**: Define pure server/client Zod parsers in `env.schema.ts`; read `process.env` only in `env.ts` and `env.client.ts`. Use `API_BASE_URL` for server access, `NEXT_PUBLIC_API_URL` for client access and `NEXT_PUBLIC_API_MOCKING` as an optional `enabled`/`disabled` dev switch. The client module must reference each public variable statically. HTTP wrapper accepts a URL/path and optional Zod response schema, normalizes HTTP/network/invalid-JSON errors, and does not encode business endpoints. The absence of a response schema is limited to generic foundation requests; feature APIs must pass schemas under the Constitution.

**Rationale**: Static public env references are required for Next.js inlining. Separating pure parsing makes success and failure cases testable without mutating process state. [Next environment variables](https://nextjs.org/docs/app/guides/environment-variables).

**Alternatives considered**: Passing all of `process.env` into client parsing cannot be safely inlined. A backend-specific feature client would create business scope prematurely.

## R5. MSW lifecycle and production exclusion

**Decision**: Start with an empty shared handler collection; future feature `mocks.ts` files join only via `shared/lib/msw/handlers.ts`. Use `setupServer` in Vitest with listen/reset/close lifecycle. Generate the browser worker asset and load browser setup only through a dev-only conditional dynamic import. Inspect production server/client build output for MSW modules, worker code and mock fixtures as an acceptance gate; if the bundler retains them, adjust the dev-only boundary before completion.

**Rationale**: MSW supports empty handler arrays and the documented Node/browser setup. A conditional import alone does not prove production exclusion. [MSW Node guide](https://mswjs.io/guides/integrations/node), [MSW browser guide](https://mswjs.io/guides/integrations/browser), [setupWorker](https://mswjs.io/api/setup-worker/).

**Alternatives considered**: Eagerly importing mock modules violates the Constitution. Creating a fake feature solely for a handler violates the scope boundary.

## R6. Minimal backend and quality gates

**Decision**: Use one Fiber v3 application composed in `internal/app`, with `cmd/server` as entrypoint. Set up zap, explicit frontend-origin CORS, request ID, request logging, panic recovery and a uniform error handler, but no business routes. Keep `pkg/database`, migration files and GORM connection out until persistence is needed; document/placeholder the reserved directories. Test configuration and app construction using Fiber `app.Test` without opening a listener or connecting to PostgreSQL. Run `gofmt` check, `golangci-lint run ./...`, `go test ./...`, and `go build ./...` independently. Prepare an integration-test command/tag; no repository integration test or usecase/mapper/entity coverage threshold is measurable until such packages exist.

**Rationale**: Fiber recovery is opt-in and CORS defaults to wildcard; both require explicit setup under the Constitution. Empty directories are not Go packages. GORM/PostgreSQL setup has no consumer in this foundation. [Fiber app](https://docs.gofiber.io/next/api/app/), [Fiber error handling](https://docs.gofiber.io/next/guide/error-handling/), [Fiber CORS](https://docs.gofiber.io/next/middleware/cors/), [Fiber request ID](https://docs.gofiber.io/next/middleware/requestid/), [Go modules](https://go.dev/ref/mod), [GORM connection guide](https://gorm.io/docs/connecting_to_the_database.html), [golangci-lint](https://golangci-lint.run/docs/welcome/quick-start/).

**Alternatives considered**: Opening a database connection or defining an empty business module would increase scope without verifying any real behavior.

## R7. Test shape

**Decision**: Use Vitest with jsdom, React Testing Library, path alias support and MSW for HTTP tests. Colocate tests with HTTP, `cn`, pure env parsers, a generic `shared/utils` helper and the interactive error state. Unit-test server and client env schemas with input objects. Keep async RSC out of Vitest component tests; validate the page through build and a manual smoke check.

**Rationale**: Next's testing guide notes that Vitest does not support async Server Components. [Next Vitest guide](https://nextjs.org/docs/app/guides/testing/vitest).

**Alternatives considered**: Snapshot-only tests would mirror markup without testing behavior. End-to-end tooling is unnecessary for a single nonbusiness page.
