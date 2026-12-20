# BÁO CÁO TỔNG QUAN & NGHIỆM THU PHẦN MỀM TRÌNH HỘI ĐỒNG

## HỆ THỐNG LABODC — NỀN TẢNG QUẢN LÝ KẾT NỐI DOANH NGHIỆP VỚI SINH VIÊN UTH TRONG DỰ ÁN THỰC TẾ
*(LabOdc — A System for Managing Enterprise–Student Collaborations at UTH on Real-World Projects)*

---

| Thông tin hồ sơ | Chi tiết |
|---|---|
| **Tên hệ thống** | **LabOdc** (UTH Lab-based ODC Collaboration Platform) |
| **Đơn vị áp dụng** | Trường Đại học Giao thông Vận tải TP.HCM (**UTH**) |
| **Kiến trúc kỹ thuật** | TypeScript Monorepo: NestJS REST API · React 18 / Vite · PostgreSQL 16 (TypeORM) · PayOS v2 · Cloudinary v2 · Docker & Nginx |
| **Phiên bản nghiệm thu** | `v1.0.0 — Production Go-Live Ready` |
| **Trạng thái kiểm định** | **ĐẠT CHUẨN GO-LIVE** (47/47 Jest suites · 112/112 tests · 13/13 Live API Security/Finance checks · 10/10 Browser Desktop & Mobile checks) |
| **Ngày lập báo cáo** | 20/12/2026 |

---

## TÓM TẮT ĐIỀU HÀNH (EXECUTIVE SUMMARY)

**LabOdc** là nền tảng vận hành mô hình **Lab-based ODC phi lợi nhuận** tại Trường Đại học Giao thông Vận tải TP.HCM (UTH), kết nối trực tiếp doanh nghiệp (đặc biệt là SME/Startup) với sinh viên đa ngành dưới sự giám sát của giảng viên hướng dẫn (Mentor) và sự điều phối minh bạch của Phòng Lab (Lab Admin).

Hệ thống giải quyết trọn vẹn bài toán khoảng cách kỹ năng thực chiến của sinh viên và bài toán nguồn lực/chi phí/rủi ro của doanh nghiệp thông qua **6 trụ cột nghiệp vụ cốt lõi**:
1. **Kết nối & Thẩm định pháp lý/đề tài (KYC & Project Validation)** có kiểm toán toàn vòng đời.
2. **Tuyển chọn & Thành lập nhóm tự nguyện** rõ vai trò Mentor – Trưởng nhóm (Talent Leader) – Thành viên (Talent).
3. **Vận hành giám sát chuẩn hóa bằng Biểu mẫu Excel/CSV của LabOdc** (không phụ thuộc Jira/Trello bên ngoài).
4. **Sổ cái Ký quỹ & Phân bổ tài chính minh bạch 70% / 20% / 10%** (Nhóm sinh viên / Mentor / Quỹ Lab) kèm biên lai điện tử.
5. **Hỗ trợ Tạm ứng Quỹ Lai (Hybrid Fund Support)** bảo vệ phụ cấp đúng hạn cho sinh viên/mentor khi doanh nghiệp chậm thanh toán.
6. **Ghi nhận rủi ro, tranh chấp, đóng góp & báo cáo minh bạch** làm căn cứ nghiệm thu và đánh giá chất lượng đào tạo thực tế.

Toàn bộ sản phẩm đã vượt qua quy trình kiểm toán khắc khe về **logic nghiệp vụ, bảo mật ứng dụng, toàn vẹn tài chính, trải nghiệm người dùng trên Desktop & Mobile** và sẵn sàng triển khai lên máy chủ VPS Production bằng Docker Compose + Nginx.

---

## CHƯƠNG 1. ĐẶT VẤN ĐỀ, MỤC TIÊU & PHẠM VI HỆ THỐNG

