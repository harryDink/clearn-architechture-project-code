<!--
Sync Impact Report
==================
Version change: 5.1.0 → 5.2.0
Bump rationale: MINOR — chuyển định danh dự án sang Land Clearance Management và bổ sung ngoại lệ
cho thư mục tham khảo chỉ đọc `mockup/` trong Nguyên tắc I và Cấu trúc thư mục chuẩn. Không quy tắc
kiến trúc hay kiểm thử nào bị gỡ bỏ hoặc nới lỏng.

Modified principles:
  - I. Tách biệt Frontend / Backend:
      + Bổ sung ngoại lệ cho thư mục `mockup/` (nguyên mẫu Next.js cũ) tồn tại song song làm tài
        liệu tham khảo nghiệp vụ và UI dạng chỉ đọc; cấm sửa code sản phẩm trong `mockup/`, cấm
        import chéo từ `frontend/` hoặc `backend/` vào `mockup/`, và cấm áp dụng `mockup/AI_RULES.md`.
Modified sections:
  - Tiêu đề Constitution (Hanu Gate → Land Clearance Management).
  - Cấu trúc thư mục chuẩn (đổi root sang `land-clearance-management/`, bổ sung `mockup/` chỉ đọc).
Added sections: none
Removed sections: none

Templates requiring updates:
  - .specify/templates/plan-template.md   ✅ không cần sửa
  - .specify/templates/spec-template.md   ✅ không cần sửa
  - .specify/templates/tasks-template.md  ⚠ vẫn ghi test là "OPTIONAL"; constitution được ưu tiên.

Follow-up TODOs: none
-->

# Land Clearance Management Constitution

## Core Principles

### I. Tách biệt Frontend / Backend

- Repository MUST gồm đúng hai ứng dụng sản phẩm ở thư mục gốc: `frontend/` (Next.js) và `backend/` (Go).
- **Ngoại lệ thư mục tham khảo `mockup/`**: Thư mục `mockup/` chứa nguyên mẫu giao diện & nghiệp vụ Giải phóng mặt bằng trước đây, được giữ lại với vai trò **tài liệu tham khảo chỉ đọc (read-only)**.
  - MUST NOT chỉnh sửa code trong `mockup/` trong quá trình phát triển tính năng mới (trừ khi người dùng yêu cầu tường minh).
  - `frontend/` và `backend/` MUST NOT import hoặc phụ thuộc vào bất kỳ file nào trong `mockup/`.
  - `mockup/AI_RULES.md` đã lỗi thời đối với ứng dụng sản phẩm và MUST NOT được dùng làm quy tắc cho `frontend/` hay `backend/`.
  - `mockup/` KHÔNG thuộc phạm vi cổng chất lượng CI của ứng dụng sản phẩm và sẽ được gỡ bỏ sau khi hoàn tất chuyển đổi nghiệp vụ.
- Mỗi ứng dụng sản phẩm (`frontend/`, `backend/`) MUST tự chứa đầy đủ: dependency manifest riêng (`package.json` / `go.mod`), cấu hình,
  script build/test và README riêng. Không có code dùng chung được import chéo giữa hai thư mục.
- Frontend và backend MUST chỉ giao tiếp qua HTTP API (JSON) do backend công bố. Frontend MUST NOT
  truy cập trực tiếp cơ sở dữ liệu.
- Mỗi ứng dụng MUST build, chạy và kiểm thử được độc lập với ứng dụng còn lại.

**Lý do**: Ranh giới rõ ràng giúp hai phía phát triển, kiểm thử và triển khai song song mà không
phụ thuộc vào chi tiết nội bộ của nhau.

### II. Backend Monolith theo Clean Architecture (Go + Fiber + GORM)

- Backend MUST là **một** ứng dụng Go duy nhất (một binary, một process), kiến trúc monolithic.
  Không tách microservice nếu chưa amend constitution.
