# Clean Architecture Starter (Go + Next.js)

Bộ khung (template) dùng chung để khởi tạo dự án mới với kiến trúc đã được chuẩn hoá sẵn:
**Backend Go theo Clean Architecture** và **Frontend Next.js theo Feature-Based Architecture**, vận hành theo quy trình **Spec Kit** (Contract-First, bắt buộc Unit Test).

Repository này **không gắn với nghiệp vụ cụ thể nào**. Nó chỉ chứa phần nền tảng (cấu hình, server, logger, middleware, HTTP client, kiểm tra ranh giới kiến trúc, CI) để mỗi dự án mới chỉ cần thêm module nghiệp vụ của riêng mình.

---

## 1. Kiến trúc tổng thể

```mermaid
flowchart LR
  subgraph FE["frontend/ (Next.js 16 — Feature-Based)"]
    APP["src/app/ (Thin routes)"]
    FEAT["src/features/<feature>/ (api, components, hooks, schemas, index.ts)"]
    SHARED["src/shared/ (ui, lib, http, env, msw)"]
    APP --> FEAT --> SHARED
  end

  subgraph BE["backend/ (Go — Clean Architecture)"]
    HDL["handler/ (Fiber v3)"]
    MAP["mapper/ (entity ⇄ dto)"]
    DTO["dto/"]
    UC["usecase/ (Business logic + Port)"]
    ENT["entity/ (Pure Go)"]
    REPO["repository/ (GORM)"]
    HDL --> DTO
    HDL --> MAP
    HDL --> UC
    MAP --> ENT
    MAP --> DTO
    UC --> ENT
    REPO --> UC
    REPO --> ENT
  end

  DB[("PostgreSQL")]

  FE <-->|"HTTP JSON /api/v1/... (camelCase)"| BE
  REPO --> DB
```

### Nguyên tắc phụ thuộc

- **Backend**: phụ thuộc chỉ hướng vào trong. `entity` là Go thuần, không biết gì về framework/DB. `usecase` định nghĩa *port* (interface) và `repository` hiện thực port đó. `handler` chỉ nhận/trả `dto`, chuyển đổi qua `mapper`.
- **Frontend**: `app/` → `features/` → `shared/`, không có chiều ngược lại. Các feature **không import chéo nhau** và chỉ được dùng qua `index.ts` (public API). Quy tắc này được kiểm tra tự động bởi `frontend/tests/boundaries/`.

Chi tiết đầy đủ nằm trong [Hiến pháp kiến trúc](.specify/memory/constitution.md).

---

## 2. Công nghệ sử dụng

| Lớp | Công nghệ |
| --- | --- |
| **Backend** | Go `1.27.4` (monolith 1 binary), Fiber v3, GORM, PostgreSQL, `go.uber.org/zap`, `golangci-lint` |
| **Frontend** | Next.js 16 (App Router), React 19, TypeScript (`strict: true`), Tailwind CSS v4, shadcn/ui, `cva`, `lucide-react` |
| **State & Form (FE)** | TanStack Query (server state), Zustand (client UI state), `nuqs` / `searchParams` (URL state), React Hook Form + Zod |
| **Kiểm thử** | Backend: `go test` (table-driven, coverage ≥ 80% cho `usecase/mapper/entity`) + integration test (`//go:build integration`); Frontend: Vitest + React Testing Library + MSW |
| **CI/CD** | GitHub Actions ([.github/workflows/ci.yml](.github/workflows/ci.yml)), Dependabot ([.github/dependabot.yml](.github/dependabot.yml)) |

---

## 3. Cấu trúc Repository

```text
clean-architecture-starter/
├── AGENTS.md                  # Quy tắc vận hành cho AI (Single Source of Truth)
├── CLAUDE.md                  # Điểm vào cho Claude Code (tham chiếu AGENTS.md)
├── .agents/skills/            # Skills cho Antigravity (Spec Kit)
├── .claude/skills/            # Skills đồng bộ cho Claude Code
├── .specify/                  # Spec Kit: Hiến pháp (constitution.md), templates, scripts
├── .github/                   # CI workflow & Dependabot
├── specs/                     # Đặc tả, plan, data-model, contracts, tasks theo từng feature
├── backend/
│   ├── cmd/server/            # Entry point
│   ├── internal/app/          # Khởi tạo & wiring ứng dụng
│   ├── internal/config/       # Đọc cấu hình từ biến môi trường
│   ├── internal/modules/      # Nơi đặt các module nghiệp vụ (entity/usecase/repository/handler/...)
│   ├── migrations/            # Migration CSDL
│   └── pkg/                   # Hạ tầng dùng chung: server, logger, middleware, database
└── frontend/
    ├── src/app/               # Routes mỏng (App Router)
    ├── src/features/          # Mỗi feature một thư mục, public API qua index.ts
    ├── src/shared/            # UI, lib, http, env, msw, stores, types, utils dùng chung
    └── tests/boundaries/      # Kiểm tra ranh giới import giữa các lớp
```