### 1.1. Bối cảnh và Bài toán thực tế
Trong quá trình hợp tác giữa nhà trường và doanh nghiệp công nghệ hiện nay tồn tại 5 rào cản lớn:
- **Hạn chế nguồn lực của SME/Startup:** Cần chuyển đổi số nhưng thiếu ngân sách tuyển đội ngũ IT dài hạn và thiếu quy trình quản lý thực tập sinh.
- **Khoảng cách lý thuyết – thực tiễn:** Sinh viên UTH có nền tảng học thuật tốt nhưng thiếu môi trường làm dự án có yêu cầu thật, tiến độ thật và nghiệm thu thật.
- **Thiếu kênh kết nối chính thống & minh bạch:** Thiếu nền tảng thẩm định năng lực doanh nghiệp, kiểm duyệt đề tài và theo dõi đóng góp cá nhân.
- **Rủi ro tài chính & chậm thanh toán:** Các dự án hợp tác tự phát dễ bị đình trệ khi doanh nghiệp thay đổi phạm vi, hủy ngang hoặc chậm giải ngân phụ cấp.
- **Phân mảnh công cụ quản trị:** Mỗi nhóm dùng công cụ rời rạc khiến phòng Lab không thể chuẩn hóa báo cáo tiến độ và đối soát chất lượng.

### 1.2. Mục tiêu xây dựng hệ thống LabOdc
- Xây dựng một **hệ thống Web Portal & RESTful API thống nhất** phục vụ đồng thời **6 nhóm tác nhân (Actors)** với phân quyền RBAC chặt chẽ.
- Chuẩn hóa **100% quy trình vòng đời dự án** từ `DRAFT → SUBMITTED → APPROVED → PUBLISHED → RECRUITMENT_CLOSED → IN_PROGRESS → COMPLETED / CANCELLED`.
- Tự động hóa **thanh toán PayOS**, **sổ cái ký quỹ Escrow bất biến**, **chia tỷ lệ 70/20/10 chính xác tuyệt đối**, **phân bổ 70% nội bộ nhóm** và **Quỹ Lai (Hybrid Fund)**.
- Đáp ứng đầy đủ yêu cầu phi chức năng: độ tin cậy cao (Docker healthcheck, backup/restore tự động), hiệu năng phản hồi nhanh, bảo mật dữ liệu & thanh toán, trải nghiệm thân thiện trên cả máy tính và điện thoại di động.

---

## CHƯƠNG 2. PHÂN TÍCH NGHIỆP VỤ & MÔ HÌNH 6 VAI TRÒ

### 2.1. Phân rã chức năng theo 6 vai trò (Actors)

