# Land Clearance Management (Hệ thống Quản lý Giải phóng Mặt bằng)

Hệ thống quản lý công tác **Giải phóng Mặt bằng (GPMB)**, được xây dựng theo kiến trúc tách biệt hoàn toàn giữa **Backend Go (Clean Architecture)** và **Frontend Next.js (Feature-Based Architecture)**, vận hành theo quy trình **Spec Kit** (Contract-First & Unit Test bắt buộc).

---

## 1. Kiến trúc tổng thể

```mermaid
flowchart LR
  subgraph FE["frontend/ (Next.js 16 — Feature-Based)"]
    APP["src/app/ (Thin routes ≤ 80 dòng)"]
    FEAT["src/features/<domain>/ (api, components, hooks, schemas, index.ts)"]
    SHARED["src/shared/ (ui, lib, http, env, msw)"]
    APP --> FEAT --> SHARED
  end

  subgraph BE["backend/ (Go 1.27 — Clean Architecture)"]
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
  MOCK["mockup/ (CHỈ ĐỌC — Nguyên mẫu nghiệp vụ & UI)"]

  FE <-->|"HTTP JSON /api/v1/... (camelCase)"| BE
  REPO --> DB
  MOCK -.->|"Tham khảo khi migrate"| FE
  MOCK -.->|"Tham khảo khi migrate"| BE
```

---

## 2. Công nghệ sử dụng (Tech Stack)

| Lớp | Công nghệ bắt buộc |
| --- | --- |
| **Backend** | Go `1.27.4` (monolith 1 binary), Fiber v3, GORM, PostgreSQL, `go.uber.org/zap`, `golangci-lint` |
| **Frontend** | Next.js 16 (App Router), React 19, TypeScript (`strict: true`), Tailwind CSS v4, shadcn/ui, `cva`, `lucide-react` |
| **State & Form (FE)** | TanStack Query (server state), Zustand (client UI state), `nuqs` / `searchParams` (URL state), React Hook Form + Zod |
| **Kiểm thử (Testing)** | Backend: `go test` (table-driven, coverage ≥ 80% cho `usecase/mapper/entity`) + integration test (`//go:build integration`); Frontend: Vitest + React Testing Library + MSW |
| **CI/CD** | GitHub Actions ([.github/workflows/ci.yml](.github/workflows/ci.yml)), Dependabot ([.github/dependabot.yml](.github/dependabot.yml)) |

---

## 3. Cấu trúc Repository

```text
land-clearance-management/
├── AGENTS.md                  # Quy tắc gốc thống nhất cho AI (Single Source of Truth)
├── CLAUDE.md                  # Điểm vào cho Claude Code (tham chiếu AGENTS.md)
├── .agents/skills/            # Skills cho Antigravity (Spec Kit + migrate-mockup-feature)
├── .claude/skills/            # Skills đồng bộ cho Claude Code
├── .specify/                  # Spec Kit: Hiến pháp (constitution.md), templates, scripts
├── .github/                   # CI/CD workflows (ci.yml) & dependabot.yml
├── specs/                     # Đặc tả, plan, data-model, API contracts, tasks theo từng feature
├── backend/                   # Ứng dụng Backend sản phẩm (Go Clean Architecture)
├── frontend/                  # Ứng dụng Frontend sản phẩm (Next.js Feature-Based)
└── mockup/                    # [CHỈ ĐỌC] Nguyên mẫu nghiệp vụ & UI GPMB dùng để tham khảo
```

### Lưu ý về thư mục `mockup/` (CHỈ ĐỌC)
- `mockup/` là nguyên mẫu prototype cũ chứa đầy đủ luồng nghiệp vụ GPMB: dự án (`du-an`), thửa đất (`thua-dat`), kiểm đếm (`kiem-dem`), kiểm kê chi tiết (`kiem-ke-chi-tiet`), phương án bồi thường (`phuong-an`), đơn giá bổ sung (`gia-bo-sung`), bản đồ (`ban-do`), văn bản & thư viện (`van-ban`, `thu-vien`), ý kiến & cổng người dân (`y-kien`, `cong-nguoi-dan`, `gui-dien-tu`), báo cáo & nhật ký (`bao-cao`, `nhat-ky`), trợ lý AI (`tro-ly-ai`).
- **Quy định**: Chỉ đọc để tham khảo nghiệp vụ/UI khi xây dựng lại trên `backend/` và `frontend/`. **Không sửa code trong `mockup/`**, **không import từ `mockup/`**, và **không áp dụng `mockup/AI_RULES.md`**.

---

## 4. Tài liệu & Quy chuẩn cho AI / Thành viên dự án

Thứ tự ưu tiên khi có mâu thuẫn:
1. **[.specify/memory/constitution.md](.specify/memory/constitution.md)** — Hiến pháp kiến trúc v5.2.0 (hiệu lực cao nhất).
2. **[AGENTS.md](AGENTS.md)** (và [CLAUDE.md](CLAUDE.md)) — Quy tắc vận hành thống nhất cho AI (Antigravity & Claude Code).
3. **`specs/<feature>/`** — Đặc tả, thiết kế và API contract của tính năng đang phát triển.
4. **[backend/README.md](backend/README.md)** & **[frontend/README.md](frontend/README.md)** — Hướng dẫn chi tiết cho từng ứng dụng.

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

## 6. Cổng chất lượng bắt buộc (Quality Gates)

Mọi thay đổi phải vượt qua toàn bộ lệnh kiểm tra trước khi merge:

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

## 7. Quy trình phát triển & Bộ Skills

Dự án hỗ trợ song song **Antigravity** (`.agents/skills/`) và **Claude Code** (`.claude/skills/`):

| Skill / Lệnh | Mục đích |
| --- | --- |
| `migrate-mockup-feature` | Quy trình chuẩn chuyển đổi 1 phân hệ từ `mockup/` sang `backend/` + `frontend/` |
| `/speckit-specify` | Viết đặc tả nghiệp vụ (`specs/<id>-<feature>/spec.md`) |
| `/speckit-clarify` | Làm rõ các điểm mơ hồ trong đặc tả trước khi thiết kế |
| `/speckit-plan` | Lập kế hoạch kỹ thuật, `data-model.md`, API `contracts/` và Constitution Check |
| `/speckit-tasks` | Chia nhỏ task theo thứ tự phụ thuộc (bắt buộc kèm unit test) |
| `/speckit-implement` | Triển khai code theo `tasks.md` và xác minh cổng chất lượng |
| `/speckit-analyze` / `/speckit-converge` | Kiểm tra nhất quán giữa spec–plan–tasks–code |
| `/speckit-constitution` | Cập nhật Hiến pháp dự án (kèm Sync Impact Report) |

**Quy ước triển khai & Git**:
- Thay đổi chạm cả hai phía tuân thủ thứ tự: **Contract (`specs/<feature>/contracts/`) → Backend → Frontend**.
- Commit theo chuẩn **Conventional Commits** (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`), khuyến khích kèm scope `backend` hoặc `frontend` (ví dụ `feat(backend): add project module`).
