---
description: Quy tắc làm việc thống nhất cho mọi AI agent trong dự án Land Clearance Management.
---

# AGENTS.md — Land Clearance Management

Tài liệu này là **điểm vào thống nhất (Single Source of Truth)** cho AI khi làm việc trên repository `land-clearance-management` (Hệ thống Quản lý Giải phóng Mặt bằng).

## 1. Thứ tự ưu tiên nguồn sự thật

Khi có mâu thuẫn giữa các tài liệu, áp dụng đúng thứ tự ưu tiên sau:

1. **`.specify/memory/constitution.md`** — Hiến pháp kiến trúc (hiệu lực cao nhất, bắt buộc tuân thủ).
2. **`AGENTS.md`** (file này) — Tóm tắt vận hành nhanh cho AI.
3. **`specs/<feature>/`** — Đặc tả (`spec.md`), thiết kế (`plan.md`, `data-model.md`, `contracts/`), danh sách việc (`tasks.md`) của feature hiện tại.
4. **`mockup/`** — **CHỈ ĐỌC (Read-only)**: nguyên mẫu nghiệp vụ & UI cũ để tham khảo khi xây dựng lại tính năng.

> **CẢNH BÁO QUAN TRỌNG VỀ `mockup/`**:
> - **KHÔNG** chỉnh sửa code trong `mockup/` trừ khi người dùng yêu cầu tường minh.
> - **KHÔNG** áp dụng `mockup/AI_RULES.md` (file này thuộc prototype cũ dùng Next.js 15, Tailwind v3, React Context, gọi `fetch` trực tiếp — **mâu thuẫn hoàn toàn** với kiến trúc sản phẩm).
> - **KHÔNG** import bất kỳ file nào từ `mockup/` vào `frontend/` hoặc `backend/`.

## 2. Cấu trúc Repository

```text
land-clearance-management/
├── AGENTS.md                  # Rule gốc cho Antigravity & các AI agent
├── CLAUDE.md                  # Điểm vào cho Claude Code (trỏ về AGENTS.md)
├── .agents/skills/            # Skills cho Antigravity (Spec Kit + dự án)
├── .claude/skills/            # Skills đồng bộ cho Claude Code
├── .specify/                  # Spec Kit (constitution.md, templates, scripts)
├── specs/                     # Spec, plan, contracts, tasks theo từng feature
├── backend/                   # Ứng dụng Backend sản phẩm (Go + Fiber v3 + GORM + PostgreSQL + zap)
├── frontend/                  # Ứng dụng Frontend sản phẩm (Next.js 16 + React 19 + Tailwind v4)
└── mockup/                    # [CHỈ ĐỌC] Nguyên mẫu nghiệp vụ & UI GPMB tham khảo
```

## 3. Quy tắc Backend (`backend/`)

- **Stack**: Go `1.27.4` (monolith 1 binary), Fiber v3, GORM + PostgreSQL, `go.uber.org/zap`.
- **Clean Architecture — đúng 6 package** trong `backend/internal/modules/<module>/`:
  - `entity/`: chỉ struct nghiệp vụ + lỗi nghiệp vụ (`errors.go`). Go thuần, **cấm** import Fiber/GORM/zap/`dto/`, **cấm** tag `gorm` hay `json`.
  - `dto/`: chỉ struct request/response API (tag `json`, `validate`). **Cấm** logic nghiệp vụ, **cấm** import `entity/`.
  - `mapper/`: hàm thuần chuyển đổi `entity ⇄ dto`. Là package **duy nhất** được import cả `entity/` và `dto/`.
  - `usecase/`: toàn bộ business logic và repository interface (port). Chỉ làm việc với `entity/`; **cấm** import `dto/`, `mapper/`, Fiber, GORM.
  - `handler/`: Fiber endpoints + đăng ký route. Parse/validate `dto` → `mapper` → `usecase` → `mapper` → JSON. **Cấm** chứa nghiệp vụ hoặc chạm DB.
  - `repository/`: cài đặt interface của `usecase/` bằng GORM (persistence model riêng + chuyển đổi nội bộ sang/từ `entity`). Nơi **duy nhất** dùng `*gorm.DB`.
- **DI & Logging**: Inject mọi phụ thuộc qua constructor ở `internal/app/` (`cmd/server`). Không biến global/singleton. Dùng `*zap.Logger` được inject; **cấm** `log`, `fmt.Print*`, `zap.L()`. `entity/`, `dto/`, `mapper/` không được log.
- **Database**: Migration SQL có version trong `backend/migrations/`; bảng/cột `snake_case`, thời gian `timestamptz` UTC; ghi nhiều bảng phải trong transaction qua interface ở `usecase/`.
- **Unit Test (BẮT BUỘC)**:
  - Table-driven tests cho `usecase/` (mock repo interface), `mapper/` (đủ 2 chiều), `entity/` (nếu có logic), `handler/` (`app.Test()` với usecase mock).
  - Coverage `usecase/` + `mapper/` + `entity/` **≥ 80%**.
  - Integration test của `repository/` tách bằng build tag `//go:build integration`.