| Vai trò | Mã quyền (`UserRole`) | Nhóm chức năng chính đã hiện thực |
|---|---|---|
| **Quản trị Hệ thống** | `SYSTEM_ADMIN` | Cấu hình tham số vận hành dự án; quản trị tài khoản (lọc, phân trang, khóa/mở khóa chống tự khóa); quản trị **Biểu mẫu chuẩn Excel/CSV** (`task_templates`); xem nhật ký bảo mật & bảng điều hành SLA/Readiness. |
| **Quản trị Lab** | `LAB_ADMIN` | Xác thực KYC pháp nhân Doanh nghiệp; thẩm định đề xuất dự án (duyệt/từ chối/yêu cầu bổ sung kèm lý do tối thiểu 15 ký tự); công bố/gỡ công bố/đóng tuyển; mời Mentor; duyệt yêu cầu đổi phạm vi/hủy dự án; cấp & thu hồi **Tạm ứng Quỹ Lai (Hybrid Fund)**; thực thi chi trả ngân hàng; phân xử tranh chấp tài chính; duyệt báo cáo & công bố **Báo cáo Minh bạch Quỹ Lab 10%**. |
| **Doanh nghiệp** | `ENTERPRISE` | Đăng ký & cập nhật hồ sơ pháp nhân (tự động tái xác thực KYC khi sửa tên công ty/MST/đại diện); tạo & gửi đề xuất dự án; tạo lệnh thanh toán **PayOS** & ký quỹ cột mốc; nghiệm thu sản phẩm bàn giao (tự động chia 70/20/10) hoặc yêu cầu chỉnh sửa; gửi yêu cầu đổi phạm vi/hủy; mở khiếu nại; xem báo cáo tiến độ đã duyệt (kèm tệp đính kèm & lịch sử); ký hồ sơ đóng dự án & đánh giá mức độ hài lòng. |
| **Giảng viên hướng dẫn** | `MENTOR` | Nhận/từ chối lời mời hướng dẫn; xem hồ sơ & **Cover Letter** ứng viên; đặt lịch phỏng vấn, chấm `PASS`/`FAIL`, duyệt ứng viên; thành lập nhóm đúng quy mô & bổ nhiệm **Trưởng nhóm**; tải biểu mẫu CSV chuẩn, chia nhỏ công việc & giao việc; duyệt bài nộp/mốc con; lập báo cáo tiến độ tháng (gửi Lab Admin duyệt — cấm tự duyệt); đánh giá sinh viên theo rubric; ghi nhận đóng góp & phê duyệt đề xuất phân bổ quỹ 70% của Trưởng nhóm. |
| **Trưởng nhóm Sinh viên** | `TALENT_LEADER` | Kế thừa toàn bộ quyền Sinh viên; được bổ nhiệm bởi Mentor (tự động đồng bộ vai trò DB & JWT tức thì); xem toàn bộ công việc nhóm; nộp **gói bàn giao sản phẩm cột mốc (70/20/10)** cho Doanh nghiệp; lập & nộp báo cáo tiến độ nhóm; lập **đề xuất phân bổ quỹ 70%** cho từng thành viên trong nhóm gửi Mentor xác nhận. |
| **Sinh viên Ứng viên** | `TALENT` | Đăng ký & quản lý hồ sơ cá nhân (MSSV, khoa/ngành, kỹ năng, chứng chỉ, upload Avatar & Portfolio qua Cloudinary); tìm kiếm & lọc dự án `PUBLISHED`; ứng tuyển kèm Cover Letter & theo dõi trạng thái/lịch phỏng vấn; làm việc trên không gian Team với **Row-Level ACL** (chỉ thấy việc của mình/việc chung); nộp kết quả & xem Timeline tiến độ; xem, xác nhận & phản hồi phiếu đánh giá của Mentor. |

### 2.2. Chuỗi nghiệp vụ liên hoàn End-to-End (E2E)

```mermaid
flowchart LR
    A["1. Enterprise KYC<br/>& Nộp Đề xuất"] --> B["2. Lab Admin Duyệt<br/>& Công bố PUBLISHED"]
    B --> C["3. Mời Mentor &<br/>SV Ứng tuyển"]
    C --> D["4. Phỏng vấn, Lập Team<br/>& Bổ nhiệm Leader"]
    D --> E["5. Ký quỹ PayOS<br/>hoặc Lab Tạm ứng Hybrid"]
    E --> F["6. Chia Task theo CSV Mẫu<br/>& Nộp Bàn giao Cột mốc"]
    F --> G["7. DN Nghiệm thu<br/>Tách Sổ cái 70 / 20 / 10"]
    G --> H["8. Leader Chia Quỹ 70%<br/>Mentor Duyệt & Lab Chi trả"]
    H --> I["9. Báo cáo, Đánh giá<br/>Đóng Dự án & Minh bạch Quỹ 10%"]
```

### 2.3. Luồng tương tác Thanh toán PayOS & Sổ cái Escrow 70/20/10