- HTTP framework MUST là **Fiber**; persistence MUST dùng **GORM** với PostgreSQL.
- Code MUST được tổ chức theo module nghiệp vụ, mỗi module tuân thủ **Clean Architecture** với sáu
  package trong `backend/internal/modules/<module>/`:
  - `entity/` — **chỉ khai báo struct** nghiệp vụ (entity, value object) và lỗi nghiệp vụ
    (`errors.go`). Go thuần: MUST NOT import Fiber, GORM, zap, `dto/` hay package hạ tầng nào;
    struct MUST NOT mang tag `gorm` hoặc `json`.
  - `dto/` — **chỉ khai báo struct** request/response của API (tag `json`, tag validate). MUST NOT
    chứa logic nghiệp vụ và MUST NOT import `entity/`.
  - `mapper/` — hàm thuần chuyển đổi dữ liệu qua lại giữa `entity` và `dto` (ví dụ
    `ToEntity(req dto.CreateXRequest) entity.X`, `ToResponse(e entity.X) dto.XResponse`). Là package
    **duy nhất** được import đồng thời `entity/` và `dto/`. MUST NOT có side effect, gọi DB, gọi
    usecase hay chứa nghiệp vụ.
  - `usecase/` — toàn bộ business logic, và **interface** (port) của repository mà usecase cần.
    Chỉ làm việc với `entity/`; MUST NOT import `dto/`, `mapper/`, Fiber hoặc GORM.
  - `handler/` — nơi **viết endpoint**: Fiber handler cho từng route và hàm đăng ký route của
    module. Handler parse + validate request vào `dto`, gọi `mapper` để chuyển sang `entity`, gọi
    usecase, rồi dùng `mapper` chuyển kết quả sang `dto` response và trả JSON. MUST NOT chứa
    nghiệp vụ hay truy cập DB.
  - `repository/` — hiện thực interface do `usecase/` khai báo bằng GORM; chứa persistence model
    (tag `gorm`) và hàm chuyển đổi nội bộ sang/từ `entity`. Là nơi duy nhất được dùng `*gorm.DB`.
- **Quy tắc phụ thuộc** MUST được giữ:
  - `handler → usecase → entity`, `handler → dto`, `handler → mapper → {entity, dto}`,
    `repository → {usecase (interface), entity}`.
  - Phụ thuộc chỉ hướng vào trong; `entity/` không import package nào của module.
- Mọi phụ thuộc MUST được inject qua constructor dưới dạng interface; không dùng biến global hay
  singleton. Việc lắp ráp (wiring) chỉ diễn ra ở composition root (`cmd/server` / `internal/app`).
- Module MUST NOT import `repository/` hay `handler/` của module khác; giao tiếp liên module MUST
  qua interface usecase được công bố.
- Entity và persistence model MUST NOT được trả thẳng ra API; mọi dữ liệu vào/ra API MUST đi qua
  `dto` và được chuyển đổi bằng `mapper`.

**Lý do**: Clean Architecture cô lập nghiệp vụ khỏi framework và database, giúp unit test
usecase không cần Fiber hay PostgreSQL, và cho phép thay đổi hạ tầng mà không chạm nghiệp vụ.

### III. Frontend Next.js theo Feature-Based Architecture

**Tech stack bắt buộc** (không dùng thư viện khác cho cùng mục đích nếu chưa amend constitution):

- Core: Next.js (App Router), TypeScript với `strict: true`.
- UI & Styling: Tailwind CSS (duy nhất), shadcn/ui, class-variance-authority (`cva`),
  lucide-react (icon).
- State & Data: TanStack Query (server state), Zustand (client UI state), nuqs / URL
  `searchParams` (filter, pagination, tabs), React Hook Form + Zod (validation).
- Testing: Vitest, React Testing Library, MSW (Mock Service Worker).

**Cấu trúc thư mục — 3 tầng, phụ thuộc một chiều `app → features → shared`**:

