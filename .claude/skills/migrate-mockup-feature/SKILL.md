---
name: migrate-mockup-feature
description: >-
  Guides migrating a Land Clearance Management feature from the read-only mockup/
  prototype into the production backend/ (Go Clean Architecture) and frontend/
  (Next.js Feature-Based Architecture) following Spec Kit and Constitution v5.2.0.
  Use when the user asks to migrate, rebuild, or implement a domain/screen from mockup/.
user-invocable: true
disable-model-invocation: false
---

# Migrate Mockup Feature

Quy trình chuyển đổi một nghiệp vụ hoặc màn hình từ nguyên mẫu chỉ đọc `mockup/` sang ứng dụng sản phẩm `backend/` + `frontend/` tuân thủ nghiêm ngặt `.specify/memory/constitution.md` và `AGENTS.md`.

## Bản đồ domain tham khảo trong `mockup/`

| Tuyến màn hình (`mockup/src/app/`) | Nghiệp vụ tham khảo |
| --- | --- |
| `du-an/`, `du-an/[id]/` | Quản lý dự án GPMB & chi tiết dự án |
| `thua-dat/` | Quản lý thửa đất & chủ sử dụng |
| `kiem-dem/`, `kiem-ke-chi-tiet/` | Kiểm đếm tài sản & kiểm kê chi tiết |
| `phuong-an/`, `gia-bo-sung/` | Phương án bồi thường & đơn giá bổ sung |
| `ban-do/` | Bản đồ địa chính / hiện trạng theo kỳ |
| `van-ban/`, `thu-vien/` | Quản lý văn bản pháp lý & thư viện tài liệu |
| `y-kien/`, `cong-nguoi-dan/`, `gui-dien-tu/` | Tiếp nhận/trả lời ý kiến, cổng người dân, gửi điện tử |
| `bao-cao/`, `nhat-ky/` | Báo cáo tổng hợp & nhật ký hệ thống |
| `tro-ly-ai/` | Trợ lý AI hỗ trợ nghiệp vụ |

Logic & dữ liệu mẫu dùng chung trong mockup: `mockup/src/lib/` (`types.ts`, `calc.ts`, `workflow.ts`, `docs.ts`, `seed.ts`, `store.tsx`, `opinion-export.ts`, `reply-attachments.ts`).

## Quy trình bắt buộc

### Bước 1: Phân tích nghiệp vụ từ `mockup/` (chỉ đọc)
1. Đọc trang đích trong `mockup/src/app/<route>/page.tsx` và các component/lib liên quan trong `mockup/src/components/` và `mockup/src/lib/`.
2. Trích xuất:
   - Thực thể dữ liệu, thuộc tính, quan hệ, ràng buộc nghiệp vụ.
   - Quy tắc tính toán (ví dụ trong `calc.ts`, `workflow.ts`) và luồng trạng thái.
   - Các bộ lọc, phân trang, tab, form nhập liệu, xuất file và hành động người dùng.
3. **Loại bỏ hoàn toàn kiến trúc cũ của mockup**:
   - KHÔNG sao chép `store.tsx` (React Context làm database giả), `fetch` trực tiếp trong component, hay quy ước trong `mockup/AI_RULES.md`.
   - KHÔNG sửa bất kỳ file nào trong `mockup/`.

### Bước 2: Chạy Spec Kit & Contract-First
1. Tạo đặc tả bằng `/speckit-specify` (và `/speckit-clarify` nếu nghiệp vụ còn điểm mơ hồ cần người dùng chốt).
2. Lập kế hoạch bằng `/speckit-plan`:
   - Xác nhận Constitution Check (Nguyên tắc I–VI).
   - Thiết kế bảng PostgreSQL (`snake_case`, `timestamptz`) trong `data-model.md`.
   - Định nghĩa API contract trong `specs/<feature>/contracts/` với tiền tố `/api/v1/...`, JSON `camelCase`, lỗi `{ "error": { "code", "message" } }`.
3. Tạo danh sách việc bằng `/speckit-tasks` (bắt buộc có task unit test cho cả backend và frontend).

### Bước 3: Triển khai Backend (`backend/`)
1. Tạo SQL migration có version trong `backend/migrations/`.
2. Tạo module `backend/internal/modules/<module>/` gồm đúng 6 package:
   - `entity/`: struct thuần + `errors.go` (không tag `gorm`/`json`, không import framework).
   - `dto/`: request/response struct (tag `json`, `validate`).
   - `mapper/`: chuyển đổi thuần `entity ⇄ dto` + unit test table-driven 2 chiều.
   - `usecase/`: nghiệp vụ + repository interface + unit test table-driven (mock repo).
   - `handler/`: Fiber endpoints + đăng ký route `/api/v1/...` + unit test bằng `app.Test()`.
   - `repository/`: cài đặt GORM + persistence model riêng + integration test (`//go:build integration`).
3. Lắp ráp phụ thuộc tại `backend/internal/app/`. Đảm bảo mọi log dùng `*zap.Logger` được inject.

### Bước 4: Triển khai Frontend (`frontend/`)
1. Tạo feature `frontend/src/features/<domain>/`:
   - `schemas/`: Zod schema (request/response/form) + suy kiểu bằng `z.infer`.
   - `api/`: fetcher dùng `shared/lib/http.ts`, parse response bằng Zod, TanStack Query hooks, RSC loader, và `mocks.ts`.
   - `components/`: mặc định RSC, đẩy `'use client'` xuống leaf component nhỏ nhất; dùng Tailwind v4 + `cn()` + `cva` + shadcn/ui (`shared/ui/`) + `lucide-react`; form dùng React Hook Form + `zodResolver`.
   - `hooks/` & `stores/` (nếu cần UI state nội bộ, không export store ra `index.ts`).
   - `index.ts`: public API duy nhất của feature (KHÔNG export `mocks.ts` hay internal stores).
2. Đăng ký MSW handler từ `features/<domain>/api/mocks.ts` vào duy nhất `frontend/src/shared/lib/msw/handlers.ts`.
3. Tạo route mỏng tại `frontend/src/app/<route>/page.tsx` (≤ 80 dòng) kèm `loading.tsx` và `error.tsx`. Filter/pagination/tab dùng `nuqs` / `searchParams`.
4. Viết unit test Vitest + React Testing Library + MSW cho `schemas/`, `api/`, `hooks/`, `stores/` và `components/` có logic.

### Bước 5: Kiểm tra cổng chất lượng & tính toàn vẹn
Chạy đầy đủ và xác nhận pass trước khi bàn giao:

```powershell
# Backend (từ backend/)
golangci-lint run ./...
go test ./...
go test -tags=integration ./...
go build ./...

# Frontend (từ frontend/)
npm run format:check
npm run lint
npm run typecheck
npm run test
npm run build
```

Kiểm tra `git status` để chắc chắn không có thay đổi ngoài ý muốn bên trong `mockup/`.