```mermaid
sequenceDiagram
    participant ENT as Doanh nghiệp (Web)
    participant API as LabOdc API (NestJS)
    participant PAYOS as Cổng PayOS v2
    participant DB as PostgreSQL (Escrow Ledger)
    participant LAB as Lab Admin / Team

    ENT->>API: POST /payments/orders (projectId, milestoneId, amount)
    API->>API: Kiểm tra khớp chính xác amount == milestone.amount
    API->>PAYOS: POST /v2/payment-requests (HMAC-SHA256)
    PAYOS-->>API: checkoutUrl + qrCode
    API-->>ENT: Hiển thị nút "Mở cổng thanh toán PayOS"
    ENT->>PAYOS: Quét VietQR / Chuyển khoản
    PAYOS->>API: POST /payments/webhooks/payos (chữ ký HMAC v2)
    API->>API: Xác thực HMAC (timingSafeEqual) & chống replay (idempotencyKey)
    API->>DB: Transaction: Order PAID + Milestone ESCROW_PAID + Ledger ESCROW_DEPOSIT
    LAB->>API: Bàn giao sản phẩm cột mốc (SUBMITTED)
    ENT->>API: Nghiệm thu & Chia 70/20/10 (accept-and-split)
    API->>DB: Ghi 3 bút toán SPLIT_TEAM_70 / SPLIT_MENTOR_20 / SPLIT_LAB_10
    LAB->>API: Chia 70% theo thành viên thật -> Chi trả ngân hàng -> Biên lai điện tử
```

---

## CHƯƠNG 3. KIẾN TRÚC HỆ THỐNG & CÔNG NGHỆ TRIỂN KHAI

### 3.1. Kiến trúc tổng thể (Container & Deployment Architecture)

```mermaid
flowchart TD
    User["Người dùng (6 vai trò)<br/>Desktop & Mobile Browser"] --> Nginx["Container labodc-web<br/>Nginx 1.27 Reverse Proxy + React SPA"]
    Nginx -->|"Static Assets (gzip + 30d cache)"| SPA["React 18 + TypeScript + Vite<br/>(no-cache index.html)"]
    Nginx -->|"Proxy /api/* (same-origin)"| API["Container labodc-api<br/>NestJS 10 + TypeORM (Non-root node)"]
    API --> PG["Container labodc-postgres<br/>PostgreSQL 16 Alpine (Internal Network)"]
    API -->|"HMAC-SHA256 REST v2"| PayOS["PayOS Payment Gateway"]
    API -->|"Signed Upload / Private URL"| Cloud["Cloudinary v2 Authenticated Storage"]
    Cron["Cron Linux / backup-db.sh"] -->|"pg_dump + SHA256"| Backup["./backups (.sql.gz & .dump)"]
```

### 3.2. Ngăn xếp công nghệ (Technology Stack)

| Tầng hệ thống | Công nghệ áp dụng | Vai trò & Lý do lựa chọn |
|---|---|---|
| **Monorepo** | npm Workspaces (`packages/shared-types`, `apps/api`, `apps/web`) | Chia sẻ 100% kiểu dữ liệu DTO/Enum (`UserRole`, `ProjectStatus`...) giữa Backend và Frontend, phát hiện lỗi ngay lúc biên dịch. |
| **Backend** | Node.js 20, NestJS 10, TypeScript 5.4, TypeORM 0.3 | Kiến trúc module rõ ràng (12 domain modules), Dependency Injection, Guards/Filters tập trung, dễ bảo trì và mở rộng. |
| **Frontend** | React 18, TypeScript, Vite 5, React Router 6 | Tải trang nhanh (bundle nén gzip ~111 kB), hỗ trợ Responsive Desktop & Mobile (`390×844`), tự động refresh phiên JWT 401. |
| **Cơ sở dữ liệu** | PostgreSQL 16 | Hỗ trợ toàn vẹn quan hệ (Foreign Key), kiểu dữ liệu `UUID`, `BIGINT`, `JSONB`, `TIMESTAMPTZ` và Transaction ACID. |
| **Dịch vụ bên thứ 3** | **PayOS v2** (thanh toán VietQR), **Cloudinary v2** (lưu trữ file riêng tư) | Phù hợp hạ tầng thanh toán nội địa Việt Nam và bảo vệ tệp riêng tư bằng signed upload & private download URL có thời hạn. |
| **Đóng gói & Vận hành** | Docker Multi-stage Build (`npm prune --omit=dev`), Nginx 1.27, Bash/PS1 Backup | Cô lập môi trường, không mở cổng PostgreSQL ra Internet trên VPS, tự động healthcheck & khôi phục dữ liệu theo chuẩn SHA256. |