- `src/app/` — **thin routing layer**:
  - Mỗi `page.tsx` MUST ≤ 80 dòng: chỉ đọc params/searchParams, gọi data loader của feature và
    render component do feature công bố. Toàn bộ UI và logic MUST nằm trong `src/features/`.
  - Mỗi route segment có `page.tsx` MUST có `loading.tsx` và `error.tsx` (được dùng chung từ
    segment cha nếu cùng hành vi).
  - `app/providers.tsx` (`'use client'`) MUST bọc toàn bộ provider client gốc —
    `QueryClientProvider` và `<NuqsAdapter>` (import từ `nuqs/adapters/next/app`) — và được render
    trong root `app/layout.tsx`. Thiếu `<NuqsAdapter>` thì nuqs không hoạt động với App Router.
- `src/features/<domain>/` — mỗi domain nghiệp vụ là một feature tự chứa:
  - `api/` — hàm gọi backend, query key, hook TanStack Query, data loader cho RSC, và
    `mocks.ts` chứa MSW handler + dữ liệu giả của feature (xem "Cách ly mock" bên dưới).
  - `components/` — component UI của feature.
  - `hooks/` — hook riêng của feature.
  - `schemas/` — Zod schema (form, request, response) và type suy ra bằng `z.infer`.
  - `stores/` (tùy chọn) — Zustand store cho UI state **nội bộ** của feature; MUST NOT export ra
    ngoài feature qua `index.ts`.
  - `index.ts` — **public API duy nhất** của feature.
- `src/shared/` — hạ tầng và thành phần dùng chung, **không chứa business logic**:
  - `ui/` — base primitives từ shadcn/ui (dumb component, không fetch, không biết domain).
  - `components/` — component/layout dùng chung (DataTable, PageHeader, AppShell...).
  - `hooks/` — generic hook (`useDebounce`, `useMediaQuery`...).
  - `lib/` — hạ tầng kỹ thuật: HTTP client wrapper, `cn()`, env (`env.schema.ts` + `env.ts`,
    xem Type Safety), cấu hình MSW (`lib/msw/`: `handlers.ts` gom handler từ
    `features/*/api/mocks.ts`, `server.ts` cho Vitest, `browser.ts` cho dev).
  - `stores/` — Zustand store cho global UI state (sidebar, modal, theme).
  - `utils/` — pure helper function; `types/` — common type.

**Quy tắc import**:

- Bên ngoài chỉ được import feature qua `index.ts` (`import { X } from "@/features/order"`); deep
  import (`@/features/order/components/...`) MUST NOT xuất hiện.
- `features` MUST NOT import `app`; `shared` MUST NOT import `features` hay `app`. Phụ thuộc vòng
  giữa các feature MUST NOT tồn tại.
- **Ngoại lệ duy nhất** cho `shared → features`: `shared/lib/msw/handlers.ts` được import trực
  tiếp `features/<domain>/api/mocks.ts` (xem "Cách ly mock").
- Các quy tắc trên MUST được ép bằng ESLint (`no-restricted-imports` hoặc
  `eslint-plugin-boundaries`), kèm `max-lines: 80` cho `src/app/**/page.tsx`.

**Cách ly mock khỏi production bundle**:

- `features/<domain>/api/mocks.ts` MUST NOT được export qua `index.ts` và MUST NOT được import ở
  bất kỳ đâu ngoài `shared/lib/msw/handlers.ts`.
- `shared/lib/msw/` (và `msw`, dữ liệu giả) chỉ được nạp từ:
  - setup file của Vitest (`setupFiles` → `shared/lib/msw/server.ts`);
  - chế độ mock ở dev qua **dynamic import** có điều kiện, ví dụ
    `if (env.NEXT_PUBLIC_API_MOCKING === "enabled") await import("@/shared/lib/msw/browser")`.
- Code production MUST NOT import tĩnh bất kỳ file nào trong `shared/lib/msw/` hay `mocks.ts`;
  `msw` MUST nằm trong `devDependencies`. Mục tiêu: tree-shaking loại bỏ hoàn toàn MSW và dữ liệu
  giả khỏi bundle production.

