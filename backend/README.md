# Backend

Single Fiber v3 process with zap logging and technical middleware. Requires Go 1.27.4. There is no business API or database connection.

Set the values shown in `.env.example` in the shell, then run:

```powershell
$env:PORT='8080'
$env:FRONTEND_ORIGIN='http://localhost:3000'
$env:LOG_LEVEL='info'
go run ./cmd/server
```

`PORT` must be 1–65535; `FRONTEND_ORIGIN` must be one explicit HTTP(S) origin; `LOG_LEVEL` accepts `debug`, `info`, `warn`, or `error`. An unmatched path returns a JSON error envelope.
Set `APP_ENV=production` when running in production to select zap's JSON production encoder; development uses its console encoder.

## Quality gates

```powershell
golangci-lint run ./...
go test ./...
go test -tags=integration ./...
go build ./...
```

## Where code belongs

| Path | Purpose |
| --- | --- |
| `cmd/server/` | Single process entrypoint |
| `internal/app/` | Dependency wiring |
| `internal/config/` | Environment parsing |
| `internal/modules/` | Future business modules |
| `pkg/server/`, `pkg/middleware/`, `pkg/logger/` | Technical HTTP and logging packages |
| `pkg/database/`, `migrations/` | Reserved for the first persistence feature |

Integration tests and usecase/mapper/entity coverage are N/A until those packages exist. CI runs the integration command with PostgreSQL and will enforce 80% domain coverage when applicable.