### 3.3. Cấu trúc 12 phân hệ Backend (`apps/api/src`)
1. `auth` — Xác thực JWT, đăng ký, xoay vòng Refresh Token, thu hồi phiên `token_version`, nhật ký kiểm toán.
2. `enterprise` — Hồ sơ doanh nghiệp & luồng xác thực pháp nhân KYC.
3. `talent` — Hồ sơ sinh viên, kỹ năng, chứng chỉ & khám phá dự án công khai.
4. `projects` — Vòng đời đề xuất dự án, điều kiện tuyển chọn, yêu cầu đổi phạm vi & hủy dự án.
5. `lab-admin` — Hàng đợi thẩm định KYC, duyệt/công bố dự án, phê duyệt yêu cầu thay đổi.
6. `applications` — Ứng tuyển, Cover Letter, đặt lịch/chấm phỏng vấn, lời mời & phân công Mentor.
7. `teams` — Thành lập nhóm, quản lý thành viên, bổ nhiệm & đồng bộ vai trò Trưởng nhóm.
8. `tasks` — Biểu mẫu chuẩn PostgreSQL (`task_templates`), xuất/nhập CSV, giao việc 2 tầng, nộp bài, review & mốc con.
9. `reports` — Báo cáo tiến độ định kỳ, đánh giá rubric, ghi nhận đóng góp, đề xuất phân bổ quỹ 70% & hiệu suất nhóm.
10. `files` — Tích hợp Cloudinary v2 Private Authenticated Upload/Download kèm phân quyền theo phạm vi tài nguyên.
11. `payments` — 5 sub-modules: PayOS Orders/Webhook, Escrow Ledger 70/20/10 & Hybrid Fund, Settlement Reports, Team Payout & Receipts, Financial Disputes & Closure & Lab Fund 10% Transparency.
12. `system-admin` — Tham số hệ thống, quản trị tài khoản, audit log và bộ điều hành sẵn sàng vận hành.

---

## CHƯƠNG 4. THIẾT KẾ CƠ SỞ DỮ LIỆU & SỔ CÁI TÀI CHÍNH 70/20/10

### 4.1. Tổng quan 39 bảng PostgreSQL (phân theo 10 nhóm miền nghiệp vụ)

| Nhóm miền | Số bảng | Danh sách bảng chính trong `labodc_db` |
|---|---|---|
| **Xác thực & Kiểm toán** | 2 | `users` (có `token_version`, `token_revoked_at`), `auth_audit_logs` |
| **Hồ sơ Doanh nghiệp & Sinh viên** | 2 | `enterprise_profiles`, `talent_profiles` |
| **Dự án & Vòng đời thay đổi** | 3 | `projects`, `project_audit_logs`, `project_change_requests` |
| **Tuyển chọn & Mentor** | 6 | `applications`, `application_state_history`, `application_review_events`, `mentor_invitations`, `mentor_project_assignments`, `mentor_assignment_history` |
| **Nhóm thực hiện** | 2 | `project_teams`, `team_audit_events` |
| **Công việc & Biểu mẫu chuẩn** | 3 | `task_templates`, `project_tasks`, `task_state_events` |
| **Báo cáo, Đánh giá & Phân bổ 70%** | 5 | `progress_reports`, `report_state_events`, `talent_evaluations`, `contributions`, `team_allocation_proposals` |
| **Tệp tin riêng tư (Cloudinary)** | 2 | `file_assets`, `file_access_history` |
| **Thanh toán, Sổ cái Escrow & Quyết toán** | 10 | `payment_orders`, `payment_webhook_events`, `project_milestones`, `ledger_entries`, `disbursement_allocations`, `team_member_payout_allocations`, `disbursement_payout_orders`, `project_settlement_reports`, `financial_dispute_tickets`, `project_closure_dossiers` |
| **Quản trị Hệ thống** | 4 | `system_runtime_configs`, `system_governance_accounts`, `system_governance_logs`, `system_admin_records` |

