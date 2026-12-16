# Quickstart and Validation: Project Foundation

This guide describes the implemented foundation and its acceptance checks.

## Prerequisites

- Node.js 24 LTS with npm; Go 1.27.4; `golangci-lint` v2.15.0.
- The frontend pins Next.js 16.5.0 and React 19.3.1 in `package-lock.json`; the backend pins Fiber v3.7.0 and zap v1.28.0 in `go.mod`.
- No running API or database is needed for unit tests and builds. CI provisions PostgreSQL for the integration command even though this feature adds no repository tests.

## Configure and install

From the repository root in PowerShell:

```powershell
Copy-Item frontend/.env.example frontend/.env.local
npm --prefix frontend ci
go -C backend mod download
```

The frontend uses `.env.local`; the backend reads process environment directly. For a local backend run, set `PORT=8080`, `FRONTEND_ORIGIN=http://localhost:3000`, and `LOG_LEVEL=info` in the shell as shown in `backend/README.md`. Both example files contain only nonsecret development values.

## Frontend gates

```powershell
npm --prefix frontend run format:check
npm --prefix frontend run lint
npm --prefix frontend run typecheck
npm --prefix frontend run test
npm --prefix frontend run build
```

Each command must exit zero. `typecheck` runs `next typegen` then `tsc --noEmit` so it works on a clean checkout. Tests cover shared HTTP, `cn`, both env parsers, `join-url` and interactive error handling. Unit tests run without real network access or changes to `process.env`. The production build must be inspected for absence of MSW code and mock fixtures, as detailed in [research](research.md#r5-msw-lifecycle-and-production-exclusion).

## Backend gates

```powershell
Set-Location backend
golangci-lint run ./...
go test ./...
go build ./...
```

Run these commands from `backend/`; return to the repository root afterward. `.golangci.yml` must enable a nonmutating gofmt check as part of `golangci-lint run`, and CI must fail on formatting differences. Backend tests must not open a listener or connect to PostgreSQL. The CI integration command uses `go test -tags=integration ./...` in `backend/` with PostgreSQL available; no repository integration case exists in this phase. Coverage for usecase/mapper/entity is reported as not applicable until those packages exist, then must enforce the Constitution's 80% threshold.

## Smoke and boundary checks

1. Start the frontend with `npm --prefix frontend run dev`; open `/` and confirm the `Project Foundation` heading and Button. Check the loading and error states using a controlled development/test render; the error action must retry.
2. Start the backend according to `backend/README.md`; confirm it starts with valid config and rejects invalid `FRONTEND_ORIGIN`/port. An unmatched request returns the JSON error envelope from the [UI contract](contracts/foundation-ui.md).
3. Run the lint fixture/check for forbidden reverse, deep, relative and dynamic imports. Every invalid sample must fail and a valid app-to-feature public import must pass. The only shared-to-feature exception is `shared/lib/msw/handlers.ts` importing future `features/*/api/mocks.ts`.
4. Inspect `.next/static/` and `.next/server/` for zero MSW/mock payloads, then review the repository for zero real secrets, business modules, business endpoints and migration scripts. The public MSW worker asset is only used by the optional development switch.

All gates and checks must pass before the foundation is considered complete. See [plan](plan.md) for scope and [data model](data-model.md) for configuration validation rules.