**Rendering & State**:

- Mặc định MUST là React Server Components. `'use client'` MUST được đẩy xuống leaf component nhỏ
  nhất có tương tác (event handler, state, browser API); MUST NOT đặt ở `page.tsx`, `layout.tsx`
  hay component chỉ để bao bọc. Dữ liệu từ server truyền xuống client qua props/`children`.
- **Ngoại lệ do framework bắt buộc** — các file sau MUST có `'use client'` ở dòng đầu tiên và không
  bị coi là vi phạm rule trên:
  - mọi `error.tsx`, và `app/global-error.tsx` nếu có (Next.js yêu cầu error boundary là client
    component);
  - `app/providers.tsx` (Context provider của TanStack Query, nuqs).

  Các file này MUST giữ mỏng: chỉ render UI lỗi / bọc provider, không chứa business logic.
- MUST NOT dùng `useEffect` để fetch API. Server state lấy bằng RSC hoặc TanStack Query; khi
  client cần dữ liệu đã fetch trên server, dùng prefetch + `HydrationBoundary`.
- Filter, pagination, sort, tab MUST lưu trên URL qua nuqs / `searchParams`, không dùng
  `useState` hay Zustand.
- MUST NOT lưu server state vào Zustand.
- Zustand:
  - MUST dùng atomic selector: `useStore((s) => s.field)`; MUST NOT lấy cả store
    (`useStore()`) hoặc selector trả về object mới mà không dùng `useShallow`.
  - Actions MUST được đóng gói trong store (ví dụ `s.actions.open()`); component MUST NOT gọi
    `setState` trực tiếp.
  - Store dùng `persist` MUST bật `skipHydration` và rehydrate có kiểm soát ở client để tránh
    hydration mismatch.
- Mọi lời gọi backend MUST đi qua `api/` của feature (dựa trên HTTP client ở `shared/lib`);
  component MUST NOT gọi `fetch` trực tiếp.

**Styling**:

- Chỉ dùng Tailwind CSS + `cn()`; biến thể component MUST dùng `cva`; icon dùng lucide-react.
- MUST NOT tạo file `.css` / `.module.css` mới (ngoại lệ duy nhất: `globals.css`).
- MUST NOT nối chuỗi class động (`` `bg-${color}-500` ``); dùng map tĩnh hoặc `cva` để Tailwind
  quét được class.
- Inline `style` chỉ được dùng cho giá trị tính toán lúc runtime (ví dụ width theo %, tọa độ).

**Type Safety**:

- MUST NOT dùng `any` (kể cả `as any`, `any[]`) và `@ts-ignore` / `@ts-nocheck`; dữ liệu chưa rõ
  kiểu dùng `unknown` rồi parse bằng Zod. ESLint `@typescript-eslint/no-explicit-any` MUST ở mức
  `error`.
- Mọi API response MUST được parse bằng Zod tại `api/` trước khi trả cho component; request
  payload MUST khớp Zod schema tương ứng. Type MUST suy ra từ schema (`z.infer`), không khai báo
  tay song song.
- Mọi form MUST dùng React Hook Form + `zodResolver` với schema trong `schemas/`.
- Biến môi trường MUST được validate bằng Zod, **tách riêng schema server và client**; biến
  server MUST NOT bị import vào client component; chỉ biến `NEXT_PUBLIC_` thuộc schema client và
  MUST NOT chứa bí mật. Cấu trúc bắt buộc:
  - `shared/lib/env.schema.ts` — **thuần**: Zod schema và hàm `parseServerEnv(raw)` /
    `parseClientEnv(raw)` nhận object đầu vào, trả env đã parse hoặc throw lỗi liệt kê biến
    thiếu/sai. File này MUST NOT đọc `process.env`.
  - `shared/lib/env.ts` (server) và `shared/lib/env.client.ts` (client) — nơi **duy nhất** đọc
    `process.env` và gọi hàm parse lúc khởi động. Với client, MUST truyền từng biến bằng tham chiếu
    tĩnh (`{ NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL }`), không truyền cả
    `process.env`, để Next.js inline được giá trị.
  - Code còn lại MUST đọc env qua hai module trên, không dùng `process.env` trực tiếp.