### 4.2. Nguyên tắc bất biến Sổ cái Tài chính 70/20/10 & Quỹ Lai (Hybrid Fund)
1. **Tính toán số nguyên VNĐ không sai số dấu phẩy động:**
   - Với tổng giá trị cột mốc $M \in \mathbb{Z}^+$ (VNĐ):
     $$\text{Team}_{70} = \lfloor 0.70 \times M \rfloor, \quad \text{Mentor}_{20} = \lfloor 0.20 \times M \rfloor, \quad \text{Lab}_{10} = M - \text{Team}_{70} - \text{Mentor}_{20}$$
   - Mọi phần dư làm tròn ($0..2$ VNĐ) được hạch toán minh bạch vào trường `remainder_absorbed`, bảo đảm **tổng 3 phần luôn bằng chính xác $100\%\, M$**.
2. **Công thức bất biến đối soát toàn hệ thống (`invariantHold`):**
   $$\text{TotalFunded} = \sum \text{ESCROW\_DEPOSIT} + \sum \text{LAB\_ADVANCE}$$
   $$\text{TotalFunded} = \text{TotalDisbursed}_{70/20/10} + \text{TotalRefunded} + \text{EscrowHeldBalance} \quad (\text{với } \text{EscrowHeldBalance} \ge 0)$$
3. **Cơ chế bảo vệ Quỹ Lai (Hybrid Fund Support):**
   - Khi doanh nghiệp chậm thanh toán, chỉ `LAB_ADMIN` / `SYSTEM_ADMIN` mới có quyền cấp tạm ứng (`LAB_ADVANCE`), tự động gắn cờ rủi ro `is_late_payment = true`.
   - Hệ thống **chặn tuyệt đối** doanh nghiệp gọi hoàn tiền (`refund-escrow` → `409 Conflict`) trên cột mốc dùng tiền tạm ứng của Lab và **chặn doanh nghiệp tự xóa nợ tạm ứng** (`recover-lab-advance` → chỉ `LAB_ADMIN` / `SYSTEM_ADMIN` được xác nhận sau khi đối soát tiền về).

### 4.3. Hiện trạng dữ liệu thực tế đã nạp kiểm chứng trên PostgreSQL
- **46 tài khoản** đủ 6 vai trò · **10 doanh nghiệp** (8 `VERIFIED`, 2 `PENDING`) · **17 dự án** đủ 6 trạng thái (`4 COMPLETED`, `4 IN_PROGRESS`, `4 PUBLISHED`, `2 SUBMITTED`, `1 APPROVED`, `2 DRAFT`).
- **8 nhóm sinh viên** · **33 đơn ứng tuyển** · **26 công việc** · **4 biểu mẫu chuẩn** · **14 cột mốc tài chính** · **41 bút toán sổ cái bất biến** · **8 báo cáo tiến độ** · **4 phiếu đánh giá** · **4 ghi nhận đóng góp** · **4 hồ sơ đóng dự án**.

---

## CHƯƠNG 5. BẢO MẬT, TOÀN VẸN DỮ LIỆU & YÊU CẦU PHI CHỨC NĂNG (NFR)

