# Implementation Plan: Project Foundation

**Branch**: `main` (working branch; Spec Kit feature ID `001-project-foundation`) | **Date**: 2026-12-03 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/001-project-foundation/spec.md`

## Summary

Create two independently buildable applications under `frontend/` and `backend/`. The frontend establishes the App Router, three-layer import boundary, mandated UI/provider stack, shared HTTP/env/MSW utilities, a nonbusiness home screen and meaningful unit tests. The backend establishes one Fiber process with constitution-required middleware and structured logging, without routes or persistence. CI and local commands prove lint, formatting, type checking, tests and builds. No business module, API endpoint, form, store or migration is introduced.

## Technical Context

**Language/Version**: TypeScript 5+ with `strict: true` on Node.js 24 LTS; Go 1.27.x. Pin actual compatible dependency versions and lockfiles during implementation.  
**Primary Dependencies**: Frontend: Next.js App Router, React, Tailwind CSS, shadcn/ui, `cva`, lucide-react, TanStack Query, Zustand, nuqs, React Hook Form, Zod, `cn`. Backend: Fiber v3, zap. GORM and PostgreSQL are reserved for the first persistence use; no connection is instantiated now.  
**Storage**: None in this foundation; no tables or migrations.  
**Testing**: Vitest + React Testing Library + MSW on frontend; Go unit tests with Fiber `app.Test` on backend. CI includes the integration-test invocation with PostgreSQL, but there are no repository integration cases yet.  
**Target Platform**: Next.js browser and Node server; single Go HTTP process.  
**Project Type**: Two independent web applications in one repository.  
**Performance Goals**: No traffic or latency target applies before business routes; local quality gates must finish successfully on a clean checkout.  
**Constraints**: Constitution 5.1.0; no business features; no real secrets; no cross-application imports; no network or database required for unit tests; production bundle excludes MSW and mocks.  
**Scale/Scope**: One root sample route backed by a small `home` feature, one base UI primitive, shared infrastructure and no business modules or endpoints.

## Constitution Check

*GATE: Checked before research and again after Phase 1 design. All applicable design gates pass; implementation evidence remains a task for `/speckit-implement`.*

| Principle | Pre-research gate | Post-design evidence |
|---|---|---|
| I. Frontend / Backend separation | PASS | `frontend/` and `backend/` each own manifest, README, scripts and tests. No shared source package; future communication only over HTTP. |
| II. Backend Clean Architecture | PASS | One Fiber process; `cmd/server` and `internal/app` compose config, server and middleware. `internal/modules/` stays empty; no entity/dto/mapper/usecase/handler/repository packages are invented. `pkg/` has no import of `internal/`. GORM is mandatory when persistence is added, and no persistence is added here. |
| III. Frontend Feature-Based Architecture | PASS | `app → features → shared` is linted; feature-to-feature imports are forbidden at this stage. Only `shared/lib/msw/handlers.ts` may later import feature mocks. Root providers include QueryClientProvider and NuqsAdapter. `page.tsx` is server rendered, ≤80 lines and renders only the public `features/home` screen; `error.tsx` and `providers.tsx` are thin client exceptions. Env and mocks follow required isolation. |
| IV. API Contract-First | PASS | No endpoint is introduced or changed, so there is no OpenAPI contract. [Foundation UI contract](contracts/foundation-ui.md) records the only visible route and error behavior. The generic HTTP wrapper does not define a backend API. |
| V. Mandatory Unit Tests | PASS | Tests are planned for each new logic-bearing shared helper, env parser, HTTP wrapper, app setup and backend middleware/config. Frontend uses Vitest/RTL/MSW; backend uses Go unit tests and format/lint gates. Integration command runs in CI with PostgreSQL; no repository tests exist yet. Coverage ≥80% for usecase/mapper/entity begins when those packages exist, and CI reports them as not applicable until then. |
| VI. YAGNI | PASS | One route, one primitive, one real user-visible `home` screen, no unused DB connection, no extra app/package, no business state or endpoint. Mandated but unused frontend dependencies are installed only because Constitution requires them. |

**Touched backend layers**: composition root (`cmd/server`, `internal/app`), configuration (`internal/config`) and shared technical packages (`pkg/server`, `pkg/logger`, `pkg/middleware`). No Clean Architecture business layer is touched.  
**Touched frontend layers**: `app`, the small `home` feature and `shared`. `home` serves the actual root page without business logic; its unused subfolders are reserved, not filled with fake code.

## Project Structure

### Documentation (this feature)

```text
specs/001-project-foundation/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── foundation-ui.md
└── checklists/
    └── requirements.md
