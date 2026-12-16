# Tasks: Project Foundation

**Input**: `specs/001-project-foundation/{plan.md,spec.md,research.md,data-model.md,contracts/foundation-ui.md,quickstart.md}` và `.specify/memory/constitution.md`.

**Organization**: Các task được xếp theo phụ thuộc thực tế. `[P]` chỉ đánh dấu việc có thể làm đồng thời sau khi các điều kiện tiên quyết của pha đã xong. Mỗi task triển khai logic đi cùng task kiểm thử trong cùng pha; các task kiểm thử được viết trước mã tương ứng.

**Tests**: Bắt buộc theo spec và Constitution; test được viết trước implementation của logic tương ứng.

## Format and paths

Mỗi dòng task dùng `- [ ] T### [P?] [US?] Mô tả với đường dẫn`. Đường dẫn tính từ root repository; mã frontend ở `frontend/src/`, mã backend ở `backend/`.

## Phase 1: Setup

**Goal**: Hai ứng dụng có toolchain, manifest và lệnh riêng; chưa thêm nghiệp vụ.

- [X] T001 Khởi tạo `frontend/package.json` và `frontend/package-lock.json`: pin bộ phiên bản tương thích Node 24 cho Next.js App Router, React, TypeScript, Tailwind, shadcn/cva/lucide, TanStack Query, Zustand, nuqs, React Hook Form, Zod và các dependency lint/test; đặt các script `dev`, `format:check`, `lint`, `typecheck`, `test`, `build`.
- [X] T002 [P] Khởi tạo `backend/go.mod` và `backend/go.sum` với Go 1.27.x, Fiber v3 và zap; chỉ một Go module, chưa thêm GORM/driver vì không có persistence.
- [X] T003 Thiết lập `frontend/tsconfig.json`, `frontend/next.config.ts` và `frontend/postcss.config.mjs` cho Next App Router, `strict: true`, alias `@/*` tới `src/*` và Tailwind; không tạo root package dùng chung.
- [X] T004 [P] Thiết lập `backend/.golangci.yml` cho golangci-lint v2, gồm kiểm tra gofmt không tự sửa; các lệnh `golangci-lint run ./...`, `go test ./...`, `go build ./...` chạy độc lập từ `backend/`.
- [X] T005 Thiết lập `frontend/.prettierrc`, `frontend/eslint.config.mjs` và `frontend/vitest.config.ts` với Prettier, ESLint/TypeScript ESLint, Vitest + jsdom, React Testing Library và alias `@/*`; MSW sẽ được nối vào setup tại US2.
- [X] T006 [P] Tạo `frontend/.env.example` với `API_BASE_URL`, `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_API_MOCKING` và `backend/.env.example` với `PORT`, `FRONTEND_ORIGIN`, `LOG_LEVEL`; chỉ dùng giá trị phát triển không bí mật.
- [X] T007 Tạo `frontend/README.md` và `backend/README.md` với cách cài, chạy, lệnh quality gate riêng và bảng vị trí route/feature/shared/backend; ghi rõ chưa có API, DB hoặc domain nghiệp vụ.

---

## Phase 2: Foundational prerequisites

**Goal**: Có chỗ đặt mã và bộ test tối thiểu để các story được triển khai, nhưng không tạo package hoặc domain giả.

- [X] T008 Tạo cây thư mục `frontend/src/app/`, `frontend/src/features/home/`, `frontend/src/shared/{ui,components,hooks,stores,types,lib,utils}/`, `backend/internal/{app,config,modules}/`, `backend/pkg/{server,logger,middleware,database}/` và `backend/migrations/`; dùng README giữ chỗ cho thư mục chưa có mã, không tạo logic rỗng.
- [X] T009 Hoàn thiện `frontend/vitest.config.ts` và `frontend/src/test/setup.ts` để có matcher RTL và cleanup sau mỗi test; không gọi mạng thật hoặc sửa `process.env` trong test.
- [X] T010 Bật `@typescript-eslint/no-explicit-any` và cấm `@ts-ignore`/`@ts-nocheck` trong `frontend/eslint.config.mjs`; để rule kiến trúc cụ thể cho US1 và bảo đảm formatter có lệnh kiểm tra riêng trong `frontend/package.json`.