| Hạng mục NFR | Biện pháp kỹ thuật đã triển khai và kiểm chứng |
|---|---|
| **Xác thực & Quản lý phiên** | Băm mật khẩu `bcryptjs` (giới hạn 6–72 ký tự); JWT Access 15 phút + Refresh 7 ngày có phân biệt `tokenType`; cơ chế `token_version` ngăn tuyệt đối hồi sinh token sau khi đăng xuất; xoay vòng Refresh Token dùng 1 lần; Frontend tự động refresh khi nhận `401` và đồng bộ vai trò trực tiếp từ DB qua `JwtAuthGuard`. |
| **Phân quyền RBAC & Chống IDOR** | Guard 2 lớp (`JwtAuthGuard` + `RolesGuard`) cho 6 vai trò; kiểm tra chủ sở hữu dự án/nhóm/Mentor trên toàn bộ API tài chính, báo cáo, khiếu nại và tệp tin; Row-Level ACL trên công việc nhóm; chặn Mentor tự duyệt báo cáo của chính mình (`403`); tự động tái xác thực KYC khi doanh nghiệp đã duyệt sửa thông tin pháp nhân. |
| **Bảo mật Thanh toán PayOS** | Xác thực chữ ký HMAC-SHA256 chuẩn PayOS v2 (giữ khóa `null` dạng `key=`, sắp xếp ASCII, so sánh hằng thời gian `crypto.timingSafeEqual`); chống xử lý trùng bằng `idempotencyKey`; chặn ghi đè `PAID → FAILED`; kiểm tra khớp mệnh giá cột mốc; khóa toàn bộ endpoint giả lập & tự xác nhận ký quỹ khi `PAYMENT_MODE=PRODUCTION`. |
| **Bảo mật Tệp & Đầu vào** | Cloudinary Private Authenticated Upload/Download có giới hạn định dạng & thời hạn link; xử lý chuẩn tài nguyên `raw` (`pdf`, `docx`, `xlsx`, `csv`); chống **CSV Formula Injection** (`=`, `+`, `-`, `@`) khi xuất báo cáo Excel/CSV; kiểm tra kiểu dữ liệu chống HTTP 500 khi nhận input sai kiểu/query lặp; khóa không lộ thông tin đề xuất `DRAFT` công khai. |
| **Bảo mật Hạ tầng Web & API** | Tắt `x-powered-by`, tắt `server_tokens` Nginx, cấu hình đầy đủ `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`; khóa CORS theo danh sách origin tường minh (không phản chiếu wildcard `*`); tắt mặc định Swagger & seed tài khoản trên Production; container API chạy bằng user non-root `node` và loại bỏ `devDependencies`. |
| **Độ tin cậy & Sao lưu (DR)** | Docker `restart: unless-stopped` + `healthcheck` tự động cho Postgres/API/Web; script sao lưu `scripts/backup-db.sh` (tương thích Cron Linux không cần TTY, tự nạp `.env`, xuất cả `.sql.gz` & `.dump` kèm `SHA256SUMS.txt`) và `scripts/restore-db.sh`. |

---

## CHƯƠNG 6. KẾT QUẢ KIỂM THỬ TOÀN DIỆN & ĐÁNH GIÁ CHẤT LƯỢNG

Hệ thống đã trải qua **2 vòng kiểm định khắc khe** (Vòng 1 phát hiện triệt để các lỗ hổng tiềm ẩn → Vá toàn bộ 3 đợt → Vòng 2 tái kiểm chứng toàn diện sau khi rebuild Docker):

