# Foundation UI Contract

**Scope**: Visible behavior of the root route only. No authentication, business action or backend endpoint is introduced.

| Route/state | Observable result |
|---|---|
| `/` normal | A simple Project Foundation page renders a heading and one base UI primitive. It contains no business content or remote data requirement. |
| `/` loading | A recognizable loading state appears when the root segment suspends. It contains no business data. |
| `/` unexpected render error | A concise error message and retry action appear. Activating retry invokes the framework reset behavior. |

The root `page.tsx` stays at or below 80 lines and renders `features/home` through its `index.ts` public API. The `home` feature owns the visible screen and may use primitives from `shared/ui`. `error.tsx` is a thin client error boundary. `loading.tsx` and the root layout remain server rendered unless framework rules require otherwise.

**Backend interface**: No business routes exist in this phase. The single Fiber application may return a standardized JSON error envelope for unmatched requests, `{ "error": { "code": string, "message": string } }`, without claiming an API endpoint. Any future endpoint requires a versioned `/api/v1/...` contract before implementation.
