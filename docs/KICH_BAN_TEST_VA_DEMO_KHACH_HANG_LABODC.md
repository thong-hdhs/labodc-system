# TÀI LIỆU KIỂM THỬ THỰC TẾ & KỊCH BẢN DEMO KHÁCH HÀNG (STEP-BY-STEP)
## Hệ thống LabOdc — Nền tảng Quản lý Kết nối Doanh nghiệp với Sinh viên UTH trong Dự án Thực tế

- **Phiên bản tài liệu:** `v1.0 — Go-Live Verified`
- **Ngày lập:** 20/12/2026
- **Môi trường Demo chuẩn:**
  - **Giao diện Web Portal:** `http://localhost:5173` *(hoặc domain Production khi đã deploy VPS)*
  - **Backend REST API:** `http://localhost:3001/api/v1` *(Healthcheck: `http://localhost:3001/api/v1/health`)*
  - **Cơ sở dữ liệu:** PostgreSQL 16 (`labodc-postgres`, 39 bảng dữ liệu thực tế)
- **Thời lượng demo đề xuất:** 20 – 30 phút (đủ 6 vai trò & toàn bộ vòng đời dự án + tài chính 70/20/10 + Mobile Responsive).

---

## PHẦN 1. CHUẨN BỊ TRƯỚC BUỔI DEMO (5 PHÚT)

### 1.1. Kiểm tra nhanh hạ tầng đang chạy
Mở Terminal tại thư mục gốc `d:\LabOdc` và kiểm tra:
```powershell
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
Invoke-RestMethod http://localhost:3001/api/v1/health
```
**Kết quả đạt chuẩn:**
- 3 container `labodc-postgres` (`healthy`), `labodc-api` (`healthy`), `labodc-web` (`Up`) đang chạy.
- API `/health` trả về `status: "UP"`, `database: "CONNECTED"`.

### 1.2. Danh sách tài khoản Demo theo 6 vai trò
> **Mật khẩu dùng chung (môi trường Demo):** `ChangeMe_LabOdc@2026!`

| STT | Vai trò (Actor) | Email đăng nhập | Tên hiển thị | Ghi chú vai trò trong buổi Demo |
|---|---|---|---|---|
| 1 | **Doanh nghiệp** (`ENTERPRISE`) | `enterprise@company.vn` | Công ty CP Công nghệ Cảng & Logistics Sài Gòn (SGP Tech) | Đã KYC `VERIFIED`, sở hữu dự án `ODC-2026-001` (Completed), `ODC-2026-013` (Submitted), `ODC-2026-017` (Approved) |
| 2 | **Quản trị Lab** (`LAB_ADMIN`) | `labadmin@labodc.uth.edu.vn` | Lab ODC Administrator | Duyệt KYC, duyệt/công bố dự án, mời Mentor, tạm ứng Quỹ Lai, chi trả ngân hàng, duyệt báo cáo |
| 3 | **Sinh viên** (`TALENT`) | `talent@student.uth.edu.vn` | Lê Thị Talent | Ứng viên & thành viên nhóm `ODC-2026-001`, nhận task, nộp bài, xem & phản hồi đánh giá |
| 4 | **Trưởng nhóm SV** (`TALENT_LEADER`) | `leader@student.uth.edu.vn` | Trần Văn Talent Leader | Điều phối toàn nhóm `ODC-2026-001`, bàn giao cột mốc 70/20/10, lập đề xuất phân bổ quỹ 70% |
| 5 | **Giảng viên hướng dẫn** (`MENTOR`) | `mentor@labodc.uth.edu.vn` | TS. Nguyễn Văn Mentor | Duyệt ứng viên, lập nhóm, tải biểu mẫu CSV chuẩn, chia task, duyệt phân bổ quỹ 70% |
| 6 | **Quản trị Hệ thống** (`SYSTEM_ADMIN`) | `sysadmin@labodc.uth.edu.vn` | UTH System Administrator | Cấu hình tham số, quản trị 46 tài khoản, quản trị biểu mẫu Excel/CSV, nhật ký bảo mật |
| 7 | **Tài khoản bị khóa** *(Test bảo mật)* | `locked@student.uth.edu.vn` | Tài khoản Bị Khóa | Dùng để chứng minh cơ chế chặn tài khoản `LOCKED` (`HTTP 403`) |