`specs/001-project-foundation/` là đặc tả của chính phần nền tảng này, có thể dùng làm ví dụ mẫu cho các feature sau.

---

## 4. Bắt đầu một dự án mới từ template

1. **Clone / tạo repo từ template** rồi xoá lịch sử git nếu muốn bắt đầu sạch.
2. **Đổi tên dự án** (hiện tại dùng tên mặc định `clean-architecture-starter`):
   - `backend/go.mod`: đổi `module clean-architecture-starter/backend` thành tên module của bạn, sau đó cập nhật các import trong `backend/` (ví dụ dùng tìm-và-thay toàn bộ thư mục).
   - `frontend/package.json`: đổi trường `name`.
3. **Cập nhật tài liệu**: tiêu đề README này, phần mô tả trong `AGENTS.md` và `.specify/memory/constitution.md` cho phù hợp dự án.
4. **Thêm feature đầu tiên** theo quy trình Spec Kit (mục 7).

---

## 5. Cài đặt & Chạy nhanh (Windows PowerShell)

### Backend (`backend/`)
Yêu cầu: **Go `1.27.4`**

```powershell
cd backend
$env:PORT='8080'
$env:FRONTEND_ORIGIN='http://localhost:3000'
$env:LOG_LEVEL='info'
go run ./cmd/server
```

Xem thêm biến môi trường trong [backend/.env.example](backend/.env.example).

### Frontend (`frontend/`)
Yêu cầu: **Node.js `24`** và **npm**

```powershell
cd frontend
Copy-Item .env.example .env.local
npm ci
npm run dev
```

> Đặt `NEXT_PUBLIC_API_MOCKING=enabled` trong `frontend/.env.local` để bật MSW ở môi trường dev (không nạp vào production bundle).

---

## 6. Cổng chất lượng (Quality Gates)

Mọi thay đổi phải vượt qua toàn bộ các lệnh sau trước khi merge (CI cũng chạy đúng các bước này):

```powershell
# Backend (từ thư mục backend/)
golangci-lint run ./...
go test ./...
go test -tags=integration ./...
go build ./...

# Frontend (từ thư mục frontend/)
npm run format:check
npm run lint
npm run typecheck
npm run test
npm run build
```

---

## 7. Quy trình phát triển với Spec Kit

Template hỗ trợ song song **Antigravity** (`.agents/skills/`) và **Claude Code** (`.claude/skills/`):

| Lệnh | Mục đích |
| --- | --- |
| `/speckit-specify` | Viết đặc tả nghiệp vụ (`specs/<id>-<feature>/spec.md`) |
| `/speckit-clarify` | Làm rõ các điểm mơ hồ trong đặc tả trước khi thiết kế |
| `/speckit-plan` | Lập kế hoạch kỹ thuật, `data-model.md`, API `contracts/` và Constitution Check |
| `/speckit-tasks` | Chia nhỏ task theo thứ tự phụ thuộc (bắt buộc kèm unit test) |
| `/speckit-implement` | Triển khai code theo `tasks.md` và xác minh cổng chất lượng |
| `/speckit-analyze` / `/speckit-converge` | Kiểm tra nhất quán giữa spec–plan–tasks–code |
| `/speckit-constitution` | Cập nhật Hiến pháp dự án (kèm Sync Impact Report) |

Thứ tự ưu tiên tài liệu khi có mâu thuẫn:
1. [.specify/memory/constitution.md](.specify/memory/constitution.md) — Hiến pháp kiến trúc (hiệu lực cao nhất).
2. [AGENTS.md](AGENTS.md) / [CLAUDE.md](CLAUDE.md) — Quy tắc vận hành cho AI.
3. `specs/<feature>/` — Đặc tả, thiết kế và API contract của feature.
4. [backend/README.md](backend/README.md) & [frontend/README.md](frontend/README.md) — Hướng dẫn chi tiết từng ứng dụng.

**Quy ước triển khai & Git**:
- Thay đổi chạm cả hai phía theo thứ tự: **Contract (`specs/<feature>/contracts/`) → Backend → Frontend**.
- Commit theo **Conventional Commits** (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`), khuyến khích kèm scope `backend` hoặc `frontend` (ví dụ `feat(backend): add user module`).