**Checkpoint**: Có manifest, cấu hình và test harness; US1 và phần kiểm thử thuần của US2 có thể bắt đầu.

---

## Phase 3: US1 - Phát triển trên cấu trúc chuẩn (P1) 🎯 MVP

**Goal**: Route mẫu, ba tầng frontend và một Fiber process tối thiểu có vị trí rõ, ranh giới import được lint chặn.

**Independent Test**: Chạy bộ fixture import hợp lệ/bất hợp lệ, unit test config/Fiber, và xem `/` ở trạng thái thường, loading, error; không cần DB hoặc backend API.

### Tests first

- [X] T011 [US1] Viết fixture và runner trong `frontend/tests/boundaries/check-imports.mjs` cùng `frontend/tests/boundaries/fixtures/`: import hợp lệ qua `features/home/index.ts` phải qua; reverse/deep/cross-feature/relative/dynamic/type-only import phải bị lint từ chối; kiểm tra ngoại lệ MSW chỉ áp cho `shared/lib/msw/handlers.ts`.
- [X] T012 [P] [US1] Viết `frontend/src/app/error.test.tsx` bằng RTL để kiểm tra thông báo lỗi và nút gọi `reset()`; không snapshot đơn thuần.
- [X] T013 [P] [US1] Viết `backend/internal/config/config_test.go` cho `PORT`, `FRONTEND_ORIGIN`, `LOG_LEVEL` hợp lệ, thiếu/sai định dạng, wildcard origin; lỗi nêu tên biến và không lộ giá trị.
- [X] T014 [P] [US1] Viết `backend/pkg/server/server_test.go` và `backend/internal/app/app_test.go` dùng Fiber `app.Test` cho app khởi tạo không listener, unmatched request trả JSON `{ "error": { "code", "message" } }`, không có business route.

### Implementation

- [X] T015 [US1] Cấu hình `frontend/eslint.config.mjs` và rule hỗ trợ trong `frontend/tools/architecture-rule.mjs` để ép `app → features → shared`, chỉ cho import feature qua `index.ts`, cấm feature-to-feature import và vòng phụ thuộc, chặn alias/relative/static/dynamic/type-only bypass, cho ngoại lệ đúng `shared/lib/msw/handlers.ts`, và giới hạn mọi `src/app/**/page.tsx` tối đa 80 dòng; nối runner T011 vào script lint của `frontend/package.json`.
- [X] T016 [US1] Viết trước `frontend/src/shared/lib/cn.test.ts` cho merge class xung đột/rỗng, rồi tạo `frontend/src/shared/lib/cn.ts`; cấu hình `frontend/components.json` và `frontend/src/app/globals.css` cho shadcn/Tailwind, tạo `frontend/src/shared/ui/button.tsx` với class tĩnh, biến thể `cva` và `cn()`, không tạo CSS file khác.
- [X] T017 [US1] Tạo `frontend/src/features/home/components/HomeScreen.tsx` và `frontend/src/features/home/index.ts`: màn hình Foundation có heading, Button và icon lucide, không có business data; chỉ public API được route import.
- [X] T018 [US1] Tạo server component `frontend/src/app/page.tsx` (≤80 dòng) để render `features/home` qua public API, không fetch trực tiếp hoặc chứa UI của feature.
- [X] T019 [P] [US1] Tạo `frontend/src/app/providers.tsx` với `QueryClientProvider` và `NuqsAdapter`, rồi bọc trong server layout `frontend/src/app/layout.tsx`; chỉ providers là client component.
- [X] T020 [US1] Tạo `frontend/src/app/loading.tsx` và client boundary `frontend/src/app/error.tsx` theo `contracts/foundation-ui.md`: trạng thái chờ rõ, lỗi ngắn gọn, thao tác retry gọi `reset()`; làm T012 xanh.
- [X] T021 [US1] Cài parser cấu hình trong `backend/internal/config/config.go`: nhận nguồn env có thể giả trong test, validate port/origin/log level và báo lỗi theo tên biến; chưa có DB config.
- [X] T022 [US1] Tạo Fiber factory và JSON error handler trong `backend/pkg/server/server.go`; bảo đảm unmatched request theo contract và T014 xanh, không đăng ký business endpoint.
- [X] T023 [US1] Tạo composition root `backend/internal/app/app.go` để lắp config và Fiber factory qua dependency rõ ràng; T014 phải chạy không cần listener, PostgreSQL hoặc mạng.
- [X] T024 [US1] Tạo `backend/cmd/server/main.go` để đọc cấu hình, khởi tạo một Fiber process và ghi lỗi khởi động bằng zap; không tạo module nghiệp vụ; US2 sẽ đưa cấu hình logger vào `pkg/logger`.
- [X] T025 [US1] Chạy `node frontend/tests/boundaries/check-imports.mjs`, `npm --prefix frontend run lint`, `npm --prefix frontend run test`, `npm --prefix frontend run build` và `go -C backend test ./...`; sửa `frontend/eslint.config.mjs`, `frontend/tests/boundaries/`, `frontend/src/` hoặc `backend/` đến khi US1 có route build được và toàn bộ case dương/âm đạt.