### 1.3. Bản đồ dữ liệu thực tế có sẵn trong DB (17 dự án)
- **4 dự án `COMPLETED`** (`ODC-2026-001` → `004`, tổng giải ngân **216.000.000 VNĐ**): Đầy đủ sổ cái 70/20/10, biên lai điện tử, hồ sơ đóng dự án & đánh giá hài lòng.
- **4 dự án `IN_PROGRESS`** (`ODC-2026-005` → `008`, tổng ký quỹ **89.000.000 VNĐ**): Đang triển khai thực chiến, có task đủ trạng thái & báo cáo chờ duyệt.
- **4 dự án `PUBLISHED`** (`ODC-2026-009` → `012`): Đang mở tuyển sinh viên, có nhiều đơn ứng tuyển kèm Cover Letter.
- **2 dự án `SUBMITTED`** (`ODC-2026-013`, `014`) & **1 `APPROVED`** (`ODC-2026-017`) & **2 `DRAFT`** (`ODC-2026-015`, `016`): Phục vụ demo trực tiếp luồng thẩm định & thanh toán PayOS/Hybrid Fund.

---

## PHẦN 2. KỊCH BẢN TEST & DEMO STEP-BY-STEP (10 KỊCH BẢN TOÀN DIỆN)

---

### KỊCH BẢN 1: Xác thực, Bảo mật Phiên & Chặn Truy cập Trái phép *(2 phút)*
**Mục tiêu chứng minh:** Hệ thống bảo mật chặt ngay từ cổng vào, phân quyền RBAC nghiêm ngặt, chống tự nâng quyền.

| Bước | Thao tác thực hiện trên giao diện | Dữ liệu đầu vào | Kết quả mong đợi (Pass Criteria) |
|---|---|---|---|
| **1.1** | Mở `http://localhost:5173/login` | — | Trang Login tải nhanh, hiển thị rõ cơ cấu minh bạch **70% / 20% / 10%** và 2 tab *Đăng nhập / Đăng ký*. |
| **1.2** | Nhập sai mật khẩu và bấm **Đăng nhập** | Email: `enterprise@company.vn`<br>Pass: `SaiMatKhau123` | Hiển thị hộp cảnh báo lỗi đỏ rõ ràng: *"Email hoặc mật khẩu không chính xác."* |
| **1.3** | Đăng nhập bằng tài khoản đang bị khóa | Email: `locked@student.uth.edu.vn`<br>Pass: `ChangeMe_LabOdc@2026!` | Hệ thống chặn đăng nhập (HTTP `403`) và báo: *"Tài khoản đã bị khóa."* |
| **1.4** | Chuyển sang tab **Đăng ký** và mở dropdown *Vai trò tham gia* | — | Chỉ hiển thị 3 vai trò công khai: *Doanh nghiệp đối tác*, *Sinh viên (Talent)*, *Mentor hướng dẫn*. **Không cho phép** tự đăng ký `LAB_ADMIN`, `SYSTEM_ADMIN` hay `TALENT_LEADER`. |
| **1.5** | Đăng nhập bằng `enterprise@company.vn`, sau đó gõ trực tiếp URL `/system-admin` lên thanh địa chỉ | URL: `http://localhost:5173/system-admin` | Tự động chặn và điều hướng về trang `/403-forbidden` (*"Không có quyền truy cập"*) kèm nút *Về trang chính*. |

> **Điểm nhấn nói với khách hàng:** Mật khẩu mã hóa `bcryptjs`, phiên JWT tự động gia hạn khi hết hạn 15 phút, đăng xuất thu hồi vĩnh viễn bằng `token_version` (không thể tái sử dụng token cũ) và Refresh Token chỉ dùng 1 lần.

---

### KỊCH BẢN 2: Doanh nghiệp — Hồ sơ KYC, Đề xuất Dự án & Đổi Phạm vi *(3 phút)*
**Tài khoản:** `enterprise@company.vn` / `ChangeMe_LabOdc@2026!`