```

`tasks.md` is created later by `/speckit-tasks`.

### Source Code (repository root)

```text
clean-architecture-starter/
├── .github/workflows/ci.yml
├── backend/
│   ├── README.md
│   ├── go.mod, go.sum, .golangci.yml, .env.example
│   ├── cmd/server/main.go
│   ├── internal/
│   │   ├── app/app.go
│   │   ├── config/config.go, config_test.go
│   │   └── modules/                 # reserved; no domain yet
│   ├── pkg/
│   │   ├── server/                  # Fiber factory, JSON error handler + tests
│   │   ├── logger/                  # zap initialization
│   │   ├── middleware/              # CORS, request ID, logging, recover + tests
│   │   └── database/                # reserved; no GORM connection yet
│   └── migrations/                  # reserved; no migration yet
└── frontend/
    ├── README.md
    ├── package.json, package-lock.json, tsconfig.json
    ├── eslint.config.mjs, .prettierrc, components.json
    ├── postcss.config.mjs, vitest.config.ts, .env.example
    ├── public/mockServiceWorker.js
    └── src/
        ├── app/
        │   ├── layout.tsx, providers.tsx, page.tsx
        │   ├── loading.tsx, error.tsx, globals.css
        ├── features/
        │   └── home/
        │       ├── api/, hooks/, schemas/    # reserved, no business code
        │       ├── components/HomeScreen.tsx
        │       └── index.ts
        └── shared/
            ├── ui/button.tsx
            ├── components/, hooks/, stores/, types/  # reserved
            ├── lib/
            │   ├── http.ts, cn.ts
            │   ├── env.schema.ts, env.ts, env.client.ts
            │   └── msw/handlers.ts, server.ts, browser.ts
            └── utils/join-url.ts
```

Colocate meaningful `*.test.ts(x)` or `*_test.go` files beside the logic shown above. Reserved directories use a README or placeholder; they are not runtime packages. No `features/<domain>` is created solely for scaffolding.

**Structure Decision**: Exactly two root applications. The root route imports only the public API of the real `home` screen; reusable nonbusiness logic sits in `shared`. Other feature domains start only when specified. Backend runs as a single Fiber process, with technical packages independent of `internal` and no business module yet.

## Design Sequence

1. Establish independent manifests, pinned toolchains, lockfiles, READMEs, formatting and lint/typecheck/build scripts. Add CI gates for each application.
2. Establish frontend path aliases and linted import boundaries. Verify positive and negative import fixtures, including alias/relative and dynamic cases; keep cross-feature imports forbidden until a later feature needs them.
3. Add root route, public `home` screen, providers, Tailwind/shadcn configuration and one primitive. Keep the screen free of business data. Confirm the route, loading state and recoverable error state.
4. Add pure env parsers and their tests, then server/client env entrypoints. Add HTTP wrapper and URL helper with MSW-backed and pure unit tests.
5. Add MSW test lifecycle and optional dev browser worker. Build in production mode and inspect artifacts to confirm mock modules and data are absent.
6. Compose backend config, zap, Fiber, CORS, request ID, logging, recover and uniform JSON errors. Add unit tests using `app.Test`; leave database and business module reserved.
7. Run all local and CI-equivalent gates on clean checkout. Confirm no secrets, business endpoint or domain implementation entered the repository.

## Phase 1 Design Outputs

- [research.md](research.md): technical decisions, alternatives and official sources.
- [data-model.md](data-model.md): transient configuration and HTTP result shapes; no persistent entity.
- [contracts/foundation-ui.md](contracts/foundation-ui.md): `/` route states and error contract; no backend API route.
- [quickstart.md](quickstart.md): setup, gate commands and acceptance checks.

## Complexity Tracking

No Constitution violation is proposed. The Constitution also asks for the reason for each new dependency; the direct dependency groups planned here are justified below. Exact compatible versions will be pinned during implementation.

| New dependency group | Why needed now | Simpler alternative considered |
|---|---|---|
| Next.js, React, TypeScript | Mandatory frontend runtime and strict type checking | No alternative permitted by Constitution |
| Tailwind CSS, shadcn/ui Button, `class-variance-authority`, lucide-react, `clsx` and `tailwind-merge` for `cn()` | Mandatory styling/component/icon stack and the smallest visible primitive; `cn()` merges conditional and conflicting Tailwind classes | Handwritten CSS/component stack would violate Constitution; additional primitives deferred |
| `server-only` | Fails a client import of server environment at build time | A comment cannot enforce the server/client boundary |
| TanStack Query, nuqs | Mandatory root providers and URL state adapter | Omission would make root provider requirement fail |
| Zustand, React Hook Form, Zod | Mandatory frontend stack; Zod is used immediately for env and HTTP validation | No store or form is created; resolver package deferred until a form exists |
| ESLint, TypeScript ESLint rules, Prettier | Enforce boundaries, `any` ban, page size, format and type quality gates | TypeScript alone cannot enforce repository import direction |
| Vitest, React Testing Library, MSW, jsdom, React/Vite path plugins | Mandated frontend tests; test runtime and alias resolution | Network-backed or snapshot-only tests do not cover required behavior |
| Fiber v3, zap | Mandated backend HTTP process and structured logging | Standard library HTTP/logger would violate Constitution |
| golangci-lint v2 | Mandated Go lint and nonmutating gofmt gate | `go test` alone does not cover lint/format rules |

GORM/PostgreSQL driver and migration tool are not added yet because there is no persistence consumer. Their choice remains fixed by Constitution when a data module is specified. Reserved backend database and integration/coverage gates are documented without introducing persistence code.