**Checkpoint**: Có thể demo `/`, chạy riêng backend và chỉ ra mọi vị trí mở rộng; kiểm tra ranh giới từ T011 là cổng thực thi.

---

## Phase 4: US2 - Dùng hạ tầng dùng chung an toàn (P1)

**Goal**: Env, HTTP, `cn`, helper thuần, MSW và middleware backend có hợp đồng kỹ thuật ổn định mà không tạo API nghiệp vụ.

**Independent Test**: Chạy riêng các test của `shared/lib`, `shared/utils` và backend middleware/config bằng object giả/MSW; startup từ env mẫu; production build không chứa MSW.

### Tests first

- [X] T026 [US2] Viết `frontend/src/shared/lib/env.schema.test.ts` cho server/client object hợp lệ, thiếu URL, URL sai, mocking switch sai/default và lỗi chỉ nêu key; tuyệt đối không ghi `process.env`.
- [X] T027 [P] [US2] Viết `frontend/src/shared/utils/join-url.test.ts` cho slash ở base/path, query string giữ nguyên và path biên.
- [X] T028 [P] [US2] Viết `frontend/src/shared/lib/http.test.ts` dùng MSW cho JSON hợp lệ, HTTP lỗi, JSON sai, response sai schema và lỗi mạng; không dùng API thật.
- [X] T029 [P] [US2] Viết `backend/pkg/middleware/middleware_test.go` và `backend/pkg/logger/logger_test.go` bằng `app.Test`/`zaptest` hoặc `zap.NewNop()` cho CORS allow/deny, request ID, request log, panic recovery và log level hợp lệ/sai.

### Implementation

- [X] T030 [US2] Tạo schema Zod và `parseServerEnv(raw)`/`parseClientEnv(raw)` thuần trong `frontend/src/shared/lib/env.schema.ts` theo `data-model.md`; yêu cầu HTTP(S) URL tuyệt đối, mocking mặc định `disabled`, lỗi không in secret; làm T026 xanh.
- [X] T031 [US2] Tạo `frontend/src/shared/lib/env.ts` và `frontend/src/shared/lib/env.client.ts` làm hai điểm đọc `process.env` duy nhất; client tham chiếu tĩnh từng `NEXT_PUBLIC_` key, xuất dev-mode flag từ `NODE_ENV` tại chính module này và tuyệt đối không import server env.
- [X] T032 [P] [US2] Tạo `frontend/src/shared/utils/join-url.ts` là hàm thuần nối base URL/path, giữ query, để T027 xanh.
- [X] T033 [US2] Tạo collection handler rỗng trong `frontend/src/shared/lib/msw/handlers.ts` và lifecycle `listen/resetHandlers/close` trong `frontend/src/shared/lib/msw/server.ts`; nối vào `frontend/src/test/setup.ts`; đây là nơi duy nhất được phép gom feature mocks về sau.
- [X] T034 [US2] Tạo `frontend/src/shared/lib/http.ts` là JSON wrapper dùng `join-url`, schema Zod tùy chọn, chuẩn hóa lỗi `network`/`http`/`invalid-response`, không mã hóa endpoint; làm T028 xanh qua MSW.
- [X] T035 [US2] Tạo `frontend/src/shared/lib/msw/browser.ts` và sinh `frontend/public/mockServiceWorker.js`; worker chỉ dùng khi dev mocking được bật và không được static import từ production path.
- [X] T036 [US2] Tích hợp dynamic import có điều kiện vào `frontend/src/app/providers.tsx` hoặc client leaf tương ứng, đọc switch và dev-mode flag từ `env.client.ts`; chỉ khởi tạo browser MSW khi development và `NEXT_PUBLIC_API_MOCKING=enabled`, giữ production bundle sạch.
- [X] T037 [P] [US2] Tạo zap initializer trong `backend/pkg/logger/logger.go` theo `LOG_LEVEL`, trả lỗi có ngữ cảnh và API nhỏ không import `internal/`; làm phần logger của T029 xanh.
- [X] T038 [US2] Tạo `backend/pkg/middleware/middleware.go` với CORS chỉ cho `FRONTEND_ORIGIN`, request ID, request logging bằng zap và recover; không dùng wildcard production; làm T029 xanh.
- [X] T039 [US2] Cập nhật `backend/internal/app/app.go` để lắp logger, middleware và Fiber error handler theo thứ tự an toàn; `backend/cmd/server/main.go` dùng logger cho lifecycle, không tạo route/API.
- [X] T040 [US2] Chạy `npm --prefix frontend run test`, `go -C backend test ./...` và `npm --prefix frontend run build`; sửa `frontend/src/shared/lib/`, `frontend/src/shared/utils/`, `backend/pkg/` đến khi các case thành công/lỗi/biên đều xanh và kiểm tra sơ bộ `frontend/.next/` không nạp MSW.