| Bước | Thao tác thực hiện | Dữ liệu mẫu | Kết quả mong đợi |
|---|---|---|---|
| **2.1** | Vào mục Sidebar **Hồ sơ Doanh nghiệp** (`/enterprise`) | — | Hiển thị thông tin pháp nhân `SGP Tech`, MST `0314567891`, huy hiệu xanh **Đã xác thực (VERIFIED)** và ghi chú xác minh của Lab Admin. |
| **2.2** | *(Tùy chọn test bảo mật KYC)* Giải thích cơ chế chống giả mạo pháp nhân | — | Nếu doanh nghiệp đã `VERIFIED` sửa **Tên công ty / Mã số thuế / Người đại diện**, hệ thống tự động đưa trạng thái về `PENDING_VERIFICATION` yêu cầu Lab thẩm định lại. |
| **2.3** | Vào **Đề xuất & Dự án** (`/enterprise/proposals`) | — | Hiển thị danh sách dự án của DN (`ODC-2026-001`, `ODC-2026-013`, `ODC-2026-017`). |
| **2.4** | Bấm tạo đề xuất mới (điền form) và bấm **Lưu bản nháp** | Tiêu đề: `Cổng Theo dõi Vận tải Container Demo`<br>Ngân sách: `35000000`, Thời lượng: `10` tuần, Quy mô: `2–4` SV, Kỹ năng: `React, NestJS` | Đề xuất mới xuất hiện với trạng thái `DRAFT`. |
| **2.5** | Bấm **Gửi Lab thẩm định** trên bản nháp vừa tạo | — | Trạng thái chuyển sang `SUBMITTED`, tự động đẩy vào hàng đợi của Lab Admin. |
| **2.6** | Chuyển sang tab **Điều chỉnh phạm vi / Hủy dự án** | Chọn dự án đang chạy/đã duyệt, nhập lý do `>= 15 ký tự` | Cho phép gửi yêu cầu thay đổi ngân sách/quy mô hoặc đề nghị hủy dự án lên Lab Admin duyệt (có dấu vết kiểm toán). |

---

### KỊCH BẢN 3: Lab Admin — Thẩm định KYC, Duyệt & Công bố Dự án, Mời Mentor *(3 phút)*
**Tài khoản:** Đăng xuất DN → Đăng nhập `labadmin@labodc.uth.edu.vn`

| Bước | Thao tác thực hiện | Dữ liệu mẫu | Kết quả mong đợi |
|---|---|---|---|
| **3.1** | Tại `/lab-admin`, chuyển sang tab **Xác thực Doanh nghiệp (10)** | Quan sát 2 DN đang chờ duyệt (`GreenAgri AI`, `UrbanSky`) | Có phân trang chuẩn; Lab Admin có thể xác thực `VERIFIED` hoặc từ chối `REJECTED` kèm lý do (nếu DN bị từ chối cập nhật lại hồ sơ, hệ thống tự reset về `PENDING_VERIFICATION`). |
| **3.2** | Chuyển sang tab **Đề xuất & Dự án** | Lọc trạng thái `SUBMITTED` → chọn đề xuất mới tạo ở Kịch bản 2 (hoặc `ODC-2026-013`) | Hiển thị đầy đủ phạm vi, ngân sách, kỹ năng, sản phẩm bàn giao. |
| **3.3** | Thử bấm **Yêu cầu bổ sung** với ghi chú ngắn dưới 15 ký tự | Ghi chú: `Thiếu chi tiết` | Hệ thống chặn validation, yêu cầu ghi chú tối thiểu **15 ký tự** để đảm bảo tính minh bạch. |
| **3.4** | Nhập lý do hợp lệ (`>= 15 ký tự`) và bấm **Phê duyệt (APPROVE)** → tiếp tục bấm **Công bố dự án (PUBLISH)** | Ghi chú: `Đề tài thực tiễn cao, ngân sách phù hợp quy chuẩn LabOdc UTH.` | Trạng thái chuyển `SUBMITTED → APPROVED → PUBLISHED`. Dự án lập tức xuất hiện công khai cho sinh viên ứng tuyển. |
| **3.5** | Chuyển sang tab **Mời Mentor**, chọn dự án vừa công bố và mời `TS. Nguyễn Văn Mentor` | Chọn dự án + Mentor | Lời mời hướng dẫn ở trạng thái `PENDING` xuất hiện ngay trên trang Mentor. |

---

### KỊCH BẢN 4: Sinh viên — Hồ sơ Cá nhân, Upload Cloudinary & Ứng tuyển Dự án *(3 phút)*
**Tài khoản:** Đăng xuất → Đăng nhập `talent@student.uth.edu.vn`