## 4. Quy tắc Frontend (`frontend/`)

- **Stack bắt buộc**: Next.js 16 (App Router), TypeScript `strict: true`, Tailwind CSS v4, shadcn/ui, `cva`, `lucide-react`, TanStack Query, Zustand, `nuqs`, React Hook Form + Zod, Vitest + React Testing Library + MSW.
- **3 tầng một chiều `app → features → shared`** (ép bởi ESLint + `tests/boundaries/check-imports.mjs`):
  - `src/app/`: thin routing layer. Mỗi `page.tsx` **≤ 80 dòng**, kèm `loading.tsx` và `error.tsx`. Root `layout.tsx` bọc `<Providers>` (`QueryClientProvider` + `<NuqsAdapter>`).
  - `src/features/<domain>/`: tự chứa `api/`, `components/`, `hooks/`, `schemas/`, `stores/` (tùy chọn, không export), và `index.ts` (**public API duy nhất**).
  - `src/shared/`: hạ tầng & UI dùng chung (`ui/`, `components/`, `hooks/`, `lib/`, `stores/`, `utils/`, `types/`), **không chứa business logic**.
- **Ranh giới import & Cách ly mock**:
  - Chỉ import feature từ bên ngoài qua `@/features/<domain>` (`index.ts`). Cấm deep import, cấm `features → app`, cấm `shared → features` (trừ ngoại lệ duy nhất: `shared/lib/msw/handlers.ts` import `features/<domain>/api/mocks.ts`).
  - `mocks.ts` **không** export qua `index.ts`; MSW chỉ nạp trong Vitest setup hoặc dynamic import có điều kiện ở dev (`msw` ở `devDependencies`).
- **Rendering & State**:
  - Mặc định React Server Components. Đẩy `'use client'` xuống leaf component nhỏ nhất (ngoại lệ framework bắt buộc: `error.tsx`, `global-error.tsx`, `app/providers.tsx`).
  - **Cấm** dùng `useEffect` để fetch API; **cấm** gọi `fetch` trực tiếp trong component (phải qua `features/<domain>/api/` + `shared/lib/http.ts`).
  - Filter / pagination / sort / tab lưu trên URL bằng `nuqs` / `searchParams`.
  - **Cấm** lưu server state vào Zustand. Zustand dùng atomic selector (`useStore((s) => s.field)`), actions đóng gói trong store; dùng `skipHydration` nếu có `persist`.
- **Styling & Type Safety**:
  - Chỉ Tailwind CSS + `cn()` + `cva` + `lucide-react`. Không tạo file `.css`/`.module.css` mới (trừ `globals.css`); không nối chuỗi class động.
  - **Cấm** `any`, `as any`, `@ts-ignore`, `@ts-nocheck`. Parse mọi API response bằng Zod tại `api/`; suy kiểu bằng `z.infer`; form dùng RHF + `zodResolver`.
  - Env qua `shared/lib/env.schema.ts` + `env.ts` / `env.client.ts`. Test env bằng object giả, **cấm** sửa `process.env` trong test.

## 5. Quy tắc API Contract-First

- Thiết kế contract trong `specs/<feature>/contracts/` trước khi code cả hai phía.
- Route prefix: `/api/v1/...`. JSON field: `camelCase`.
- Format lỗi thống nhất: `{ "error": { "code": "...", "message": "..." } }`.
- Thứ tự triển khai khi chạm cả 2 phía: **Contract → Backend → Frontend**.

## 6. Quy trình & Skills

- **Luồng phát triển feature (Spec Kit)**:
  `/speckit-specify` → `/speckit-clarify` → `/speckit-plan` → `/speckit-tasks` → `/speckit-implement`
- **Migrate tính năng từ `mockup/`**: Kích hoạt skill **`migrate-mockup-feature`** để phân tích domain từ `mockup/`, lập spec/contract và xây dựng lại đúng chuẩn vào `backend/` + `frontend/`.
- **Đồng bộ Skills giữa 2 công cụ**: Repo hỗ trợ song song Antigravity (`.agents/skills/`) và Claude Code (`.claude/skills/`). Khi thêm hoặc sửa skill tùy chỉnh của dự án, cập nhật đồng bộ cả hai thư mục.
- **Lưu ý Windows**: Các script của Spec Kit nằm trong `.specify/scripts/bash/` (cần Git Bash hoặc WSL nếu chạy trực tiếp); các lệnh build/test thông thường chạy bằng PowerShell.

## 7. Cổng chất lượng bắt buộc (Quality Gates)

Trước khi hoàn thành thay đổi hoặc mở PR, **tất cả** lệnh liên quan phải pass:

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

Commit theo Conventional Commits (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`), khuyến khích kèm scope `backend` hoặc `frontend`.