**Checkpoint**: Các tiện ích chạy không cần mạng/DB thật; mock chỉ được bật trong test hoặc dev.

---

## Phase 5: US3 - Xác nhận nền tảng sẵn sàng (P2)

**Goal**: Checkout sạch đạt mọi cổng độc lập; CI thực thi đúng các lệnh công bố và báo trạng thái coverage áp dụng.

**Independent Test**: Cài từ lockfile/module cache sạch, sao chép env mẫu, chạy từng lệnh format, lint, typecheck, test, build của frontend và lint, test, build của backend; cố ý vi phạm một rule import để xác nhận cổng fail.

- [X] T041 [US3] Tạo `.github/workflows/ci.yml` với job frontend dùng `npm ci` và các cổng `format:check`, `lint`, `typecheck`, `test`, `build`; job backend dùng `golangci-lint run ./...`, `go test ./...`, `go build ./...`; job integration cấp PostgreSQL rồi chạy `go test -tags=integration ./...`, và báo coverage usecase/mapper/entity là N/A khi chưa có package (tự động ép ≥80% khi có).
- [X] T042 [US3] Từ `frontend/`, chạy `npm ci` rồi `npm run format:check` và `npm run lint`; sửa lỗi ở `frontend/src/`, `frontend/eslint.config.mjs` hoặc cấu hình Prettier, không loại trừ mã mới khỏi gate.
- [X] T043 [US3] Chạy `npm --prefix frontend run typecheck` (`tsc --noEmit`) và sửa lỗi trong `frontend/src/`/`frontend/tsconfig.json` mà không dùng `any` hay TypeScript suppression.
- [X] T044 [US3] Chạy `npm --prefix frontend run test`; xác nhận RTL/MSW lifecycle sạch và mọi test `frontend/src/shared/` cùng `frontend/src/app/error.test.tsx` đạt, không có mạng thật.
- [X] T045 [US3] Chạy `npm --prefix frontend run build` với env mẫu từ `frontend/.env.example`; xác nhận route `/` build được và không cần backend đang chạy.
- [X] T046 [P] [US3] Từ `backend/`, chạy `go mod download` và `golangci-lint run ./...`; xác nhận gofmt check trong `backend/.golangci.yml` fail với file cố ý sai format, sau đó phục hồi fixture.
- [X] T047 [US3] Chạy `go -C backend test ./...` và `go -C backend test -tags=integration ./...`; bảo đảm unit test không mở listener/DB, integration command thành công dù hiện chưa có case repository.
- [X] T048 [US3] Chạy `go -C backend build ./...`; xác nhận chỉ `backend/cmd/server` là entrypoint ứng dụng và không kéo GORM/driver chưa dùng vào `backend/go.mod`.
- [X] T049 [US3] Chạy lại `frontend/tests/boundaries/check-imports.mjs` với fixture âm và dương; chứng minh lint bắt reverse/deep/relative/dynamic/type-only import và `page.tsx` quá 80 dòng, rồi giữ fixture âm ngoài lint của source thực.
- [X] T050 [US3] Kiểm tra production output trong `frontend/.next/` không chứa MSW modules, feature mocks hoặc dữ liệu giả; nếu còn, sửa ranh giới dynamic import trong `frontend/src/app/providers.tsx` và `frontend/src/shared/lib/msw/` rồi chạy lại build.
- [X] T051 [US3] Smoke test theo `specs/001-project-foundation/contracts/foundation-ui.md`: `/` có heading/Button, loading nhận ra được, error có retry; backend khởi động với `backend/.env.example`, từ chối port/origin sai và unmatched path trả JSON error envelope.