| Bước | Thao tác thực hiện | Dữ liệu mẫu | Kết quả mong đợi |
|---|---|---|---|
| **4.1** | Vào **Hồ sơ sinh viên** (`/talent`) | Kiểm tra MSSV, chuyên ngành, kỹ năng, chứng chỉ, khung upload *Ảnh đại diện* & *Portfolio (PDF/PNG/JPG)* | Tích hợp thật **Cloudinary v2 Private Authenticated Upload** (ký chữ ký upload từ backend, cấp link tải private có thời hạn hết hiệu lực). |
| **4.2** | Vào **Khám phá dự án** (`/talent/projects`) | Gõ từ khóa `khongtontai_xyz` → bấm **Tìm dự án** → bấm **Xem tất cả dự án** | Lọc chính xác; khi bấm *Xem tất cả dự án*, ô nhập từ khóa tự xóa trắng và hiển thị lại đầy đủ danh sách dự án `PUBLISHED` (`ODC-2026-009` → `012`). |
| **4.3** | Chọn 1 dự án `PUBLISHED` (ví dụ `ODC-2026-010`) → bấm **Xem chi tiết** → nhập **Thư giới thiệu (Cover Letter)** và bấm **Nộp đơn ứng tuyển** | Cover Letter: `Em có kinh nghiệm React/NestJS và mong muốn tham gia dự án.` | Tạo đơn thành công (`HTTP 201`), lưu nguyên vẹn `coverLetter` vào PostgreSQL; nếu thử nộp lại lần 2 hệ thống chặn trùng (`HTTP 409`). |
| **4.4** | Vào **Đơn ứng tuyển** (`/talent/applications`) | — | Hiển thị KPI tổng quan + trạng thái từng đơn (có lịch phỏng vấn nếu dự án yêu cầu phỏng vấn, nút *Rút đơn* khi chưa chốt, nút vào Không gian nhóm khi `ACCEPTED`). |

---

### KỊCH BẢN 5: Mentor — Duyệt Ứng viên, Phỏng vấn, Lập Nhóm & Bổ nhiệm Trưởng nhóm *(3 phút)*
**Tài khoản:** Đăng xuất → Đăng nhập `mentor@labodc.uth.edu.vn`

| Bước | Thao tác thực hiện | Dữ liệu mẫu | Kết quả mong đợi |
|---|---|---|---|
| **5.1** | Vào **Lời mời hướng dẫn** (`/mentor/applications?section=invitations`) | Chấp nhận lời mời mới (nếu vừa tạo ở Bước 3.5) | Trạng thái chuyển sang `ACCEPTED`, Mentor được phân công chính thức vào dự án. |
| **5.2** | Vào **Xét duyệt ứng viên** (`/mentor/applications?section=candidates`) | Mở chi tiết 1 ứng viên (ví dụ dự án `ODC-2026-009`) | Hiển thị nổi bật **Thư giới thiệu (Cover Letter)**, link GitHub/Portfolio, MSSV, chứng chỉ. Mentor có thể *Đặt lịch phỏng vấn*, ghi kết quả `PASS`/`FAIL` (hệ thống chặn không cho nhận ứng viên đã `FAIL`), và quyết định `ACCEPTED`/`REJECTED`. |
| **5.3** | Vào **Đội hình & Leader** (`/mentor/teams?section=overview`) | Quan sát nhóm `ODC-2026-001` và `ODC-2026-009` | Hiển thị danh sách thành viên rõ ràng (`Trần Văn Talent Leader`, `Lê Thị Talent`, `Nguyễn Quốc Huy`), quy mô hợp lệ `minTeamSize..maxTeamSize`, nút chọn/đổi **Trưởng nhóm (Leader)**. |
| **5.4** | *(Điểm nhấn kỹ thuật)* Giải thích cơ chế đồng bộ vai trò Leader | — | Khi Mentor bổ nhiệm Leader mới, hệ thống tự đồng bộ `users.role` (`TALENT ↔ TALENT_LEADER`) và `JwtAuthGuard` áp dụng quyền mới **ngay lập tức** mà sinh viên không bị lỗi `403` do token cũ. |

---

### KỊCH BẢN 6: Biểu mẫu Chuẩn Excel/CSV, Giao việc 2 tầng & Row-Level ACL *(3 phút)*
**Tài khoản:** `mentor@labodc.uth.edu.vn` → chuyển sang `talent@student.uth.edu.vn` & `leader@student.uth.edu.vn`