**Lý do**: Feature-based với public API rõ ràng giữ các domain độc lập và dễ thay đổi; RSC mặc định
giảm JavaScript gửi xuống client; phân loại state rõ ràng loại bỏ lỗi đồng bộ dữ liệu; quy tắc
Zustand tránh re-render thừa và lỗi hydration; Tailwind thuần với class tĩnh giữ CSS nhỏ và nhất
quán; Zod ở mọi biên dữ liệu bảo đảm kiểu đúng cả lúc chạy.

### IV. API Contract-First

- Mọi endpoint mới hoặc thay đổi MUST được mô tả contract (OpenAPI hoặc tài liệu trong
  `specs/<feature>/contracts/`) trước khi hiện thực ở cả hai phía.
- Tất cả route MUST có tiền tố phiên bản `/api/v1/...`. Thay đổi phá vỡ tương thích MUST tạo phiên
  bản mới hoặc có kế hoạch chuyển đổi được ghi rõ.
- Response lỗi MUST theo một định dạng thống nhất (`{ "error": { "code", "message" } }`) với HTTP
  status code đúng ngữ nghĩa.
- JSON field MUST dùng quy ước `camelCase` trên toàn API.

**Lý do**: Contract là điểm đồng bộ duy nhất giữa hai folder độc lập; thiếu nó, frontend và backend
sẽ lệch nhau.

### V. Unit Test Bắt buộc (NON-NEGOTIABLE)

- Mọi code chứa logic MUST có unit test **trong cùng pull request** với code đó. Pull request thêm
  hoặc sửa logic mà không có unit test tương ứng MUST bị từ chối.
- Backend:
  - `usecase/` MUST có unit test đầy đủ, dạng table-driven, phủ luồng thành công, các nhánh lỗi
    nghiệp vụ và trường hợp biên. Repository MUST được mock qua interface (mockery/gomock hoặc
    mock viết tay); unit test MUST NOT cần PostgreSQL hay mạng.
  - `mapper/` MUST có unit test table-driven cho mọi hàm chuyển đổi, kiểm tra đủ từng field theo
    cả hai chiều `dto → entity` và `entity → dto`, kể cả giá trị rỗng/nil.
  - `entity/` MUST có unit test cho mọi method có logic (validate, tính toán) nếu có.
  - `handler/` MUST có unit test cho mỗi endpoint bằng `app.Test()` của Fiber với usecase mock,
    kiểm tra validate input, status code, body response và định dạng lỗi.
  - Logger trong test MUST dùng `zap.NewNop()` hoặc `zaptest`/`observer` khi cần kiểm tra log.
  - `repository/` MUST có integration test chạy trên PostgreSQL thật (ví dụ testcontainers hoặc
    DB test riêng), tách khỏi bộ unit test (build tag `integration`).
  - Coverage của `usecase/` + `mapper/` + `entity/` MUST ≥ 80%; CI MUST fail nếu thấp hơn.
- Frontend:
  - Unit test MUST dùng Vitest + React Testing Library; gọi mạng MUST được mock bằng MSW, dùng
    handler trong `features/<domain>/api/mocks.ts` và cấu hình chung ở `shared/lib/msw/`.
  - Trong mỗi feature: hàm/hook ở `api/`, hook ở `hooks/`, Zod schema ở `schemas/` (case hợp lệ và
    không hợp lệ), store Zustand (actions), và component có logic hoặc nhánh hiển thị MUST có unit
    test.
  - `shared/hooks/`, `shared/utils/`, `shared/lib/` (HTTP client, env) và component có logic
    trong `shared/components/` MUST có unit test.
  - Unit test env MUST test `parseServerEnv` / `parseClientEnv` bằng object giả (case hợp lệ, thiếu
    biến, sai định dạng); MUST NOT gán hay sửa `process.env` trong test.
  - Luồng người dùng quan trọng SHOULD có thêm test end-to-end (Playwright).
