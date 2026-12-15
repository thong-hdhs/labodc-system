# Tài Liệu Hướng Dẫn Sử Dụng & Triển Khai VPS — Hệ Thống LabOdc (UTH)

> **Hệ thống:** LabOdc — Nền tảng Quản lý Kết nối Doanh nghiệp với Sinh viên ĐH Giao thông Vận tải TP.HCM (UTH) trong Dự án Thực tế  
> **Phiên bản:** 1.0.0 (Production Ready)  
> **Kiến trúc:** React + TypeScript (Nginx) · NestJS REST API (TypeORM) · PostgreSQL 16 · PayOS · Cloudinary · Docker Compose

---

## Mục Lục

1. [Tổng quan hệ thống & Kiến trúc vận hành](#1-tổng-quan-hệ-thống--kiến-trúc-vận-hành)
2. [Phân quyền 6 vai trò & Tài khoản dữ liệu mẫu](#2-phân-quyền-6-vai-trò--tài-khoản-dữ-liệu-mẫu)
3. [Hướng dẫn sử dụng chi tiết theo từng vai trò](#3-hướng-dẫn-sử-dụng-chi-tiết-theo-từng-vai-trò)
   - [3.1. Đăng nhập & Đăng ký tài khoản](#31-đăng-nhập--đăng-ký-tài-khoản)
   - [3.2. Vai trò Doanh nghiệp (Enterprise)](#32-vai-trò-doanh-nghiệp-enterprise)
   - [3.3. Vai trò Quản trị Lab (Lab Admin)](#33-vai-trò-quản-trị-lab-lab-admin)
   - [3.4. Vai trò Giảng viên hướng dẫn (Mentor)](#34-vai-trò-giảng-viên-hướng-dẫn-mentor)
   - [3.5. Vai trò Sinh viên & Trưởng nhóm (Talent / Talent Leader)](#35-vai-trò-sinh-viên--trưởng-nhóm-talent--talent-leader)
   - [3.6. Vai trò Quản trị Hệ thống (System Admin)](#36-vai-trò-quản-trị-hệ-thống-system-admin)
4. [Hướng dẫn triển khai lên VPS Production (Ubuntu/Debian)](#4-hướng-dẫn-triển-khai-lên-vps-production-ubuntudebian)
5. [Hướng dẫn Sao lưu (Backup) & Khôi phục (Restore) CSDL](#5-hướng-dẫn-sao-lưu-backup--khôi-phục-restore-csdl)
6. [Checklist kiểm tra Go-Live & Xử lý sự cố thường gặp](#6-checklist-kiểm-tra-go-live--xử-lý-sự-cố-thường-gặp)

---

## 1. Tổng quan hệ thống & Kiến trúc vận hành

LabOdc là hệ thống quản lý vận hành dự án thực tế theo mô hình **Lab-based ODC (Offshore Development Center)** tại Đại học Giao thông Vận tải TP.HCM (UTH), đảm bảo sự minh bạch từ khâu xác thực doanh nghiệp, thẩm định đề xuất, tuyển chọn sinh viên, giao việc theo mẫu chuẩn, đến ký quỹ (Escrow) và phân bổ tài chính cố định theo tỷ lệ **70% Nhóm Sinh viên / 20% Mentor Hướng dẫn / 10% Quỹ Vận hành Lab**.

### Kiến trúc triển khai trên VPS

```text
Người dùng (Web / Mobile)
        │
        ▼ (HTTPS 443 / HTTP 80)
┌──────────────────────────────┐
│  Container: labodc-web       │  Nginx 1.27 Alpine (SPA React Build)
│  - Serve tĩnh giao diện Web  │  + Reverse Proxy /api/* -> api:3000
└──────────────┬───────────────┘
               │ (Docker internal network)
               ▼
┌──────────────────────────────┐
│  Container: labodc-api       │  Node 20 Alpine + NestJS 10 + TypeORM
│  - REST API /api/v1/*        │  + JWT Auth + RBAC + PayOS HMAC
│  - Health: /api/v1/health    │  + Cloudinary Signed Upload
└──────────────┬───────────────┘
               │ (Docker internal network — KHÔNG mở cổng ra Internet)
               ▼
┌──────────────────────────────┐
│  Container: labodc-postgres  │  PostgreSQL 16 Alpine
│  - Volume: labodc_pgdata     │  38 bảng chuẩn hóa + Audit Trail
└──────────────────────────────┘
```

### Luồng nghiệp vụ khép kín (End-to-End Lifecycle)

1. **Xác thực Doanh nghiệp (KYC):** Doanh nghiệp khai báo hồ sơ pháp lý (MST, người đại diện) → Lab Admin thẩm định (`VERIFIED`).
2. **Đề xuất & Thẩm định Dự án:** Doanh nghiệp tạo đề xuất (`DRAFT` → `SUBMITTED`) → Lab Admin duyệt (`APPROVED`) và công bố mở tuyển (`PUBLISHED`) → Mời Mentor hướng dẫn.
3. **Tuyển chọn & Thành lập Nhóm:** Sinh viên hoàn thiện hồ sơ UTH → Khám phá và nộp đơn ứng tuyển → Mentor phỏng vấn (nếu dự án yêu cầu) và duyệt nhận (`ACCEPTED`) → Mentor thành lập nhóm và chỉ định Trưởng nhóm (`TALENT_LEADER`).
4. **Triển khai & Giám sát:** Lab Admin đóng tuyển và chuyển dự án sang `IN_PROGRESS` → Mentor giao công việc theo mẫu chuẩn (`TASK-PLAN`) → Sinh viên nhận việc (`Start`) và nộp bài (`Submit`) → Mentor duyệt (`APPROVE`) → Nộp báo cáo tiến độ tháng/giai đoạn & Đánh giá sinh viên.
5. **Tài chính Ký quỹ (Escrow) & Phân bổ 70/20/10:** Doanh nghiệp tạo lệnh thanh toán PayOS / xác nhận ký quỹ cột mốc → Nhóm nộp bàn giao cột mốc → Doanh nghiệp nghiệm thu (`accept-and-split`) → Sổ cái tự động tách **70% Team / 20% Mentor / 10% Lab** (phần dư làm tròn cộng về Quỹ Lab đảm bảo bất biến kế toán `Total = 70 + 20 + 10`) → Chia 70% cho từng sinh viên theo % đóng góp → Lab Admin thực thi giải ngân & xuất Biên lai điện tử → Lập Hồ sơ đóng dự án (`Closure Dossier`).

---

## 2. Phân quyền 6 vai trò & Tài khoản dữ liệu mẫu

### Ma trận phân quyền màn hình

| Vai trò (`UserRole`) | Đường dẫn được phép truy cập |
| :--- | :--- |
| **SYSTEM_ADMIN** | `/system-admin`, `/lab-admin`, `/finance/payos-spike` |
| **LAB_ADMIN** | `/lab-admin`, `/lab-admin/reports`, `/finance/payos-spike` |
| **ENTERPRISE** | `/enterprise`, `/enterprise/proposals`, `/finance/payos-spike` |
| **MENTOR** | `/mentor/applications`, `/mentor/teams`, `/mentor/reports` |
| **TALENT_LEADER** | `/talent`, `/talent/projects`, `/talent/applications`, `/talent/team`, `/talent/reports` |
| **TALENT** | `/talent`, `/talent/projects`, `/talent/applications`, `/talent/team`, `/talent/reports` |

> Mọi truy cập trái phân quyền đều bị hệ thống tự động chặn và chuyển hướng sang trang `/403-forbidden`.

### Danh sách tài khoản tiêu biểu trong file backup dữ liệu mẫu (Tổng 46 tài khoản, 10 Doanh nghiệp, 8 Mentor, 25 Sinh viên, 16 Dự án, 305 triệu VNĐ Escrow)

> **Mật khẩu mặc định chung (chỉ dùng cho môi trường thử nghiệm — BẮT BUỘC đổi sau khi deploy thật):** `ChangeMe_LabOdc@2026!`

| Vai trò | Email đăng nhập | Tên hiển thị / Ghi chú |
| :--- | :--- | :--- |
| **System Admin** | `sysadmin@labodc.uth.edu.vn` | UTH System Administrator |
| **Lab Admin** | `labadmin@labodc.uth.edu.vn` | Lab ODC Administrator |
| **Enterprise (Verified)** | `enterprise@company.vn` | SGP Tech — có dự án `SmartPort UTH` (COMPLETED) & `AI Bãi đỗ xe` (SUBMITTED) |
| **Enterprise (Verified)** | `enterprise2@company.vn` | VietITS — có dự án `Bus Điện` (IN_PROGRESS) & `Bảo dưỡng xe` (PUBLISHED) |
| **Enterprise (Verified)** | `partner.fintech@benthanhcorp.vn` | BenThanh FinTech — có dự án `Đối soát hóa đơn` (PUBLISHED) & `Cold Chain` (DRAFT) |
| **Enterprise (Pending)** | `partner.pending@greenagri.vn` | GreenAgri AI — đang chờ Lab Admin duyệt KYC |
| **Mentor** | `mentor@labodc.uth.edu.vn` | TS. Nguyễn Văn Mentor (hướng dẫn Dự án 1 & 3) |
| **Mentor** | `mentor.tran@labodc.uth.edu.vn` | ThS. Trần Minh Hoàng (hướng dẫn Dự án 2) |
| **Mentor** | `mentor.pham@labodc.uth.edu.vn` | ThS. Phạm Thu Hà (đang có lời mời hướng dẫn Dự án 4) |
| **Talent Leader** | `leader@student.uth.edu.vn` | Trần Văn Tuấn — Trưởng nhóm SmartPort UTH (MSSV `2251120101`) |
| **Talent** | `talent@student.uth.edu.vn` | Lê Thị Minh Anh — Thành viên SmartPort UTH (MSSV `2251120102`) |
| **Talent** | `sv.nguyenhuy@student.uth.edu.vn` | Nguyễn Quốc Huy (MSSV `2251120103`) |
| **Talent** | `sv.phamlinh@student.uth.edu.vn` | Phạm Ngọc Linh (MSSV `2251120104`) |
| **Talent Leader** | `sv.vohoang@student.uth.edu.vn` | Võ Hoàng Nam — Trưởng nhóm Bus Điện (MSSV `2251120105`) |
| **Talent** | `sv.doanthao@student.uth.edu.vn` | Đoàn Phương Thảo (MSSV `2251120106`) |
| **Locked Account** | `locked@student.uth.edu.vn` | Tài khoản bị khóa (dùng kiểm thử chặn đăng nhập) |

---

## 3. Hướng dẫn sử dụng chi tiết theo từng vai trò

### 3.1. Đăng nhập & Đăng ký tài khoản

1. Truy cập địa chỉ trang web (ví dụ `https://labodc.uth.edu.vn` hoặc `http://localhost:5173`).
2. **Đăng nhập:** Chọn tab **Đăng nhập**, nhập Email và Mật khẩu, nhấn **Đăng nhập**. Hệ thống tự động đưa bạn về bảng điều khiển tương ứng với vai trò.
3. **Đăng ký mới:** Chọn tab **Đăng ký**, nhập Họ tên, chọn Vai trò tham gia (Doanh nghiệp đối tác / Sinh viên / Trưởng nhóm / Mentor), nhập Email và Mật khẩu (tối thiểu 8 ký tự), nhấn **Đăng ký & Bắt đầu**.
   - *Lưu ý bảo mật:* Vai trò `LAB_ADMIN` và `SYSTEM_ADMIN` không cho phép tự đăng ký công khai, chỉ được cấp phát bởi System Admin.

---

### 3.2. Vai trò Doanh nghiệp (Enterprise)

1. **Khai báo & Cập nhật Hồ sơ Pháp lý (`/enterprise`):**
   - Điền đầy đủ: Tên pháp nhân, Mã số thuế, Ngành nghề, Địa chỉ trụ sở, Website, Người đại diện, Email và SĐT liên hệ.
   - Sau khi gửi, trạng thái là `PENDING`. Doanh nghiệp chỉ có thể nộp đề xuất dự án sau khi Lab Admin xác thực sang `VERIFIED`.
2. **Tạo & Quản lý Đề xuất Dự án (`/enterprise/proposals`):**
   - Điền tiêu đề, tóm tắt, mô tả kỹ thuật, sản phẩm bàn giao, kỹ năng yêu cầu, quy mô nhóm (`minTeamSize` – `maxTeamSize`), thời lượng (tuần), ngân sách (VNĐ) và tùy chọn **Yêu cầu phỏng vấn ứng viên**.
   - Nhấn **Lưu bản nháp** (`DRAFT`) hoặc **Gửi Lab thẩm định** (`SUBMITTED`).
   - Khi dự án đang chạy, có thể gửi **Yêu cầu thay đổi phạm vi / Hủy dự án** (`Change Request`) để Lab Admin xét duyệt.
3. **Thanh toán Ký quỹ PayOS & Nghiệm thu 70/20/10 (`/finance/payos-spike`):**
   - **Tạo lệnh thanh toán PayOS:** Chọn dự án, nhập tên đợt tạm ứng và số tiền → Hệ thống tạo đơn thanh toán PayOS kèm chữ ký bảo mật HMAC-SHA256.
   - **Quản lý Cột mốc (Milestones):** Tạo cột mốc nghiệm thu, đồng bộ/xác nhận tiền ký quỹ vào sổ cái.
   - **Nghiệm thu & Giải ngân:** Khi nhóm sinh viên nộp gói bàn giao (`DELIVERABLE_SUBMITTED`), Doanh nghiệp kiểm tra đường dẫn bàn giao và nhấn **Nghiệm thu & Tách quỹ 70/20/10** (hoặc yêu cầu chỉnh sửa nếu chưa đạt).
   - **Biên lai & Đóng dự án:** Xem biên lai tài chính điện tử từng cột mốc và lập **Hồ sơ đóng dự án** (đánh giá mức độ hài lòng 1–5 sao, nhận xét tổng kết).

---

### 3.3. Vai trò Quản trị Lab (Lab Admin)

1. **Xác thực Doanh nghiệp KYC (`/lab-admin` → tab Xác thực Doanh nghiệp):**
   - Xem danh sách doanh nghiệp đang chờ xác thực (`PENDING`), kiểm tra mã số thuế và thông tin liên hệ.
   - Nhập ghi chú thẩm định và chọn **Xác thực (VERIFIED)** hoặc **Từ chối (REJECTED)**.
2. **Thẩm định & Điều phối Dự án (`/lab-admin` → tab Đề xuất & Dự án):**
   - Lọc theo trạng thái (`SUBMITTED`, `APPROVED`, `PUBLISHED`, `IN_PROGRESS`, `COMPLETED`).
   - Với đề xuất `SUBMITTED`: chọn **Phê duyệt**, **Yêu cầu bổ sung thông tin** (kèm lý do) hoặc **Từ chối**.
   - Với dự án `APPROVED`: đặt hạn chót nhận hồ sơ và nhấn **Công bố mở tuyển (`PUBLISH`)**, sau đó **Mời Mentor hướng dẫn**.
   - Khi Mentor đã lập nhóm đủ thành viên: nhấn **Đóng tuyển (`CLOSE_RECRUITMENT`)** và **Bắt đầu triển khai (`START_PROGRESS`)**.
   - Duyệt/Từ chối các **Yêu cầu thay đổi phạm vi (`Change Requests`)** của Doanh nghiệp.
3. **Giám sát Báo cáo & Đánh giá (`/lab-admin/reports`):**
   - Theo dõi toàn bộ báo cáo tiến độ từ các dự án, đánh giá sinh viên của Mentor và lịch sử phê duyệt.
4. **Điều hành Tài chính & Minh bạch Quỹ Lab (`/finance/payos-spike`):**
   - Đối soát số dư ký quỹ, xác nhận chuyển khoản thủ công nếu cần, **Thực thi lệnh giải ngân ngân hàng (`Execute Payouts`)**, xử lý **Khiếu nại tài chính (`Disputes`)** và xem **Báo cáo Minh bạch Quỹ Lab 10%**.

---

### 3.4. Vai trò Giảng viên hướng dẫn (Mentor)

1. **Lời mời Hướng dẫn & Duyệt Ứng viên (`/mentor/applications`):**
   - Xem danh sách **Lời mời hướng dẫn** từ Lab Admin → nhấn **Chấp nhận** hoặc **Từ chối**.
   - Xem danh sách **Sinh viên ứng tuyển** vào các dự án mình phụ trách:
     - Nhấn **Bắt đầu xét duyệt** (`UNDER_REVIEW`).
     - Nếu dự án yêu cầu phỏng vấn: cập nhật kết quả phỏng vấn (`PASS` / `FAIL`) kèm ghi chú nội bộ.
     - Chốt quyết định **Chấp nhận (`ACCEPTED`)** hoặc **Từ chối (`REJECTED`)**.
2. **Thành lập Nhóm & Quản lý Công việc (`/mentor/teams`):**
   - Chọn các ứng viên đã `ACCEPTED` để **Thành lập nhóm dự án** và **Chỉ định Trưởng nhóm (`Talent Leader`)**.
   - **Tạo & Giao công việc:** Tạo Task theo mẫu chuẩn (`TASK-PLAN`), thiết lập hạn chót, giao cho cá nhân hoặc cả nhóm.
   - **Duyệt bài nộp:** Khi sinh viên nộp bài (`SUBMITTED`), Mentor xem nội dung bàn giao và chọn **Phê duyệt (`APPROVE`)** hoặc **Yêu cầu làm lại (`REQUEST_CHANGES`)**.
3. **Báo cáo, Đánh giá & Phân bổ Quỹ Nhóm (`/mentor/reports`):**
   - Chọn dự án đang hướng dẫn từ danh sách.
   - Xem và phê duyệt báo cáo tiến độ do Trưởng nhóm nộp, hoặc tự tạo báo cáo giai đoạn gửi Lab Admin.
   - Tạo **Đánh giá sinh viên** theo từng tiêu chí và nhấn **Chốt đánh giá (`EVALUATION_FINAL`)** để sinh viên xem và phản hồi.
   - Ghi nhận đóng góp thành viên và phê duyệt đề xuất phân bổ tỷ lệ thưởng 70% trong nhóm.

---

### 3.5. Vai trò Sinh viên & Trưởng nhóm (Talent / Talent Leader)

1. **Hồ sơ Sinh viên UTH (`/talent`):**
   - Cập nhật MSSV, Họ tên, Khoa/Viện, Chuyên ngành, Khóa học, Giới thiệu bản thân, Kỹ năng chuyên môn và Chứng chỉ.
2. **Khám phá & Ứng tuyển Dự án (`/talent/projects` & `/talent/applications`):**
   - Lọc và xem chi tiết các dự án đang mở tuyển (`PUBLISHED`), ngân sách, kỹ năng yêu cầu và yêu cầu phỏng vấn.
   - Nhập thư giới thiệu (Cover Letter) và nhấn **Ứng tuyển ngay**.
   - Theo dõi trạng thái đơn ứng tuyển tại `/talent/applications` (có thể rút đơn khi chưa chốt).
3. **Làm việc Nhóm & Nộp bài (`/talent/team`):**
   - Xem danh sách thành viên nhóm và công việc được giao.
   - Nhấn **Bắt đầu thực hiện (`Start`)** để chuyển task sang `IN_PROGRESS`, sau đó điền nội dung bàn giao (link PR, tài liệu, ghi chú) và nhấn **Nộp bài (`Submit`)**.
   - *Riêng Trưởng nhóm (`TALENT_LEADER`):* Có thêm quyền phân công lại công việc trong nhóm và nộp báo cáo tiến độ đại diện nhóm.
4. **Báo cáo & Nhận Đánh giá (`/talent/reports`):**
   - Xem các đánh giá đã chốt từ Mentor, nhấn **Xác nhận đã nhận** và gửi **Phản hồi** lại cho Mentor.
   - Trưởng nhóm tạo/nộp báo cáo tiến độ tháng và gửi đề xuất phân bổ tỷ lệ phần trăm quỹ 70% của nhóm.

---

### 3.6. Vai trò Quản trị Hệ thống (System Admin)

Truy cập `/system-admin` với 3 khu vực quản trị tập trung:

1. **Tab 1 — Tổng quan & Nhật ký bảo mật:**
   - Giám sát trạng thái hạ tầng thời gian thực (`API UP`, chế độ `PayOS`), số lượng doanh nghiệp KYC, dự án đang mở tuyển, tổng giá trị giao dịch PayOS.
   - Tra cứu **Nhật ký bảo mật & xác thực (`Auth Audit Logs`)** theo thời gian thực.
2. **Tab 2 — Quản lý Tài khoản & Cấu hình:**
   - Tìm kiếm toàn bộ tài khoản người dùng, thực hiện **Khóa / Mở khóa tài khoản** hoặc **Điều chỉnh vai trò**.
   - Kiểm tra chính sách phân bổ `70/20/10%`, tổng ký quỹ và tính cân bằng sổ cái `100%`.
3. **Tab 3 — Kiểm định & Bàn giao vận hành:**
   - Kiểm tra tình trạng `Liveness`, `Readiness`, hồ sơ kiểm định bàn giao và cấu hình vận hành hệ thống.

---

## 4. Hướng dẫn triển khai lên VPS Production (Ubuntu/Debian)

### Bước 1: Yêu cầu cấu hình VPS tối thiểu

- **Hệ điều hành:** Ubuntu 22.04 LTS / 24.04 LTS hoặc Debian 12
- **Cấu hình tối thiểu:** 2 vCPU, 2 GB RAM (khuyến nghị 4 GB RAM), 25 GB SSD
- **Cổng mạng cần mở (UFW/Firewall):** `22` (SSH), `80` (HTTP), `443` (HTTPS). *Tuyệt đối KHÔNG mở cổng `5432`/`5433` ra ngoài Internet.*

### Bước 2: Cài đặt Docker Engine & Docker Compose trên VPS

```bash
sudo apt update && sudo apt install -y ca-certificates curl git ufw
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER
# Đăng xuất SSH và đăng nhập lại để áp dụng nhóm docker
docker --version && docker compose version
```

### Bước 3: Cấu hình tường lửa cơ bản

```bash
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

### Bước 4: Tải mã nguồn & Tạo file môi trường `.env`

```bash
sudo mkdir -p /opt/labodc && sudo chown $USER:$USER /opt/labodc
cd /opt/labodc
# Clone repo hoặc upload mã nguồn lên /opt/labodc
cp .env.production.example .env
```

Sinh các khóa bảo mật ngẫu nhiên và cập nhật vào `.env`:

```bash
openssl rand -hex 32   # Dán vào JWT_ACCESS_SECRET
openssl rand -hex 32   # Dán vào JWT_REFRESH_SECRET
openssl rand -base64 24 # Dán vào POSTGRES_PASSWORD
```

Mở `.env` (`nano .env`) và kiểm tra kỹ các biến quan trọng:

| Biến môi trường | Giá trị khuyến nghị trên VPS thật |
| :--- | :--- |
| `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_DB` | Tài khoản & mật khẩu mạnh (tối thiểu 24 ký tự) |
| `DB_SYNCHRONIZE` | `false` nếu restore từ file backup; chỉ đặt `true` lần đầu nếu khởi tạo từ DB trắng |
| `CORS_ORIGINS` | Tên miền chính thức, ví dụ: `https://labodc.uth.edu.vn` |
| `SWAGGER_ENABLED` | `false` (tắt tài liệu Swagger công khai trên production để tăng bảo mật) |
| `SEED_DEFAULT_USERS` | `false` khi đã restore dữ liệu backup |
| `PAYMENT_MODE` | `PRODUCTION` (hoặc `SANDBOX` nếu đang giai đoạn chạy thử nghiệm) |
| `PAYOS_CHECKSUM_KEY` | Khóa Checksum thật lấy từ cổng đối tác PayOS |
| `VITE_API_ORIGIN` | `same-origin` (để Nginx proxy `/api/` cùng domain, tránh lỗi CORS) |

### Bước 5: Khởi chạy toàn bộ hệ thống Production

```bash
cd /opt/labodc
docker compose -f docker-compose.prod.yml up -d --build
```

Kiểm tra trạng thái các container (cả 3 phải ở trạng thái `Up` / `healthy`):

```bash
docker compose -f docker-compose.prod.yml ps
curl -s http://127.0.0.1/api/v1/health
```

### Bước 6: Bật HTTPS / SSL miễn phí (Khuyến nghị bắt buộc)

Bạn có thể cấu hình một trong hai cách:
- **Cách 1 (Khuyến nghị nhanh nhất):** Trỏ tên miền qua **Cloudflare Proxy** (SSL mode: Full) hoặc chạy **Nginx/Caddy trên host** lắng nghe cổng `80/443` với Let's Encrypt Certbot và chuyển tiếp vào container `web` (đổi `WEB_HTTP_PORT=8080` trong `.env` rồi proxy `127.0.0.1:8080`).
- **Cách 2 (Nginx + Certbot trên Ubuntu):**
  ```bash
  sudo apt install -y nginx certbot python3-certbot-nginx
  # Đổi WEB_HTTP_PORT=8080 trong .env và chạy lại docker compose -f docker-compose.prod.yml up -d
  # Tạo cấu hình /etc/nginx/sites-available/labodc proxy_pass http://127.0.0.1:8080;
  sudo certbot --nginx -d labodc.uth.edu.vn
  ```

---

## 5. Hướng dẫn Sao lưu (Backup) & Khôi phục (Restore) CSDL

### Các file backup sẵn sàng triển khai trong gói bàn giao

Thư mục `backups/` đã chứa sẵn bộ sao lưu sạch (đã kiểm chứng khôi phục thành công 100%):

- `backups/labodc_production_ready_20261215.dump` — Định dạng nén chuẩn PostgreSQL Custom Format (khuyên dùng cho VPS).
- `backups/labodc_production_ready_20261215.sql` — Định dạng SQL thuần (`--clean --if-exists --no-owner`).
- `backups/SHA256SUMS.txt` — Mã băm kiểm tra toàn vẹn file sau khi upload lên VPS.

### Kiểm tra toàn vẹn file trên VPS trước khi khôi phục

```bash
cd /opt/labodc/backups
sha256sum -c SHA256SUMS.txt
```

### Khôi phục (Restore) dữ liệu lên VPS

```bash
cd /opt/labodc
chmod +x scripts/backup-db.sh scripts/restore-db.sh

# Khôi phục từ file .dump (khuyến nghị):
POSTGRES_USER=labodc_prod POSTGRES_DB=labodc_prod_db \
  ./scripts/restore-db.sh backups/labodc_production_ready_20261215.dump

# Hoặc khôi phục từ file .sql:
POSTGRES_USER=labodc_prod POSTGRES_DB=labodc_prod_db \
  ./scripts/restore-db.sh backups/labodc_production_ready_20261215.sql

# Khởi động lại API sau khi khôi phục:
docker compose -f docker-compose.prod.yml restart api
```

### Thiết lập sao lưu tự động hàng ngày bằng Cronjob trên VPS

```bash
crontab -e
```

Thêm dòng sau để tự động sao lưu vào **02:00 sáng mỗi ngày** và tự động xóa bản cũ quá 14 ngày:

```cron
0 2 * * * cd /opt/labodc && POSTGRES_USER=labodc_prod POSTGRES_DB=labodc_prod_db ./scripts/backup-db.sh >> /var/log/labodc-backup.log 2>&1
```

---

## 6. Checklist kiểm tra Go-Live & Xử lý sự cố thường gặp

### Checklist bắt buộc trước khi mở cho người dùng thật

- [ ] Đã đổi toàn bộ mật khẩu mặc định (`POSTGRES_PASSWORD`, `INITIAL_SYSADMIN_PASSWORD`) và mật khẩu các tài khoản quản trị.
- [ ] Đã sinh mới `JWT_ACCESS_SECRET` và `JWT_REFRESH_SECRET` bằng `openssl rand -hex 32`.
- [ ] Đã cài đặt HTTPS (SSL) cho tên miền chính thức và cập nhật `CORS_ORIGINS` khớp chính xác tên miền `https://...`.
- [ ] Đã tắt `SWAGGER_ENABLED=false` và `DB_SYNCHRONIZE=false` trên môi trường production.
- [ ] Đã xác nhận cổng `5432` của PostgreSQL KHÔNG mở ra mạng công cộng (`ss -tulpn`).
- [ ] Đã cấu hình Cronjob chạy `scripts/backup-db.sh` mỗi ngày và kiểm tra có file sinh ra trong `/opt/labodc/backups/`.
- [ ] Đã cấu hình PayOS Live Webhook trỏ về `https://<ten-mien>/api/v1/payments/webhooks/payos`.

### Xử lý sự cố thường gặp

| Hiện tượng | Nguyên nhân phổ biến | Cách khắc phục |
| :--- | :--- | :--- |
| API báo `unhealthy` hoặc không khởi động | Sai `DATABASE_URL` / mật khẩu Postgres chưa khớp `.env` | Xem log: `docker logs labodc-api --tail 100`, kiểm tra khớp biến trong `.env` |
| Trình duyệt báo lỗi CORS | `CORS_ORIGINS` không khớp domain truy cập | Đặt `VITE_API_ORIGIN=same-origin` khi build Web và đặt `CORS_ORIGINS=https://<domain>` |
| F5 trên trang con (`/lab-admin`) bị 404 | Thiếu SPA fallback trên Nginx | Đảm bảo dùng `apps/web/Dockerfile.prod` với `apps/web/nginx.conf` có `try_files $uri $uri/ /index.html;` |
| PayOS Webhook trả về 401/400 | Sai `PAYOS_CHECKSUM_KEY` | Kiểm tra lại khóa Checksum trong `.env` và restart `labodc-api` |
| Không upload được file đính kèm | Chưa cấu hình Cloudinary | Điền đủ `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` trong `.env` |