| Bước | Thao tác thực hiện | Dữ liệu mẫu | Kết quả mong đợi |
|---|---|---|---|
| **6.1** | Trên `/mentor/teams?section=tasks`, bấm nút **Tải biểu mẫu Excel/CSV** | — | Trình duyệt tải ngay file `labodc-task-plan-template.csv` (chuẩn UTF-8 BOM mở tiếng Việt không lỗi font trên Excel, đã chống lỗ hổng CSV Formula Injection). |
| **6.2** | Tạo nhanh 1 Task (hoặc import từ file CSV mẫu), giao cho `Lê Thị Talent`, có hạn chót | Tiêu đề: `Kiểm thử API đối soát Demo` | Task xuất hiện với trạng thái `ASSIGNED`, đính kèm phiên bản biểu mẫu chuẩn `TASK-PLAN`. |
| **6.3** | Đăng nhập **Sinh viên thường** (`talent@student.uth.edu.vn`) → vào `/talent/team` | — | **Row-Level ACL:** Sinh viên thường chỉ nhìn thấy task của chính mình / task chung cả nhóm; bấm **Bắt đầu làm** → **Nộp sản phẩm** (kèm link PR & mô tả) → xem Timeline lịch sử trạng thái. |
| **6.4** | Đăng nhập **Trưởng nhóm** (`leader@student.uth.edu.vn`) → vào `/talent/team` | Chuyển đổi bộ lọc *Của tôi & Chưa giao* ↔ *Toàn bộ nhóm* | Trưởng nhóm xem được **toàn bộ công việc của cả nhóm** và có thêm khối **Bàn giao sản phẩm Cột mốc (70/20/10)** cho Doanh nghiệp nghiệm thu. |

---

### KỊCH BẢN 7: Thanh toán PayOS, Ký quỹ Escrow 70/20/10 & Quỹ Lai (Hybrid Fund) *(4 phút)*
**Tài khoản:** `enterprise@company.vn` và `labadmin@labodc.uth.edu.vn`

| Bước | Thao tác thực hiện | Dữ liệu mẫu | Kết quả mong đợi |
|---|---|---|---|
| **7.1** | Đăng nhập **Doanh nghiệp** (`enterprise@company.vn`) → vào **Thanh toán PayOS** (`/finance?tab=payos`) | Chọn dự án `ODC-2026-001` (hoặc `ODC-2026-017`) | Hiển thị danh sách đơn PayOS. Đơn `PENDING_PAYMENT` (`#260011`) có nút thật **"Mở cổng thanh toán PayOS"** (checkout URL/QR) bên cạnh nút giả lập Webhook (chỉ mở trong chế độ `SANDBOX`, bị khóa tuyệt đối trên `PRODUCTION`). |
| **7.2** | Kiểm tra luồng PayOS quay về sau thanh toán | Truy cập `http://localhost:5173/finance/payos-spike?status=return&orderCode=260001` | Giữ nguyên query params tại `/finance?status=return&orderCode=260001` và hiển thị banner xác nhận trạng thái thực từ server (*"Đơn hàng đã được xác nhận PAID thông qua Webhook PayOS hợp lệ."*). |
| **7.3** | Mở tab **Nghiệm thu 70/20/10** (`/finance?tab=escrow`), chọn `ODC-2026-017` | — | **Phân quyền sạch:** Doanh nghiệp chỉ thấy nút đúng thẩm quyền (*Thanh toán PayOS cho cột mốc này*, *Nghiệm thu & Chia 70/20/10*, *Yêu cầu sửa*, *Xem biên lai tài chính*); **ẩn hoàn toàn** các nút nội bộ của Lab/Team. |
| **7.4** | Đăng nhập **Lab Admin** (`labadmin@labodc.uth.edu.vn`) → vào `/finance?tab=escrow`, chọn `ODC-2026-017` | Quan sát cột mốc đang `PLANNED` | Xuất hiện nút **Tạm ứng Quỹ Lab (Hybrid)** cho phép Lab ứng trước khi DN chậm thanh toán (ghi nhận cờ `isLatePayment = true`, hạch toán cân bằng sổ cái `invariantHold = true`, chặn DN hoàn tiền lấy tiền tạm ứng của Lab, và chỉ Lab Admin mới được xác nhận **Thu hồi tạm ứng** khi DN thanh toán bù). |
| **7.5** | Chọn `ODC-2026-001` trên `/finance?tab=escrow` | Quan sát Sổ cái bất biến (Ledger) | Hiển thị rõ 2 đợt 30.000.000 VNĐ tách chính xác: **70% Team (21.000.000 VNĐ)** · **20% Mentor (6.000.000 VNĐ)** · **10% Quỹ Lab (3.000.000 VNĐ)** — tổng cân bằng 100%, không lệch 1 VNĐ. |