- Bug fix MUST kèm một test tái hiện lỗi (fail trước khi sửa, pass sau khi sửa).
- Viết test trước (TDD) SHOULD được ưu tiên cho usecase.
- Code MUST qua formatter và linter: `gofmt` + `golangci-lint` cho backend; ESLint + Prettier +
  `tsc --noEmit` cho frontend. Không merge khi build, lint hoặc test đang fail.

**Lý do**: Clean Architecture chỉ phát huy giá trị khi nghiệp vụ được kiểm chứng tự động; unit test
bắt buộc là lưới an toàn để hai codebase độc lập thay đổi mà không gây hồi quy.

### VI. Đơn giản trước (YAGNI)

- Chỉ hiện thực những gì spec hiện tại yêu cầu; không thêm tầng trừu tượng, thư viện hay hạ tầng
  (cache, queue, message broker...) khi chưa có nhu cầu cụ thể.
- Clean Architecture áp dụng ở mức module; không tạo thêm package ngoài sáu package đã quy định
  (`entity`, `dto`, `mapper`, `usecase`, `handler`, `repository`).
- Mỗi dependency mới hoặc độ phức tạp vượt các nguyên tắc trên MUST được ghi lý do trong mục
  Complexity Tracking của `plan.md`.

**Lý do**: Giữ hệ thống nhỏ, dễ hiểu và dễ thay đổi.

## Công nghệ & Ràng buộc Kỹ thuật

**Cấu trúc thư mục chuẩn**:

```text
land-clearance-management/
├── .agents/skills/                   # Skills cho Antigravity (Spec Kit + dự án)
├── .claude/skills/                   # Skills đồng bộ cho Claude Code
├── .specify/                         # Spec Kit: constitution, templates, scripts
├── AGENTS.md                         # Quy tắc gốc thống nhất cho AI (Single Source of Truth)
├── CLAUDE.md                         # Điểm vào cho Claude Code (tham chiếu AGENTS.md)
├── specs/                            # Đặc tả, plan, tasks, API contracts theo từng feature
├── mockup/                           # [CHỈ ĐỌC] Nguyên mẫu UI & nghiệp vụ GPMB tham khảo
├── backend/
│   ├── cmd/server/main.go            # entrypoint, composition root
│   ├── internal/
│   │   ├── app/                      # wiring: khởi tạo repo → usecase → handler, đăng ký route
│   │   ├── config/                   # đọc cấu hình từ env
│   │   └── modules/<module>/
│   │       ├── entity/               # struct nghiệp vụ + lỗi nghiệp vụ
│   │       ├── dto/                  # struct request/response API
│   │       ├── mapper/               # chuyển đổi entity ⇄ dto + *_test.go
│   │       ├── usecase/              # business logic, interface repository + *_test.go
│   │       ├── handler/              # endpoint Fiber + đăng ký route + *_test.go
│   │       └── repository/           # GORM implementation + integration test
│   ├── pkg/                          # thư viện kỹ thuật dùng chung (không nghiệp vụ)
│   │   ├── database/                 # khởi tạo GORM + PostgreSQL, connection pool
│   │   ├── logger/                   # khởi tạo zap logger
│   │   ├── server/                   # tạo Fiber app, error handler chung
│   │   └── middleware/               # zap request log, request_id, recover, CORS
│   ├── migrations/                   # SQL migration có version
│   └── go.mod
└── frontend/
    ├── src/
    │   ├── app/                      # thin routing: page ≤ 80 dòng, loading, error, providers
    │   ├── features/<domain>/
    │   │   ├── api/                  # fetcher, query key, TanStack Query hook, loader, mocks.ts
    │   │   ├── components/
    │   │   ├── hooks/
    │   │   ├── schemas/              # Zod schema + type z.infer
    │   │   ├── stores/               # (tùy chọn) Zustand UI state nội bộ, không export
    │   │   └── index.ts              # public API duy nhất
    │   └── shared/
    │       ├── ui/                   # shadcn/ui primitives
    │       ├── components/           # DataTable, PageHeader, layout dùng chung
    │       ├── hooks/                # useDebounce, useMediaQuery...
    │       ├── lib/                  # http client, cn(), env.schema.ts, env.ts, msw/
    │       ├── stores/               # Zustand global UI state
    │       ├── utils/                # pure helper
    │       └── types/                # common type
    └── package.json
```

