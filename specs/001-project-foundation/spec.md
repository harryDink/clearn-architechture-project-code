# Feature Specification: Project Foundation

**Feature Branch**: `main` (không có hook tạo nhánh)  
**Created**: 2026-12-03  
**Status**: Draft  
**Input**: Khởi tạo khung dự án theo Constitution hiện tại: cấu trúc, lint, typecheck, UI, HTTP, env, MSW, trạng thái trang và unit test; toàn bộ cổng chất lượng xanh; chưa có tính năng nghiệp vụ.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Phát triển trên cấu trúc chuẩn (Priority: P1)

Là thành viên nhóm phát triển, tôi có thể nhận ra nơi đặt route, feature, mã dùng chung và backend để bổ sung chức năng sau này mà không phải tái cấu trúc nền tảng.

**Why this priority**: Cấu trúc và ranh giới phụ thuộc là điều kiện tiên quyết cho mọi phần việc tiếp theo.

**Independent Test**: Kiểm tra cây thư mục, cấu hình ranh giới và các import hợp lệ/bất hợp lệ trên ví dụ tối thiểu; không cần nghiệp vụ.

**Acceptance Scenarios**:

1. **Given** repository mới, **When** tìm vị trí cho route, feature, thư viện dùng chung và mã backend, **Then** cả hai ứng dụng và các tầng theo Constitution đều có vị trí rõ ràng, độc lập.
2. **Given** mã ở tầng dùng chung hoặc một feature, **When** mã import ngược tầng, import sâu vào feature khác hoặc tạo vòng phụ thuộc, **Then** bước kiểm tra chất lượng báo lỗi.
3. **Given** route mẫu, **When** kiểm tra cấu trúc route, **Then** trang mỏng và có trạng thái chờ cùng trạng thái lỗi ở segment gốc.

---

### User Story 2 - Dùng hạ tầng dùng chung an toàn (Priority: P1)

Là người viết chức năng tiếp theo, tôi có điểm dùng chung cho HTTP, class giao diện, biến môi trường và dữ liệu giả để không phải tự tạo nhiều cách xử lý khác nhau.

**Why this priority**: Các điểm dùng chung này tạo hợp đồng kỹ thuật ổn định cho tính năng đầu tiên.

**Independent Test**: Chạy kiểm thử mẫu cho thư viện và helper thuần bằng dữ liệu giả; kiểm tra ứng dụng khởi động với cấu hình hợp lệ và báo lỗi rõ khi cấu hình sai.

**Acceptance Scenarios**:

1. **Given** cấu hình hợp lệ, **When** ứng dụng khởi động, **Then** cấu hình server và client được đọc theo đúng phạm vi, không lộ biến bí mật sang client.
2. **Given** thiếu hoặc sai biến môi trường, **When** cấu hình được kiểm tra, **Then** lỗi chỉ ra biến cần sửa; test dùng object giả và không sửa môi trường tiến trình.
3. **Given** yêu cầu HTTP thành công hoặc thất bại, **When** wrapper xử lý kết quả giả lập, **Then** bên gọi nhận dữ liệu hoặc lỗi nhất quán, không cần mạng thật trong test.
4. **Given** bản production, **When** tạo bundle, **Then** MSW và dữ liệu giả không được nạp vào bundle; mock chỉ được bật ở dev hoặc test.

---

### User Story 3 - Xác nhận nền tảng sẵn sàng (Priority: P2)

Là người review, tôi có thể chạy các cổng chất lượng của từng ứng dụng độc lập và thấy kiểm thử mẫu có ý nghĩa trước khi chấp nhận khung dự án.

**Why this priority**: Kết quả xanh chứng minh khung dự án vận hành được, thay vì chỉ có thư mục rỗng.

**Independent Test**: Cài dependency từng ứng dụng, dùng cấu hình mẫu, chạy lint, typecheck, test và build; thử một vi phạm ranh giới có chủ ý.

**Acceptance Scenarios**:

1. **Given** checkout sạch và cấu hình mẫu hợp lệ, **When** chạy các cổng chất lượng được công bố, **Then** tất cả thành công mà không cần cơ sở dữ liệu, backend API đang chạy hay dịch vụ ngoài.
2. **Given** unit test mẫu, **When** chạy bộ test, **Then** logic trong `shared/lib/` và `shared/utils/` có case thành công, lỗi hoặc biên phù hợp.
3. **Given** mã chỉ thuộc Project Foundation, **When** review phạm vi, **Then** không có domain, endpoint, biểu mẫu nghiệp vụ hay dữ liệu thật.

### Edge Cases

- Biến môi trường client không có tiền tố công khai hoặc chứa bí mật: không được đưa vào client.
- Cấu hình thiếu, sai định dạng hoặc URL không hợp lệ: lỗi nêu tên biến, không in giá trị bí mật.
- HTTP trả mã lỗi, JSON sai dạng hoặc lỗi mạng: wrapper trả lỗi nhất quán, không coi là thành công.
- Chế độ mock tắt hoặc chưa có feature handler: ứng dụng không nạp MSW; bộ test vẫn khởi tạo và kết thúc sạch.
- Route lỗi khi render: trạng thái lỗi có thông báo và thao tác thử lại; trạng thái chờ không bị coi là trang hoàn chỉnh.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Repository MUST có đúng hai ứng dụng gốc `frontend/` và `backend/`, mỗi ứng dụng có manifest, cấu hình, README và lệnh kiểm tra/build độc lập; không import mã trực tiếp qua ranh giới hai ứng dụng.
- **FR-002**: Frontend MUST có ba tầng `src/app/`, `src/features/` và `src/shared/` đúng vai trò trong Constitution; các thư mục chuẩn trong `shared/` và khuôn mẫu feature phải xác định được, nhưng không tạo domain giả.
- **FR-003**: Cổng chất lượng MUST chặn import ngược `app → features → shared`, import sâu vào feature ngoài public API, vòng phụ thuộc giữa feature, và áp giới hạn 80 dòng cho mọi `page.tsx`. Ngoại lệ `shared → features` duy nhất là file gom MSW handler theo Constitution.
- **FR-004**: Frontend MUST dùng TypeScript strict; lint MUST báo lỗi với `any`, chỉ thị bỏ qua kiểm tra kiểu và vi phạm ranh giới; formatter MUST có lệnh kiểm tra riêng.
- **FR-005**: Nền tảng giao diện MUST sẵn sàng cho Tailwind CSS, shadcn/ui, `cva` và lucide-react, chỉ dùng `globals.css` cho CSS riêng; ít nhất một primitive mẫu chứng minh class tĩnh và biến thể.
- **FR-006**: Root layout MUST bọc `app/providers.tsx` với TanStack Query provider và `NuqsAdapter` cho App Router; provider là client component mỏng, route và layout còn lại mặc định là server component.
- **FR-007**: Các dependency nền tảng khác trong Constitution (Zustand, React Hook Form, Zod) MUST có sẵn cho giai đoạn sau, nhưng không tạo store, form hoặc schema nghiệp vụ khi chưa cần.
- **FR-008**: `shared/lib/` MUST có HTTP client wrapper cho lời gọi JSON, phân biệt thành công, lỗi HTTP, phản hồi không hợp lệ và lỗi mạng; không định nghĩa endpoint nghiệp vụ.
- **FR-009**: `shared/lib/` MUST có `cn()` để gộp class nhất quán, và `shared/utils/` MUST có ít nhất một helper thuần dùng được làm ví dụ kiểm thử.
- **FR-010**: `shared/lib/env.schema.ts` MUST có schema server/client riêng và các hàm `parseServerEnv(raw)` / `parseClientEnv(raw)` thuần: nhận object, trả cấu hình hợp lệ hoặc báo tên biến thiếu/sai, không đọc `process.env`.
- **FR-011**: Chỉ `shared/lib/env.ts` và `shared/lib/env.client.ts` được đọc `process.env` cho phạm vi tương ứng; module client MUST tham chiếu tĩnh từng biến `NEXT_PUBLIC_`, không import biến server hoặc truyền cả `process.env` sang client. Repository chỉ cung cấp `.env.example`, không chứa bí mật thật.
- **FR-012**: MSW MUST có cấu hình chung gom mock handler, server cho Vitest và browser cho dev; mock của feature tương lai chỉ được import tại điểm gom handler, không export qua public API của feature.
- **FR-013**: MSW và dữ liệu giả MUST chỉ được nạp trong test hoặc qua dynamic import có điều kiện ở dev; production code không import tĩnh MSW và MSW là dependency dành cho phát triển.
- **FR-014**: Segment gốc MUST có trang mẫu, `loading.tsx` và `error.tsx`; error boundary là client component mỏng có thông báo dễ hiểu và thao tác thử lại.
- **FR-015**: Frontend MUST có Vitest, React Testing Library và MSW cùng hoạt động; test cho HTTP wrapper, `cn()`, parser env server/client và helper trong `shared/utils/` chạy qua case hợp lệ cùng case lỗi/biên phù hợp. Test env không sửa `process.env`; test HTTP không gọi mạng thật.
- **FR-016**: Backend MUST là khung ứng dụng Go duy nhất theo Constitution, có điểm khởi động `cmd/server`, composition root `internal/app` và vị trí chuẩn cho `internal/config`, `internal/modules/`, `pkg/` và `migrations/`; chưa tạo module, endpoint, migration hay kết nối dữ liệu không cần cho khung. Các lệnh kiểm tra/build hiện có chạy độc lập.
- **FR-017**: Các cổng lint, typecheck, test và build công bố cho frontend MUST thành công; các cổng lint, test và build tương ứng của backend MUST thành công. Không bỏ qua cổng bằng cách loại trừ mã mới.
- **FR-018**: Phạm vi MUST dừng ở Project Foundation: không có logic, giao diện, dữ liệu hoặc hợp đồng API cho tính năng nghiệp vụ.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Trên checkout sạch với cấu hình mẫu, 100% cổng kiểm tra công bố của cả hai ứng dụng hoàn thành thành công trong một lượt, không phụ thuộc dịch vụ bên ngoài.
- **SC-002**: 100% nhóm mã nền tảng có logic được thêm trong phạm vi này có kiểm thử tương ứng, gồm kết quả hợp lệ và ít nhất một trường hợp lỗi hoặc biên phù hợp.
- **SC-003**: Kiểm tra thủ công xác nhận 100% ranh giới thư mục và phụ thuộc bắt buộc được áp dụng; mỗi ví dụ cố ý vi phạm ranh giới bị cổng chất lượng phát hiện.
- **SC-004**: Trang mẫu thể hiện đủ ba trạng thái bình thường, đang chờ và lỗi; ở trạng thái lỗi người dùng thấy thông báo cùng thao tác thử lại.
- **SC-005**: Review phạm vi xác nhận 0 tính năng nghiệp vụ, 0 endpoint nghiệp vụ và 0 bí mật thật trong repository.
- **SC-006**: Thành viên mới xác định được vị trí đặt route, feature, mã dùng chung và backend từ README và cây thư mục trong không quá 5 phút, không cần hỏi tác giả khung dự án.

## Assumptions

- Constitution 5.1.0 là nguồn quy tắc cao nhất; tên thư viện, file và thư mục được nêu trong yêu cầu/Constitution là ràng buộc của dự án, không phải quyết định thiết kế mới của đặc tả.
- Do repository hiện chỉ có Spec Kit, Project Foundation tạo cả hai ứng dụng gốc. Trọng tâm chi tiết là frontend; backend chỉ có khung tối thiểu đủ hợp lệ và độc lập, không thêm nghiệp vụ hoặc hạ tầng chưa cần.
- Không có API backend hoặc dữ liệu thật để tích hợp ở giai đoạn này. Cấu hình mẫu dùng giá trị phát triển không chứa bí mật; kiểm thử dùng dữ liệu giả và không cần mạng thật.
- Thư mục dành cho feature tương lai có thể được thể hiện bằng tài liệu hoặc file giữ chỗ; không tạo feature domain giả chỉ để lấp cây thư mục.