---

### KỊCH BẢN 8: Phân bổ Quỹ 70% Nội bộ Nhóm → Mentor Duyệt → Chi trả Ngân hàng *(3 phút)*
**Tài khoản:** `leader@student.uth.edu.vn` → `mentor@labodc.uth.edu.vn` → `labadmin@labodc.uth.edu.vn`

| Bước | Thao tác thực hiện | Dữ liệu mẫu | Kết quả mong đợi |
|---|---|---|---|
| **8.1** | Đăng nhập **Trưởng nhóm** (`leader@student.uth.edu.vn`) → bấm Sidebar **Phân bổ Quỹ 70%** (`/talent/reports?section=contributions`) | Kiểm tra danh sách thành viên thật (`Trần Văn Talent Leader`, `Lê Thị Talent`, `Nguyễn Quốc Huy`) | Form nhập tỷ lệ % cho từng thành viên thật, bắt buộc tổng = `100.00%`, kèm giải trình đóng góp gửi lên Mentor xác nhận. |
| **8.2** | Đăng nhập **Mentor** (`mentor@labodc.uth.edu.vn`) → vào **Đóng góp & Quỹ 70%** (`/mentor/reports?section=contributions`) | Xem bảng đề xuất của Leader | Mentor có thể **Phê duyệt** hoặc **Yêu cầu chỉnh sửa** kèm ghi chú. |
| **8.3** | Đăng nhập **Lab Admin** (`labadmin@labodc.uth.edu.vn`) → bấm Sidebar **Giải ngân & Biên lai** (`/finance?tab=payout`) | Chọn dự án `ODC-2026-001` (hoặc `ODC-2026-005`) | Mở thẳng khối **Phân bổ quỹ 70% & chi trả thành viên** (tự động nạp thành viên thật + tỷ lệ đã được Mentor duyệt, chống chia cho người ngoài nhóm), thực thi lệnh chuyển khoản ngân hàng và bấm **Xem biên lai tài chính** hiển thị đầy đủ chứng từ. |

---

### KỊCH BẢN 9: Báo cáo Tiến độ, Đánh giá Sinh viên, Đóng Dự án & Minh bạch Quỹ Lab 10% *(3 phút)*
**Tài khoản:** `labadmin@labodc.uth.edu.vn` → `enterprise@company.vn` → `talent@student.uth.edu.vn`

| Bước | Thao tác thực hiện | Dữ liệu mẫu | Kết quả mong đợi |
|---|---|---|---|
| **9.1** | Đăng nhập **Lab Admin** → vào `/lab-admin/reports` | Kiểm tra cả 3 tab: *Báo cáo tiến độ*, *Đánh giá sinh viên*, *Ghi nhận đóng góp* | Hiển thị **họ tên thật** của tất cả sinh viên (`Cao Yến Nhi`, `Ngô Bảo Trâm`, `Trần Gia Khang`, `Lê Thị Talent`, `Bùi Mạnh Tiến`...). Báo cáo do Mentor lập bắt buộc qua Lab Admin duyệt (hệ thống chặn Mentor tự duyệt báo cáo của mình). |
| **9.2** | Đăng nhập **Doanh nghiệp** (`enterprise@company.vn`) → vào **Báo cáo tiến độ** (`/enterprise/reports?section=reports`) | Mở chi tiết báo cáo tháng `2026-11-01 → 2026-11-30` → bấm **Xem lịch sử** | Hiển thị mượt mà nội dung báo cáo đã duyệt, khung **Tệp đính kèm** tải HTTP `200`, bấm **Xem lịch sử** hiển thị đầy đủ lịch sử duyệt (HTTP `200`, 0 lỗi 403). |
| **9.3** | Đăng nhập **Sinh viên** (`talent@student.uth.edu.vn`) → vào **Đánh giá từ Mentor** (`/talent/reports?section=evaluations`) | Mở rộng thẻ đánh giá kỳ `2026-11-01 → 2026-11-30` | Hiển thị rubric đánh giá, trạng thái **Xác nhận phiếu đánh giá** và nút **Gửi / Cập nhật phản hồi** gửi trực tiếp về Mentor. |
| **9.4** | Đăng nhập **Lab Admin** → vào `/finance?tab=closure` → bấm **Xem báo cáo Quỹ Lab 10%** | — | Hiển thị tổng Quỹ Lab 10% thu được, tổng giải ngân 70/20/10, tình trạng tranh chấp, tỷ lệ hài lòng doanh nghiệp (`4.75/5.0`, 100% sẵn sàng tài trợ tiếp) và trạng thái **Bất biến sổ cái = Hợp lệ**. |