**Thư viện dùng chung `backend/pkg/`**:

- Mọi thư viện/tiện ích kỹ thuật dùng chung (database, logger, server, middleware, và khi cần:
  validator, response/error helper, JWT, hash...) MUST đặt trong `backend/pkg/<tên-thư-viện>/`.
- Package trong `pkg/` MUST NOT chứa nghiệp vụ và MUST NOT import `internal/` (kể cả
  `internal/config` hay bất kỳ module nào); cấu hình được truyền vào qua tham số/struct option.
- Mỗi package trong `pkg/` MUST có API nhỏ, rõ ràng, có unit test cho logic của nó, và được thêm
  vào chỉ khi có nhu cầu thực tế (Nguyên tắc VI).
- Module có thể import `pkg/`; `pkg/` không bao giờ phụ thuộc ngược vào module.

**Stack**:

- Backend: Go (phiên bản stable, ghi trong `go.mod`), Fiber, GORM, zap (`go.uber.org/zap`).
- Frontend: Next.js (App Router), TypeScript strict, Tailwind CSS, shadcn/ui, cva, lucide-react,
  TanStack Query, Zustand, nuqs, React Hook Form + Zod; test bằng Vitest + React Testing Library +
  MSW.
- Cơ sở dữ liệu: **PostgreSQL**.

**Cơ sở dữ liệu PostgreSQL**:

- Kết nối MUST dùng driver `gorm.io/driver/postgres`, cấu hình qua biến môi trường (DSN hoặc các
  biến `DB_*`), có connection pool được cấu hình rõ.
- Schema MUST được quản lý bằng migration SQL có version (ví dụ golang-migrate) trong
  `backend/migrations/`; `AutoMigrate` chỉ được dùng ở môi trường dev cục bộ, MUST NOT dùng ở
  staging/production.
- Tên bảng và cột MUST dùng `snake_case`; thời gian MUST lưu bằng `timestamptz` (UTC).
- Ràng buộc toàn vẹn (khóa chính, khóa ngoại, unique, not null) MUST được khai báo ở tầng DB,
  không chỉ ở code. Cột dùng để lọc/join thường xuyên MUST có index.
- Thao tác ghi nhiều bảng MUST chạy trong transaction; transaction được điều phối qua interface
  khai báo ở `usecase/` (ví dụ unit-of-work), không để usecase phụ thuộc trực tiếp `*gorm.DB`.

**Bảo mật & Vận hành**:

- Bí mật (DB password, JWT secret, API key) MUST đến từ biến môi trường; MUST NOT commit file
  `.env` thật — chỉ commit `.env.example`.
- Mọi input từ client MUST được validate ở `handler` (qua struct `dto`) phía backend, kể cả khi
  frontend đã validate.
- Backend MUST bật CORS chỉ cho origin của frontend đã cấu hình, không dùng `*` ở production.
- Backend MUST có middleware recover để panic không làm sập server.
- Truy vấn MUST dùng tham số hóa; không nối chuỗi SQL từ input người dùng.

**Logging (zap)**:

- Logger của backend MUST là **zap** (`go.uber.org/zap`). MUST NOT dùng `log`, `fmt.Print*` hay
  thư viện log khác trong code ứng dụng.
- Logger MUST được khởi tạo một lần ở `pkg/logger` và inject `*zap.Logger` qua
  constructor vào handler, usecase, repository khi cần; MUST NOT dùng `zap.L()` /
  `zap.ReplaceGlobals`.