| Lớp kiểm thử | Phạm vi thực hiện | Kết quả cuối cùng |
|---|---|---|
| **1. Kiểm tra biên dịch tĩnh** | `npm run typecheck` & `npm run build` trên cả 3 workspace | **PASS 100%** (0 lỗi TypeScript / Vite) |
| **2. Bộ kiểm thử tự động (Unit + E2E)** | `jest` trên toàn bộ 12 phân hệ Backend | **47/47 suites PASS · 112/112 tests PASS** |
| **3. Kiểm thử Xâm nhập & Nghiệp vụ trên PostgreSQL Live API** | 13 kịch bản thực chiến trực tiếp trên `http://localhost:3001` & PostgreSQL 16 (Token Resurrection, Refresh Replay, KYC Bypass, Draft Leak, Live Leader Role Sync, Mentor Self-Approve, Enterprise Report Files/History, PayOS Amount Mismatch, Real PayOS v2 Webhook + Auto Escrow, Team Payout Outsider, Hybrid Fund Refund/Recover Exploits & Ledger Invariant, Input Stability) | **13/13 PASS (0 FAIL)** |
| **4. Đóng vai Khách hàng thật trên Giao diện Web & Mobile** | Kiểm thử toàn bộ 6 vai trò tại `http://localhost:5173` ở cả Desktop `1280×800` và Mobile `390×844` (iPhone 14) | **10/10 hạng mục hậu kiểm PASS · 0 lỗi Console · 0 lỗi HTTP 403/404/500** |

---

## CHƯƠNG 7. SẴN SÀNG TRIỂN KHAI PRODUCTION & ĐỊNH HƯỚNG PHÁT TRIỂN

### 7.1. Quy trình triển khai nhanh trên VPS Production (Docker Compose)
1. Sao chép `.env.production.example` thành `.env` và điền đầy đủ khóa thật (PostgreSQL, JWT secrets 64 ký tự, `CORS_ORIGINS=https://domain-cua-ban`, `PAYMENT_MODE=PRODUCTION`, 3 khóa PayOS thật, 3 khóa Cloudinary thật).
2. Khởi chạy lần đầu với `DB_SYNCHRONIZE=true` để TypeORM đồng bộ đủ 39 bảng PostgreSQL, sau đó chuyển `DB_SYNCHRONIZE=false` cho vận hành ổn định:
   ```bash
   docker compose -f docker-compose.prod.yml up -d --build
   ```
3. Đăng ký Webhook URL `https://domain-cua-ban/api/v1/payments/webhooks/payos` trên PayOS Merchant Dashboard (hệ thống đã hỗ trợ ping kiểm tra kết nối `orderCode=123`).
4. Thiết lập Cron sao lưu tự động hằng ngày lúc 02:00 bằng `./scripts/backup-db.sh`.

### 7.2. Định hướng phát triển giai đoạn tiếp theo (Phase 2)
- **Ứng dụng di động Flutter:** Kết nối trực tiếp vào bộ REST API & hợp đồng đồng bộ sẵn có để sinh viên/mentor nhận thông báo đẩy, cập nhật công việc và xác nhận đánh giá trên di động.
- **Thông báo đa kênh (Email / Telegram / Zalo OA):** Tự động nhắc hạn nộp task, hạn thanh toán cột mốc và gửi biên lai PDF khi giải ngân.
- **Tích hợp SSO UTH & Hệ thống Kế toán:** Đăng nhập một lần bằng tài khoản sinh viên/giảng viên UTH và xuất chứng từ tương thích phần mềm kế toán nhà trường.

---

## CHƯƠNG 8. KẾT LUẬN

Hệ thống **LabOdc** đã hoàn thành đầy đủ **100% yêu cầu chức năng và phi chức năng** theo đặc tả đề tài, kết nối xuyên suốt **6 nhóm người dùng thực tế** trên nền tảng dữ liệu **PostgreSQL**, thanh toán **PayOS v2** và lưu trữ bảo mật **Cloudinary v2**. Qua quy trình kiểm toán sâu và tái kiểm chứng toàn diện trên cả mã nguồn, API thực tế và giao diện khách hàng Desktop/Mobile, hệ thống đạt trạng thái **Sẵn sàng Triển khai (Production Go-Live Ready)**, đủ điều kiện nghiệm thu trước Hội đồng và đưa vào vận hành phục vụ doanh nghiệp, giảng viên và sinh viên Trường Đại học Giao thông Vận tải TP.HCM (UTH).
