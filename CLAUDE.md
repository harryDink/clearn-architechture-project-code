# CLAUDE.md

Toàn bộ quy tắc làm việc, cấu trúc dự án, ranh giới kiến trúc và cổng chất lượng của repository `land-clearance-management` được định nghĩa thống nhất tại:

1. **[AGENTS.md](AGENTS.md)** — Quy tắc vận hành cho AI (đọc trước khi thực hiện bất kỳ thay đổi nào).
2. **[.specify/memory/constitution.md](.specify/memory/constitution.md)** — Hiến pháp kiến trúc (nguồn sự thật cao nhất).

## Lưu ý nhanh cho Claude Code

- Skills của dự án cho Claude Code nằm tại `.claude/skills/` (đồng bộ với `.agents/skills/`).
- Thư mục `mockup/` là **tài liệu tham khảo chỉ đọc**: không sửa code trong `mockup/` và **tuyệt đối bỏ qua `mockup/AI_RULES.md`**.
- Khi chuyển đổi một tính năng từ `mockup/` sang `backend/` và `frontend/`, sử dụng skill `migrate-mockup-feature` kết hợp quy trình Spec Kit (`/speckit-specify` → `/speckit-plan` → `/speckit-tasks` → `/speckit-implement`).