- Production MUST dùng `zap.NewProduction` (JSON); dev dùng `zap.NewDevelopment` (console). Level
  log cấu hình qua biến môi trường `LOG_LEVEL`. Gọi `logger.Sync()` khi tắt server.
- Log MUST có cấu trúc (field có kiểu: `zap.String`, `zap.Int`, `zap.Error`...), không nối chuỗi.
- Mỗi request MUST được log bởi middleware Fiber dùng zap với tối thiểu: `request_id`, `method`,
  `path`, `status`, `latency`, `ip`; `request_id` MUST được gắn vào logger con dùng trong request.
- Lỗi MUST được log **một lần** tại nơi xử lý cuối (Fiber error handler), không log lặp ở mọi lớp.
  `entity/`, `dto/` và `mapper/` MUST NOT log.
- Log MUST NOT chứa mật khẩu, token, secret hay dữ liệu cá nhân nhạy cảm.

## Quy trình Phát triển & Cổng Chất lượng

- Mỗi feature đi theo luồng Spec Kit: `/speckit-specify` → `/speckit-clarify` (nếu cần) →
  `/speckit-plan` → `/speckit-tasks` → `/speckit-implement`.
- `plan.md` MUST có mục Constitution Check xác nhận tuân thủ Nguyên tắc I–VI, chỉ rõ phần việc ở
  `backend/` và `frontend/`, và liệt kê các lớp Clean Architecture bị tác động.
- `tasks.md` MUST luôn có task unit test cho mỗi usecase, mapper, handler và logic frontend; test KHÔNG phải
  tùy chọn ở dự án này.
- Thay đổi chạm cả hai phía MUST cập nhật contract trước, sau đó backend, rồi frontend.
- CI MUST chạy: lint, `go test ./...` (unit), integration test với PostgreSQL, kiểm tra coverage
  `usecase/` + `mapper/` + `entity/` ≥ 80%, và `tsc` + unit test frontend. Mọi bước MUST pass trước khi merge.
- Commit theo Conventional Commits (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`),
  có thể kèm scope `backend` / `frontend` (ví dụ `feat(backend): ...`).
- Mọi thay đổi vào `main` SHOULD đi qua pull request được review; reviewer MUST kiểm tra quy tắc
  phụ thuộc Clean Architecture, việc dùng `mapper` cho mọi chuyển đổi entity ⇄ dto, cách
  dùng zap, ranh giới feature và quy tắc rendering/state/type safety của frontend, sự hiện diện của unit test và các cổng chất lượng ở Nguyên tắc V.

## Governance

- Constitution này có hiệu lực cao hơn mọi quy ước, thói quen hay tài liệu khác của dự án, kể cả
  template của Spec Kit. Khi mâu thuẫn, constitution được ưu tiên.
- Sửa đổi MUST được thực hiện qua `/speckit-constitution`, kèm Sync Impact Report, ghi rõ lý do và
  kế hoạch chuyển đổi cho code hiện có nếu thay đổi phá vỡ tương thích.
- Quy tắc phiên bản (Semantic Versioning):
  - MAJOR: bỏ hoặc định nghĩa lại một nguyên tắc theo cách không tương thích (ví dụ chuyển sang
    microservices, đổi kiến trúc, đổi Fiber/GORM/zap/PostgreSQL/Next.js hoặc thư viện bắt buộc của frontend, nới lỏng
    yêu cầu unit test).
  - MINOR: thêm nguyên tắc/mục mới hoặc mở rộng đáng kể hướng dẫn.
  - PATCH: làm rõ câu chữ, sửa lỗi chính tả, tinh chỉnh không đổi ngữ nghĩa.
- Tuân thủ được kiểm tra tại Constitution Check của mỗi `plan.md` và trong review pull request.
  Mọi vi phạm có chủ đích MUST được biện minh trong Complexity Tracking.

**Version**: 5.2.0 | **Ratified**: 2026-12-03 | **Last Amended**: 2026-12-08