**Checkpoint**: Toàn bộ lệnh công bố và CI-equivalent đều xanh trên hai app độc lập.

---

## Phase 6: Polish & cross-cutting checks

- [X] T052 Cập nhật `frontend/README.md`, `backend/README.md` và `specs/001-project-foundation/quickstart.md` theo phiên bản đã pin, lệnh chạy thực tế, env mẫu, cách kiểm chứng boundary và giới hạn N/A của integration/coverage hiện tại.
- [X] T053 Rà soát `frontend/`, `backend/` và `.github/workflows/ci.yml` để xác nhận không có secret thật, import chéo app, domain/business endpoint, form/store nghiệp vụ, GORM connection, migration hoặc mock payload trong production; chạy lại những gate bị ảnh hưởng sau sửa cuối.

---

## Dependencies & execution order

- **Setup T001–T007 → Foundational T008–T010**. T002, T004, T006 có thể làm đồng thời với phần frontend vì không đụng cùng file.
- **US1 T011–T025** cần cấu hình nền. T011–T014 là test/fixture viết trước; T015 mở rule import; T016–T020 hoàn thành UI; T021–T024 hoàn thành backend. T025 kiểm chứng story.
- **US2 T026–T040** cần T009 và T016 cho test/UI, T021–T024 cho backend composition. Các test T026–T029 viết trước implementation; T033 phải có trước khi chạy T028; T030/T032 có trước T034; T035 có trước T036; T037/T038 có trước T039.
- **US3 T041–T051** cần US1 và US2 hoàn thành. T042 → T043 → T044 → T045 là thứ tự kiểm chứng frontend; T046 → T047 → T048 là thứ tự backend; T049–T051 dựa trên cả hai nhánh đã build/test. T046 có thể chạy đồng thời với T042.
- **Polish T052–T053** chạy sau US3; nếu sửa mã, chạy lại gate liên quan trước khi đóng task.

## Parallel examples

- **US1**: Sau T010, có thể viết `frontend/src/app/error.test.tsx` (T012), `backend/internal/config/config_test.go` (T013) và `backend/pkg/server/server_test.go` + `backend/internal/app/app_test.go` (T014) đồng thời. Sau T015, `frontend/components.json`/`frontend/src/shared/ui/button.tsx` (T016) và `frontend/src/app/providers.tsx`/`layout.tsx` (T019) dùng file khác nhau.
- **US2**: Sau T009, `join-url.test.ts` (T027), `http.test.ts` (T028) và Go middleware/logger tests (T029) độc lập về file. Sau khi test tương ứng đã viết, `join-url.ts` (T032) và `backend/pkg/logger/logger.go` (T037) cũng tách file.
- **US3**: Frontend format/lint (T042) và backend lint (T046) có thể chạy đồng thời sau T041; các cổng trong từng app vẫn chạy theo thứ tự để dễ cô lập lỗi.

## Implementation strategy

1. Hoàn thành Setup và Foundational; thêm test/fixture trước mã chứa logic.
2. Hoàn thành US1 và checkpoint T025 để có MVP cấu trúc, route và backend tối thiểu.
3. Thêm US2, chạy test không cần dịch vụ ngoài, rồi xác minh production mock exclusion trong US3.
4. Chạy toàn bộ cổng US3 trên checkout sạch, cập nhật tài liệu và audit phạm vi trước khi chấp nhận Foundation.

