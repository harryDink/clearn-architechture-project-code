# Frontend

Next.js App Router foundation. Requires Node.js 24 and npm. No backend API is needed to build or test.

```powershell
Copy-Item .env.example .env.local
npm ci
npm run dev
```

The example environment points to local development addresses. `NEXT_PUBLIC_API_MOCKING=enabled` starts the browser MSW worker only in development. No feature handler exists yet.

## Quality gates

```powershell
npm run format:check
npm run lint
npm run typecheck
npm run test
npm run build
```

`lint` includes import-boundary fixtures. Run `node tests/boundaries/check-imports.mjs` separately when changing the rule.
`typecheck` generates Next.js route types before running `tsc --noEmit`, so it also works on a clean checkout.

## Where code belongs

| Path                 | Purpose                                                   |
| -------------------- | --------------------------------------------------------- |
| `src/app/`           | Thin routes, root layout, loading/error states, providers |
| `src/features/home/` | Visible foundation page through its `index.ts` public API |
| `src/shared/ui/`     | shadcn-style UI primitives                                |
| `src/shared/lib/`    | Environment validation, HTTP transport, MSW setup, `cn`   |
| `src/shared/utils/`  | Pure reusable helpers                                     |

No business data, form, store or API client is implemented yet. New features must publish their public API through `index.ts`; only `shared/lib/msw/handlers.ts` may import feature mock handlers.