---

### KỊCH BẢN 10: Quản trị Hệ thống & Trải nghiệm Mobile Responsive *(2 phút)*
**Tài khoản:** `sysadmin@labodc.uth.edu.vn` và `enterprise@company.vn`

| Bước | Thao tác thực hiện | Dữ liệu mẫu | Kết quả mong đợi |
|---|---|---|---|
| **10.1** | Đăng nhập **System Admin** → xem `/system-admin?tab=overview` | — | KPI tổng quan + Nhật ký bảo mật & xác thực (phân trang đầy đủ). |
| **10.2** | Chuyển sang tab **Quản trị Hệ thống** (`?tab=governance`) | Lọc danh sách `46 tài khoản` theo vai trò `MENTOR`; xem bảng **Quản trị Biểu mẫu chuẩn Excel/CSV** | Lọc/phân trang tức thì; quản trị biểu mẫu lưu thật trên PostgreSQL (`TASK-PLAN`, `MILESTONE-PLAN`, `MONTHLY-REPORT`), hỗ trợ tải CSV, lưu trữ/kích hoạt và thêm biểu mẫu mới. |
| **10.3** | Mở DevTools (`F12`) → chuyển sang chế độ **Mobile `390×844` (iPhone 14)** (test trên tài khoản Doanh nghiệp có 8 mục menu) | — | Thanh điều hướng dưới đáy hiển thị dạng **pill trượt ngang 1 hàng gọn gàng**, không cắt chữ, không rớt dòng và không tràn ngang màn hình. |

---

## PHẦN 3. PHỤ LỤC HỖ TRỢ BUỔI DEMO

### 3.1. Bộ câu hỏi khách hàng thường đặt ra & Cách trả lời nhanh
1. **Hỏi:** *Nếu doanh nghiệp trả tiền chậm thì sinh viên và mentor có bị chậm phụ cấp không?*
   - **Đáp:** Không. LabOdc có cơ chế **Quỹ Lai (Hybrid Fund Support)** cho phép Lab Admin đánh dấu trễ hạn và tạm ứng trước cho nhóm, đồng thời khóa chặt không cho doanh nghiệp hoàn tiền trên khoản tạm ứng và tự động đối soát thu hồi khi doanh nghiệp thanh toán bù.
2. **Hỏi:** *Làm sao đảm bảo chia 70/20/10 không bị sai lệch 1–2 đồng khi số tiền chia lẻ (ví dụ 10.000.003 VNĐ)?*
   - **Đáp:** Hệ thống tính bằng số nguyên VNĐ (`Math.floor`), phần dư làm tròn `0..2 VNĐ` được ghi minh bạch vào `remainderAbsorbedByLab` để tổng `70% + 20% + 10%` luôn bằng **chính xác 100%** mệnh giá cột mốc.
3. **Hỏi:** *Khi lên môi trường thật có tích hợp thanh toán PayOS thật và lưu file thật không?*
   - **Đáp:** Có. PayOS đã chuẩn hóa chữ ký Webhook v2 HMAC-SHA256 (`timingSafeEqual`), tự động nạp Escrow khi nhận webhook `PAID`, khóa toàn bộ nút giả lập khi `PAYMENT_MODE=PRODUCTION`. Lưu trữ file dùng **Cloudinary v2 Private Authenticated Storage** với link tải ngắn hạn có chữ ký.

### 3.2. Khôi phục dữ liệu sạch sau buổi Demo (nếu đã thao tác tạo dữ liệu thử)
```bash
# Linux / macOS
./scripts/restore-db.sh backups/labodc_production_ready_20261215.sql

# Hoặc chạy lại seeder từ DB sạch
node scripts/seed-production-demo.mjs
```
